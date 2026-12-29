## Bir dakikada fikir

Bir index, yazma maliyetini ve depolamayı daha hızlı okuma karşılığında veren ikinci bir yapıdır. Bir transaction, birden çok yazma hakkında verilmiş bir sözdür ve izolasyon seviyesi, bir transaction'ın diğer transaction'ların işinden ne kadarını görebileceğine karar verir. İki konu da aynı soruya gelir: veritabanının ne yapması gerekiyor ve bunun maliyeti ne?

PostgreSQL'de varsayılan index bir B-tree'dir. Anahtarları sıralı tutar; böylece planlayıcı bir değeri birkaç sayfa okumasıyla bulabilir ve bir aralığı sıralı tarayabilir. Uygun bir index yoksa planlayıcı tüm tabloyu okur. Bu, küçük bir tablo için hızlıdır, büyük bir tablo için pahalıdır; bu yüzden aynı sorgu staging'de anlık, üretimde yavaş olabilir.

## Nasıl çalışır

Bileşik anahtarlı bir B-tree, önce birinci kolona, sonra her birinci kolon değeri içinde ikinci kolona göre sıralanır. En soldaki ön ek kuralı buradan çıkar: index yalnızca birinci kolondaki bir sorguya yardım eder, yalnızca ikinci kolondaki bir sorguya etmez. Eşitlik kolonlarını önce, aralık kolonunu sona koy.

```sql
CREATE INDEX orders_customer_created
  ON orders (customer_id, created_at DESC)
  INCLUDE (status, total_minor);
```

Bu, sıralama adımı olmadan `WHERE customer_id = $1 ORDER BY created_at DESC LIMIT 20` sorgusuna hizmet eder. `INCLUDE` kolonları index yapraklarında durur; bu yüzden sayfaların hepsinin görünür olduğunu visibility map gösteriyorsa sorgu `status` ve `total_minor` değerlerini yalnızca index'ten okuyabilir. Buna index-only scan denir.

Bir şey değiştirmeden önce planı oku. `EXPLAIN (ANALYZE, BUFFERS)` sorguyu çalıştırır ve gerçek satırları tahmin edilen satırlarla karşılaştırır. Büyük bir fark genellikle eskimiş istatistik demektir; bu yüzden tabloda `ANALYZE` çalıştır ve yeniden karşılaştır.

İzolasyon, bir transaction'ın eşzamanlı işten ne göreceğine karar verir. PostgreSQL'in varsayılanı olan Read Committed, her ifadeye taze bir snapshot verir. Repeatable Read tüm transaction'a tek bir snapshot verir. Serializable ise sonucu herhangi bir seri sıradan farklı kılacak bağımlılıkları da tespit eder ve bir transaction'ı iptal eder; bu yüzden uygulamanın onu yeniden denemesi gerekir.

## Seçenekler ve ödünler

| Seçim | Bedeli | Ne zaman seçilir |
| --- | --- | --- |
| Tek kolonlu B-tree | Her index için, her insert'te bir yazma daha | Tek bir kolon en sık filtreliyor ya da join yapıyorsa |
| Bileşik index | Daha geniş anahtarlar; yalnızca en soldaki ön eke yardım eder | Sorgular birkaç kolonu sabit bir sırayla filtreliyorsa |
| INCLUDE ile covering index | Daha fazla depolama ve yazma maliyeti | Sıcak bir sorgu tabloya dokunmadan yanıtlanabiliyorsa |
| Kısmi index | Yalnızca eşleşen satırlar için tutulur | Satırların çoğu sabit bir koşulla dışarıda kalıyorsa, örneğin status = 'open' |
| İyimser version kolonu | İstemciler çakışmada yeniden denemek zorundadır | Çakışmalar nadir ve okumalar baskınsa |
| SELECT FOR UPDATE ile satır kilidi | Bekleme ve deadlock riski | Çakışmalar sık ve transaction kısaysa |

## Nerede bozulur

- **Index var ama planlayıcı onu yok sayıyor.** Belirti: büyük bir tabloda sıralı tarama. Neden: `lower(email)` gibi kolon üzerinde bir fonksiyon, eşleşen bir ifade index'i olmadan, ya da değeri cast etmeye zorlayan bir tip uyuşmazlığı. Çözüm: ifadeyi index'le ya da değeri kolonun tipiyle ver.
- **Çok fazla index.** Belirti: insert ve update zamanla yavaşlar. Neden: her index her yazmada güncellenir. Çözüm: `pg_stat_user_indexes` içinde sıfır taraması olan index'lere bak ve gözden geçirdikten sonra düşür.
- **Açık kalan transaction.** Belirti: tablo büyür ve vacuum ölü satırları geri alamaz. Neden: boşta bir transaction eski bir snapshot tutar; çoğu zaman dış bir çağrıyı bekleyen bir istekten. Çözüm: dış çağrıyı transaction'ın dışında tut ve `idle_in_transaction_session_timeout` ayarla.
- **Read Committed altında kayıp güncelleme.** Belirti: iki istek de 5 adet stok okur ve ikisi de 3 adet satar. Neden: okuma, hesaplama ve yazma ayrı ifadelerde. Çözüm: satır sayısıyla kontrol edilen `UPDATE ... WHERE stock >= 3` gibi koşullu bir güncelleme ya da `SELECT ... FOR UPDATE`.
- **Pool tükenmesi.** Belirti: veritabanı çoğunlukla boşta olsa da istekler bağlantı beklerken timeout'a uğrar. Neden: transaction'lar diğer servisleri beklerken bağlantıları tutar. Çözüm: tutma süresini kısalt ve pool'a bir bekleme timeout'u koy.

## AI burada neyi yanlış yapar

- **Filtrelenen her kolona bir index önerir.** Yakalama yolu: değişiklikten önce ve sonra yazma gecikmesini ve planı ölç.
- **Tahmini maliyeti bir süre olarak okur.** Yakalama yolu: ölçüm olan `ANALYZE` zamanlamaları ve buffer sayılarını kullan.
- **Her yerde Serializable önerir.** Yakalama yolu: yük altında yeniden deneme oranını ölç. Yüksek bir oran bir güvenlik kazancı değil, bir maliyettir.
- **SELECT sonra UPDATE yazar ve buna güvenli der.** Yakalama yolu: bir script'te iki oturumu aynı anda çalıştır ve son değeri kontrol et.
- **N+1'i adlandırır ama her şeyi okuyarak düzeltir.** Yakalama yolu: değişiklikten sonra sorgu sayısını ve sonuç boyutunu kontrol et.

## Mülakatta

Yaklaşık 75 saniyede cevap ver. Sorguyu ve filtrelerini adlandır, sonra onu karşılayan index'i, kolon sırası ve nedeniyle birlikte söyle. Planı `EXPLAIN ANALYZE` ile nasıl doğrulayacağını anlat. Eşzamanlılık için, korktuğun anomaliyi, örneğin kayıp güncellemeyi, ve onu önleyen mekanizmayı maliyetiyle birlikte söyle.

Mülakatçı izolasyonu sorarsa önce anomaliyi adlandır. Her seviye, izin verdiği anomalilerle tanımlanır; bu da kesin bir cevap verir.
