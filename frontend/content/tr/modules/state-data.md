## Bir dakikada fikir

Bir frontend uygulamasındaki state'in çoğu aslında gerçek bir client state değildir. Sunucuda duran verinin bir kopyası, URL'e ait bir değer ya da yalnızca tek bir bileşenin ihtiyaç duyduğu bir arayüz parçasıdır. Her türü doğru yere koymak, kopyaları senkron tutmak için yazılmış kodun çoğunu ortadan kaldırır. Zor kısım server state'tir: eskiyebilir, istekler yanlış sırada bitebilir ve başarısız bir yazma geri alınmalıdır.

## Nasıl çalışır

Kod yazmadan önce her state'i dört yerden birine koy:

- **Local state**: Tek bir bileşenin sahip olduğu arayüz ayrıntıları, ör. bir menünün açık olup olmadığı.
- **URL state**: Kullanıcının paylaşabileceği ya da yenileyebileceği her şey, ör. filtreler, sayfa numarası ya da seçili sekme.
- **Server state**: Backend'in sahip olduğu veri. İstemci, isteğe göre anahtarlanmış, zaman damgası ve durumu olan bir cache tutar.
- **Global client state**: Birbirinden bağımsız uygulama parçalarını kapsayan nadir durumlar, ör. oturum açmış kullanıcının tercihleri.

Server state üç kuralla bir cache gibi çalışır. Stale-while-revalidate okuması, cache'teki değeri hemen gösterir ve arka planda yeniden çeker. Aynı key için eşzamanlı istekler tek bir istekte birleşir. Bir yazma, etkilediği key'leri invalidate eder; böylece bir sonraki okuma taze veri çeker.

Optimistic update, sunucu yanıt vermeden değişikliği cache'e uygular; böylece arayüz anında tepki verir:

```text
1. snapshot the cached value
2. apply the change locally and render it
3. send the write
4a. on success: replace the entry with the server's answer
4b. on failure: restore the snapshot and show the error
```

Race condition, iki yanıt sıra dışı geldiğinde ortaya çıkar. “ab” araması, “abc” aramasından sonra bitebilir. Eski isteği bir AbortController ile iptal et ya da yanıtla birlikte sorguyu sakla ve sorgusu artık güncel olmayan yanıtları yok say.

Normalizasyon, her entity'yi id ile bir kez saklar ve listeler id'lere referans verir. Bir ürünün düzenlenmesi, onu gösteren her listeyi günceller; her birinde eski bir kopya kalmaz.

## Seçenekler ve ödünler

| Yaklaşım | Maliyeti | Ne zaman seç |
| --- | --- | --- |
| Offset sayfalama | Liste değiştiğinde öğeler kayar; satırlar tekrar eder ya da kaybolur | Liste küçük ve nadiren değişiyorsa |
| Cursor sayfalama | Rastgele bir sayfa numarasına doğrudan atlanamaz | Liste büyüyor ve kullanıcılar okurken değişiyorsa |
| Optimistic update | Rollback kodu ve hatada görünür bir düzeltme | Eylem sık yapılıyor ve hata nadir oluyorsa |
| Pessimistic update | Kullanıcı sunucuyu bekler | Yanlış bir sonucun maliyeti yüksekse, ör. ödeme |
| Server state kütüphanesi | Bir bağımlılık ve anlaşılması gereken bir cache | Birçok bileşen aynı uzak veriyi okuyorsa |
| Normalize store | Entity'leri okumak ve referans yazmak için daha fazla kod | Aynı entity birçok yerde görünüyorsa |

## Nerede bozulur

- **Server verisini local state'e kopyalayan bir form.** Yeniden çekmeden sonra form eski değeri gösterir ve kullanıcı bayat veriyi kaydeder. Formu bir kez başlat ve kaynak değiştiğinde sıfırla.
- **Yazmadan sonra eski bir liste.** Öğe sunucuda güncellenmiştir ama liste cache'i hâlâ eski kopyayı tutar. Yazmanın başarı işleyicisinde liste key'ini invalidate et.
- **Hiç rollback yapmayan bir optimistic update.** Hata yolu yalnızca bir hata gösterir; öğe kaydedilmiş gibi görünür. Hata dalında snapshot'ı geri yükle.
- **Yinelenen satır üreten offset sayfaları.** İkinci sayfa yüklenmeden yeni bir öğe gelir; birinci sayfanın son satırı tekrar görünür. Cursor kullan ya da id'ye göre tekilleştir.

## AI burada neyi yanlış yapar

- Varsayılan olarak tüm veriyi tek bir global store'a koyar. Hangi kısmın server state, hangisinin UI state olduğunu sor ve ayrı tut.
- Rollback'i olmayan bir optimistic update yazar. Hata yolunu iste ve snapshot'ı geri yüklediğini kontrol et.
- Yanıtların istek sırasıyla geleceğini varsayar. Geç gelen yanıtın nasıl yok sayıldığını sor, sonra yavaş ağda test et.
- Kopyaları çoğaltan bir “normalize” store yazar. Her entity'nin tek bir yeri olduğunu ve her referansın id kullandığını kontrol et.

## Mülakatta

State türlerini adlandırarak başla: local, URL, server ve global. Sonra verinin nereden geldiğini ve kime ait olduğunu söyle. Sunucudan beslenen bir liste için cache key'ini, stale-while-revalidate okumasını ve yazmadan sonraki invalidation'ı anlat.

Güçlü bir kapanış: “Yazmayı optimistic uygularım, snapshot'ı tutarım, hatada rollback yaparım ve başarıda liste key'ini invalidate ederim. Yavaş yanıt durumunu, ilk isteği geciktirip daha yeni sonucun kazandığını kontrol ederek test ederim.”
