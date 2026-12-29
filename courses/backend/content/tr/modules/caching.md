## Bir dakikada fikir

Cache, tazelik karşılığında hız alırsın. Pahalıya hesaplanan ya da çekilen verinin bir kopyasını tutar; böylece çoğu okuma yavaş kaynağa gitmez. Kopya bayat olabilir ve bu bedeldir. Mühendislik işi, kopyanın ne kadar bayat olabileceğine, nasıl bayatladığına ve birçok okuyucu aynı anda miss yaptığında kaynağa ne olacağına karar vermektir.

Phil Karlton'ın iki zor problem hakkındaki sözü iyi bir uyarıdır. Cache'ler isimlendirmede ve geçersiz kılmada başarısız olur, TTL de geçersiz kılmanın yerini tutmaz. TTL yalnızca yanlış bir değerin ne kadar yaşayabileceğini sınırlar.

## Nasıl çalışır

Çoğu uygulama cache'i cache-aside ile kullanır. Uygulama önce cache'i okur. Miss olursa kaynağı okur, sonucu TTL ile saklar ve döndürür. Yazmada kaynağı günceller, sonra cache anahtarını siler; böylece bir sonraki okuma yeni değeri yeniden yükler.

```text
read:   app -> cache  --hit-->  return
                     --miss-->  app -> database -> cache.set(key, value, ttl) -> return
write:  app -> database (commit) -> cache.delete(key)
```

Yazmada set değil, silme yap. İki yazıcı da anahtarı set ederse cache'te eski bir değer kalabilir. Silme, bir sonraki okuyucuyu commit edilmiş değeri yüklemeye zorlar.

Sıcak bir anahtarda miss olmak işi tehlikeli hale getirir. Popüler bir anahtarın süresi dolduğunda yüzlerce istek aynı anda miss yapar ve hepsi veritabanını sorgular. Buna cache stampede denir. Birleştirme (coalescing) bunu çözer: bir çağrıcı değeri yükler, diğerleri onun sonucunu bekler. Tek süreç içinde bunu bir single-flight yardımcısı yapar. Birçok instance arasında ise paylaşılan cache'te, Redis `SET key token NX PX 5000` gibi bir komutla alınan kısa ömürlü bir kilide ihtiyaç var.

```python
def get_product(pid: str) -> dict:
    key = f"product:{pid}"
    hit = cache.get(key)
    if hit is not None:
        return hit
    with single_flight(key):
        hit = cache.get(key)
        if hit is not None:
            return hit
        row = db.fetch_product(pid)
        cache.set(key, row, ttl=300 + random.randint(0, 30))
        return row
```

Kilit içindeki ikinci okuma, bu çağrıcı beklerken başka bir çağrıcının değeri yüklediği durumu yakalar. TTL'in rastgele kısmı süre sonlarını dağıtır; böylece birlikte yüklenen anahtarlar birlikte sona ermez.

## Seçenekler ve ödünler

| Seçim | Bedeli | Ne zaman seçilir |
| --- | --- | --- |
| Cache-aside | TTL ya da silme gelene kadar bayat kalır; bir miss gecikme demektir | Okumalar ağır basar ve ara sıra bayatlık kabul edilebilir |
| Write-through | Her yazma cache'in bedelini de öder | Okuyucular yazmadan hemen sonra en yeni değeri görmeli |
| Write-behind | Cache önce çökerse yazmalar kaybolabilir | Yazma hacmi aşırı ve kayıp tolere edilebiliyorsa |
| ETag ile HTTP caching | İstemciler her seferinde yeniden doğrular | Yanıtlar büyük ve nadiren değişiyorsa |
| CDN caching | Purge, silmeye göre yavaştır ve kişisel veri sızmamalı | Herkese açık içerik birçok bölgeden okunuyorsa |
| Cache yok | Her okuma kaynağa ulaşır | Veri kişisel, yazma yoğun ya da her zaman güncel olmalı |

## Nerede bozulur

- **Bir yazmadan sonra bayat değer kalır.** Belirti: bir güncellemeden sonra dakikalarca fiyat yanlış. Neden: bir okuyucu eski değeri yükledi, yazıcı commit edip anahtarı sildi, sonra okuyucunun set'i en son geldi. Çözüm: yedek olarak kısa bir TTL, pencere önemliyse versiyonlu anahtarlar ya da compare-and-set.
- **Süre dolumunda stampede.** Belirti: veritabanı CPU'su her birkaç dakikada aynı anda fırlar. Neden: sıcak bir anahtarın süresi doldu ve her instance miss yaptı. Çözüm: birleştirme, jitter'lı TTL'ler ya da biri yenilerken bayat değeri sunmak.
- **Restart sonrası boş cache.** Belirti: deploy'dan hemen sonra veritabanı çöker. Neden: tüm çalışma kümesi aynı anda miss yapar. Çözüm: en sık kullanılan anahtarları önceden ısıt, eşzamanlı miss'leri sınırla ve bir yedek yol tut.
- **Sıcak bir anahtar tek bir shard'ı doyurur.** Belirti: bir cache düğümü yüzde 100 CPU'da, diğerleri boşta. Çözüm: en sıcak anahtarlar için süreç içi bir kopya ya da anahtarın sonekle birkaç kopyası.
- **Kişisel veri herkese açık cache'lenir.** Belirti: bir kullanıcı başka birinin sayfasını görür. Neden: paylaşılan bir cache, herkese açık işaretli bir yanıtı sakladı. Çözüm: `Cache-Control: private` ya da `no-store` ve kullanıcıyı tanıyan alan üzerinde bir `Vary` başlığı.

## AI burada neyi yanlış yapar

- **TTL'i geçersiz kılma sanır.** Her anahtarın izin verilen bayatlık sınırını yazıp her yazma yolunu buna karşı kontrol ederek yakala.
- **Yazmada silmek yerine cache'i set eder.** Bir miss, bir commit ve ardından gelen eski set'ten oluşan iç içe geçmeyi test ederek yakala.
- **Kimlik doğrulamalı yanıtları herkese açık işaretler.** Kullanıcı verisi döndüren her rotanın `Cache-Control` ve `Vary` değerlerini gözden geçirerek yakala.
- **Bakiyeler dahil her şeyi cache'ler.** Her anahtar eklenmeden önce doğruluk gereksinimini listeleyerek yakala.
- **Cache komut seçenekleri uydurur.** Kullandığın Redis ya da Memcached sürümünün komut referansıyla kontrol ederek yakala.

## Mülakatta

Yaklaşık 75 saniyede cevap ver. Veriyi ve okuma-yazma oranını adlandır. Kalıbı seç ve yazmada ne yaptığını söyle. Kabul ettiğin bayatlığı saniye cinsinden belirt. Stampede riskini ve nasıl önlediğini adlandır. Bitirirken izleyeceğin hatayı söyle; örneğin deploy sonrası hit oranının düşmesi ya da veritabanı yükünün artması gibi.

Mülakatçı cache'lemeyi sorduğunda, önce hız kazancıyla değil doğruluk gereksinimiyle başla. Asla bayat kalmaması gereken bir bakiye, gecikme sayıları ne derse desin kötü bir cache adayıdır.
