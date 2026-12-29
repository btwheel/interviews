## Bir dakikada fikir

Her sayfa bir istekle başlar. Tarayıcı bir şey gösterebilmeden önce host adını çözer, güvenli bir bağlantı açar, ilk baytı bekler, gelenleri ayrıştırır ve piksele çevirir. Her adımın kendi maliyeti ve sorumlusu vardır. Bir sayfa yavaşsa ya da bir istek başarısızsa, sebebe en hızlı ulaşmanın yolu zamanın ya da hatanın göründüğü adımı adlandırmaktır.

## Nasıl çalışır

Tarayıcı bu aşamaları sırayla çalıştırır, ama çoğu birbirine biner:

```text
DNS -> TCP -> TLS -> request -> first byte -> download -> parse -> DOM + CSSOM -> layout -> paint -> composite
```

DNS, host'u bir adrese çevirir; önbellekteki bir cevap aramayı atlatır. TCP'nin açılması bir gidiş-dönüş alır. TLS 1.3 tam el sıkışmayı tek gidiş-dönüşte tamamlarken TLS 1.2 iki gidiş-dönüş ister. Bir gidiş-dönüşün 100 ms sürdüğü bir yolda el sıkışma tek başına, istek çıkmadan önce yaklaşık 100 ms tutar. Bağlantı yeniden kullanımı, sonraki istekler için bu maliyetin çoğunu ortadan kaldırır.

HTTP/2, birçok isteği tek bir TCP bağlantısı üzerinde akış olarak gönderir. Kaybolan bir TCP paketi hâlâ hepsini durdurur; bu yüzden HTTP/3, UDP üzerinde çalışan QUIC'i kullanır. Önbellek, bir isteğin hiç yapılıp yapılmayacağını belirler. Hâlâ taze olan bir cevap, sunucuya sorulmadan yeniden kullanılır:

```http
Cache-Control: public, max-age=31536000, immutable
```

Bu satır, adında içeriğinin hash'ini taşıyan bir dosya için uygundur, çünkü değişiklik yeni bir ad üretir. Bu dosyalara işaret eden HTML ise farklı bir politika ister; genelde `ETag` ile birlikte `Cache-Control: no-cache`. Tarayıcı, bir şey değişmediyse `304 Not Modified` ile cevap veren sunucuyla HTML'i yeniden doğrulamak zorundadır.

HTML gelirken parser DOM'u kurar ve kaynakları erken isteyen preload scanner'ı başlatır. Stylesheet'ler render'ı engeller. Head'deki klasik bir script parser'ı durdurur. `defer` ve module script'leri belge ayrıştırıldıktan sonra çalışır, bu yüzden ilk paint'i geciktirmezler.

CORS, cevapların okunmasıyla ilgili bir kuraldır. Origin; şema, host ve port'tan oluşur. Basit bir cross-origin istekte tarayıcı isteği gönderir ve sunucu kodunu çalıştırır. Sunucunun `Access-Control-Allow-Origin` header'ı o origin'e izin vermedikçe tarayıcı cevabı sayfadan gizler. JSON content type'ı ya da özel bir header içeren istek önce bir preflight `OPTIONS` isteği gönderir ve preflight başarısız olursa asıl istek hiç gönderilmez.

## Seçenekler ve ödünler

| Teknik | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Hash'li dosya adlarıyla uzun `max-age` | Eski dosyalar süresi dolana kadar diskte ve önbellekte kalır | Varlıklar içerik hash'iyle derleniyor |
| `ETag` ile `no-cache` | Her kullanımda yeniden doğrulamak için bir gidiş-dönüş | Kaynak değişir ve güncel kalmalıdır |
| `no-store` | Her kullanımda yeniden indirilir | Cevaplar özel ya da hassas veri taşır |
| Bilinen bir API origin'ine `preconnect` | Belki hiç kullanılmayan erken bir bağlantı | Üçüncü taraf origin'e ilk istek geç yapılıyor |
| Uygulama script'lerinde `defer` | Script, parse'tan sonra daha geç çalışır | Kodun ilk paint'ten önce çalışması gerekmiyor |
| Dar bir CORS izin listesi | Her yeni frontend için sunucu değişikliği gerekir | Yalnızca bilinen origin'ler API'yi okur |

## Nerede bozulur

- **Deploy sonrası boş sayfa.** HTML uzun bir `max-age` ile önbelleğe alınmış, bu yüzden yeni sürümün kaldırdığı bir script'e işaret ediyor. HTML'i yeniden doğrulanır tut; uzun ömürlü olan yalnızca hash'li varlıklar olsun.
- **Bir header ekledikten sonra CORS hatası.** `Authorization` header'ı isteği basit olmaktan çıkarır, bu yüzden bir preflight ortaya çıkar. Sunucu `OPTIONS` isteğine izin verilen header ile cevap vermezse tarayıcı asıl isteği hiç göndermez.
- **Wildcard origin ile credential'lar.** İstek cookie gönderirken sunucu `Access-Control-Allow-Origin: *` döner. Tarayıcı cevabı reddeder, çünkü credential'lı istekler tam bir origin ister.
- **Yalnızca mobilde yavaş ilk yükleme.** Üçüncü tarafa ait render'ı engelleyen bir stylesheet head'de duruyor. Sayfa her ziyarette onu bekler ve sebep hızlı bir masaüstü ağında görünmez.

## AI burada neyi yanlış yapar

- CORS'un sunucuyu saldırganlardan koruduğunu söyler. Korumaz. Sunucu isteği yine çalıştırır; CORS yalnızca sayfanın neyi okuyabileceğini kontrol eder.
- Her hatayı düzeltmek için `Access-Control-Allow-Origin: *` önerir. Bu credential'larla başarısız olur ve herkes için erişimi genişletir.
- HTTP/2'nin head-of-line blocking'i kaldırdığını iddia eder. HTTP seviyesinde kaldırır, ama TCP kaybı bağlantıyı yine geciktirir.
- Her şeye `no-cache` koyar ya da onu "asla saklama" diye okur. Header'ı RFC'ye göre kontrol et, çünkü anlamı "kullanmadan önce yeniden doğrula"dır.

## Mülakatta

Yolu sırayla ver: çöz, bağlan, iste, cevap, ayrıştır, render et. Sonra belirtinin nerede durduğunu söyle. "İlk bayt 1,4 saniye sürüyor, demek sorun bundle değil sunucu ya da CDN." Bu cümle, sınanan beceri olan aşamaları ayırabildiğini gösterir.

Kapatırken eklemek isteyeceğin kontrolle bitir. CORS sorununda düzeltme sunucuya aittir; istemcinin gönderdiği tam origin'lere, metotlara ve header'lara izin verirsin, sonra network panelinde preflight cevabını kontrol edersin. Kontrol ettiğin header'ı ve düzeltmeyi kanıtlayan isteği adlandır.
