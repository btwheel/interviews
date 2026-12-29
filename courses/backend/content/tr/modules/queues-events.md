## Bir dakikada fikir

Bir kuyruk, işin istendiği an ile yapıldığı anı ayırır. Üretici bir mesaj yazar ve devam eder; bir consumer onu sonra işler, belki bir retry'dan ya da ölçek büyütmeden sonra. Bu, dayanıklılık ve yük yumuşatma sağlar. Ayrıca kodun tutması gereken bir söz getirir: her mesaj işlenir, belki birden fazla kez, belki sırasız; ve sistem üçünün altında da doğru kalmalıdır.

İki biçim yaygındır. Bir work queue, örneğin RabbitMQ ya da SQS üzerindeki bir görev kuyruğu, her mesajı tek bir consumer'a verir ve onay gelince siler. Bir log, örneğin bir Kafka topic, partition'larda sıralı bir dizi tutar ve her consumer grubu kendi konumunu izler. Log tekrar oynatılabilir; bir kuyruk genellikle oynatılamaz.

## Nasıl çalışır

Çoğu broker en az bir kez teslim eder. Bir consumer mesajı alır, işini yapar ve sonra onaylar. Consumer iş bittikten sonra ama onaydan önce çökerse, broker yeniden teslim eder. Bu yüzden consumer idempotent olmalıdır: aynı mesajı iki kez işlemek, bir kez işlemekle aynı sonucu bırakmalıdır.

```python
def handle_payment_event(conn, event: dict) -> None:
    with conn.transaction():
        inserted = conn.execute(
            "INSERT INTO processed_events (event_id) VALUES (%s) ON CONFLICT DO NOTHING",
            (event["id"],),
        ).rowcount
        if inserted == 0:
            return
        apply_payment(conn, event["payload"])
```

İşaretçi satırı ve etki birlikte commit edilir. Yeniden teslim işaretçiyi bulur ve hiçbir şey yapmaz. Aynı transaction olmadan, iki adım arasında bir çökme, hiç gerçekleşmemiş bir iş için işaretçi ya da işaretçisiz bir iş bırakır.

Bir veritabanı değişikliğinden sonra olay yayımlamanın klasik bir boşluğu vardır: dual write. Kod siparişi commit eder ve sonra `OrderPaid` yayımlar. İki adım arasında süreç ölürse sipariş ödenmiş olur ve kimse bunu duymaz. Transactional outbox bu boşluğu kapatır: olay satırı değişiklikle aynı transaction'da yazılır, bir relay de yayımlanmamış satırları sonra yayımlar.

```text
BEGIN
  UPDATE orders SET status = 'paid' WHERE id = $1;
  INSERT INTO outbox (id, aggregate_id, type, payload) VALUES (...);
COMMIT
relay: select unpublished rows (FOR UPDATE SKIP LOCKED), publish, mark published
```

## Seçenekler ve ödünler

| Seçim | Bedeli | Ne zaman seçilir |
| --- | --- | --- |
| Work queue | Replay yok ve sıra garanti değil | Görevler bağımsız ve her biri etkisi itibarıyla bir kez çalışıyorsa |
| Partition'lı log | Sıralama yalnızca partition içinde; partition sayısı da zor değiştirilir | Replay, birkaç bağımsız consumer ve anahtar başına sıra gerekiyorsa |
| Relay'li outbox | Ekstra bir tablo; olaylar kısa bir gecikmeyle ulaşır | Bir veritabanı değişikliği güvenilir biçimde bir olay üretmeli |
| Change data capture | Bir connector ve onun şemasını işletmek | Olayları, polling yapmadan veritabanı log'undan istiyorsan |
| Backoff ile retry | Başarısız mesajlar için daha yavaş tamamlanma | Hatalar geçici, örneğin bir zaman aşımı |
| Dead-letter kuyruğu | Birinin mesajları incelemesi ve yeniden sürmesi gerekir | Bir mesaj, bir değişiklik olmadan asla başarılı olmayacaksa |

## Nerede bozulur

- **Yinelenen yan etkiler.** Belirti: bir müşteri makbuzu iki kez alır. Neden: at-least-once yeniden teslim, idempotent olmayan bir handler'a ulaşır. Çözüm: etkiyle aynı transaction'da işlenmiş-olay işaretçisi.
- **Zehirli bir mesaj bir partition'ı tıkar.** Belirti: bir partition'da consumer lag'i büyür, diğerleri iyi. Neden: bir mesaj her zaman başarısız olur ve consumer onu sırayla sonsuza kadar yeniden dener. Çözüm: sabit sayıda retry, dead-letter kuyruğuna taşıma, üzerine alarm ve düzeltmeden sonra yeniden sürme.
- **Bir retry fırtınası.** Belirti: bir bağımlılık toparlanır, sonra retry yükü altında yeniden çöker. Neden: her consumer aynı takvimde retry yapar. Çözüm: rastgele jitter'lı ve üst sınırlı üstel backoff.
- **Sırasız güncellemeler.** Belirti: bir `OrderUpdated` olayı `OrderCreated`'dan önce uygulanır ve güncelleme başarısız olur ya da kaybolur. Çözüm: bir entity'nin olaylarını key ile tek bir partition'a gönder ve bayat bir olayın yok sayılması için bir versiyon ekle.
- **Sınırsız lag.** Belirti: consumer'lar saatlerce geride kalır ve kullanıcılar eski durumu görür. Neden: producer'lar consumer'ları geçer ve hiçbir şey onları yavaşlatmaz. Çözüm: grup başına lag'i izle, consumer'ları partition sayısına kadar ölçekle ve lag bir sınırı geçtiğinde producer'da geri basınç uygula.

## AI burada neyi yanlış yapar

- **Koşulsuz exactly-once teslim iddia eder.** Hangi sınırın kastedildiğini sorarak yakala. Etkiler yalnızca bir broker transaction'ı ya da idempotent bir sink varsa exactly-once olur.
- **Veritabanı commit'inden önce broker'a yayımlar.** Kodda commit ile yayımın sırasını kontrol ederek ve süreç bunlar arasında ölürse ne olacağını sorarak yakala.
- **Retry'ı sabit bir bekleme ile yapar.** Retry döngüsünde jitter arayarak yakala.
- **Sıralamayı düzeltmek için partition ekler.** Bir key'in partition'a, partition sayısının hash'iyle eşlendiğini; dolayısıyla sayıyı değiştirmenin key'leri yeni partition'lara taşıdığını hatırlayarak yakala.
- **Broker özelliğini sürümünü kontrol etmeden adlandırır.** Çalıştırdığın sürüm için broker'ın kendi dokümantasyonunda yakala.

## Mülakatta

Yaklaşık 75 saniyede cevap ver. Mesajın bir görev mi yoksa bir olay mı olduğunu ve kimin ona bağlı olduğunu söyle. Aldığın teslim garantisini belirt, ardından onu güvenli kılan idempotency'yi. Sıralama key'ini adlandır. Hata yolunu anlat: jitter'lı retry, dead-letter kuyruğu ve alarm. Olay bir veritabanı değişikliğini izliyorsa outbox'ı adlandır.

Güçlü bir kapanış cümlesi: "Broker at-least-once teslim verir. Consumer'larım etkiyi idempotent yapar, böylece sistem her olayın bir kez çalıştığı gibi davranır."
