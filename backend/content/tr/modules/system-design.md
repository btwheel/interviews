## Bir dakikada fikir

Bir sistem tasarımı turu belirsizlik altında muhakemeyi test eder. Mülakatçı sana tek bir cümle verir, örneğin "bir URL kısaltıcı tasarla", ve bunu nasıl bir sisteme dönüştürdüğünü izler. Güçlü adaylar önce soru sorar, yükü tahmin eder, API'yi ve veriyi tanımlar, basit bir tasarım çizer ve zamanın çoğunu zor olan bir ya da iki parçaya harcar.

Bu, eksik bilgiyle nasıl akıl yürüttüğünü test eder. Varsayımlarını sesli söyle ve mülakatçı bunları değiştirdiğinde revize et.

## Nasıl çalışır

Adımları sırayla izle ve zamanı tut. Tipik bir 45 dakikalık turda yaklaşık 5 dakika gereksinimlere, 5 dakika tahminlere, 5 dakika API'ye ve veriye, 10 dakika üst düzey tasarıma ve 20 dakika derin dalışlara gider. Aldığın sinyallere göre ayarla.

Örnek olarak bir URL kısaltıcı ele alınır.

**Gereksinimler.** Fonksiyonel: uzun bir URL'den kısa link oluşturmak ve kısa bir linkten yönlendirme yapmak. Fonksiyonel olmayan: yönlendirmeler okuma yoğundur ve düşük gecikme gerektirir; sahibi bir süre belirlemedikçe linkler sona ermez; bir bileşen başarısız olduğunda servis çalışmaya devam eder. Kapsam dışı: analytics ve özel domain'ler. Bunları sesli söyle ve sor.

**Tahminler.** Bunlar gerçek değil, varsayımlardır. Ayda 100 milyon yeni link varsayalım. Bu, ortalamada saniyede yaklaşık 40 yazma eder. 100:1 okuma oranıyla okumalar saniyede yaklaşık 4.000 olur. Kayıt başına yaklaşık 500 bayt bir link, yılda yaklaşık 600 GB veri eder.

**API.** `POST /links` uzun URL'yi alır ve kısa kodu döndürür. `GET /{code}` bir yönlendirmeyle yanıt verir. 301, tarayıcılar tarafından uzun süre cache'lenebilir; bu yüzden sonraki bir değişiklik onlara hiç ulaşmayabilir. 302 bu şekilde cache'lenmez; bu yüzden değişiklikler ve analytics çalışmaya devam eder, bunun bedeli her tıklama başına bir istektir.

**Veri.** Tek bir anahtarla arama, bu yüzden key-value store iyi uyar. Bu boyutta bir ilişkisel veritabanı da kod üzerinde bir index ile çalışır. Erişim desenine göre seç.

**Kod üretimi.** Yedi base62 karakter 62 üssü 7, yani yaklaşık 3,5 trilyon kod verir. Bir sayaç asla çakışmaz, ama koordineli bir ID kaynağı gerektirir. Rastgele kodlar yazma sırasında bir benzersizlik kontrolü gerektirir.

**Üst düzey tasarım.** Bir istemci bir CDN ya da load balancer'a, sonra durumsuz uygulama sunucularına, sonra bir cache'e, sonra store'a ulaşır. Okumalar önce cache'i dener. Yazmalar store'a gider.

```text
client -> CDN / load balancer -> app servers (stateless)
                                   |                |
                             cache (cache-aside)   key-value store (replicated)
create: app server allocates a code block from the ID service, writes the row
read:   cache hit -> 301/302;  miss -> store read -> fill cache -> redirect
```

**Derin dalışlar.** En zor parçaları seç. Genellikle bu, trafiği tek bir cache node'una yığan bir hot link ve ID kaynağıdır. Her biri için hatayı ve vazgeçtiğin şeyi belirt.

## Seçenekler ve ödünler

| Karar | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| 301 yönlendirme | Tarayıcılar cache'ler, bu yüzden sonraki değişiklikler onlara ulaşmaz | Linkler hiç değişmez ve en az yük istiyorsun |
| 302 yönlendirme | Her tıklama servisine ulaşır | Analytics, düzenleme ya da süre sonu gerekiyor |
| base62'de kodlanmış sayaç | Koordineli bir ID kaynağı | Çakışma istemezsin ve ID servisini işletebilirsin |
| Benzersizlik kontrolüyle rastgele kod | Her yazmada ek bir kontrol ve nadir retry'lar | Hacmi açığa çıkaran kodlar istemezsin |
| Store'un önünde cache | Bayatlama ve işletilecek bir sistem daha | Okumalar baskındır ve veri nadiren değişir |
| İlişkisel veritabanı | Yazmaları ölçeklemek daha fazla iş ister | İlişkiler ve transaction'lar, ham key throughput'tan daha önemlidir |

## Nerede bozulur

- **Hot bir link.** Bir link viral olur ve tek bir cache node'u bütün trafiğini alır. Sebep: dengesiz anahtarlar. Düzeltme: hot key'leri cache node'ları arasında replike et ya da bu yönlendirmeleri kısa TTL'li bir CDN'den sun.
- **Retry'dan gelen çift linkler.** İstemci `POST` üzerinde timeout alır, tekrar dener ve bir URL için iki kod oluşur. Düzeltme: create üzerinde idempotency key; aynı anahtarla yapılan retry ilk sonucu döndürür.
- **Restart sonrası cache stampede.** Cache boşalır ve her uygulama sunucusu aynı popüler anahtarlar için aynı anda store'u okur. Düzeltme: aynı anahtar için eşzamanlı miss'leri birleştir ve trafik geri dönmeden popüler anahtarları ısıt.
- **Tek bir ID sayacı.** Bir sayaç servisi durur ve her create başarısız olur. Düzeltme: her uygulama sunucusuna bir ID bloğu ver; böylece sormadan bir süre kod üretmeye devam edebilir.
- **Yeniden kullanılan kodlar.** Bir kod geri alınır ve yeniden kullanılır; eski bir yer imi artık başka bir siteyi açar. Düzeltme: bir kodu asla yeniden kullanma.

## AI burada neyi yanlış yapar

- Herhangi bir gereksinim belirtilmeden önce bileşen çizmeye başlar. Önce soruları iste ve tahminlerinin senin verdiğin sayıları kullanıp kullanmadığını kontrol et.
- Tahminlerini gerçek gibi sunar. Her birini varsayım olarak işaretle, sonra on kat büyükse neyin değişeceğini sor.
- Tek bir anahtarla arama yapan bir servise bir kuyruk, bir cache ve ikinci bir veritabanı ekler. Her bileşenin hangi gereksinime hizmet ettiğini sor.
- Linklerin değişip değişemeyeceğini sormadan 301 seçer. Yönlendirme durumunu gereksinime göre kontrol et.
- Çakışmaları ya da kod yeniden kullanımını ele almadan kod üretir. Bir kodun nasıl oluşturulduğunu ve bir çakışmada ne olduğunu sor.

## Mülakatta

Design'ı değiştiren iki ya da üç soruyla aç: ölçek, okuma-yazma oranı ve linklerin sona erip ermediği. Varsayımlarını belirt ve aritmetiği sesli yap. API'yi ve veriyi her biri bir dakikada çiz. Önce basit yolu çiz, sonra en zor iki parçayı adlandır ve birinde derinlemesine git; genellikle hot key ya da ID kaynağı. Her parça için neyin başarısız olabileceğini ve neden vazgeçtiğini söyle. Son olarak ilk izleyeceğin şeyi söyle: p99 yönlendirme gecikmesi, hata oranı ve cache isabet oranı.
