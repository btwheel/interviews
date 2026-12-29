## Bir dakikada fikir

Bir rendering stratejisi tek bir soruyu yanıtlar: bir sayfanın HTML'i nerede ve ne zaman üretilir? Bunu tarayıcı, sunucu ya da build adımı yapabilir; her seçim maliyeti ve riski farklı bir yere taşır. Doğru yanıt, verinin ne sıklıkla değiştiğine, sayfayı kimin gördüğüne ve içeriğin ne kadarının ziyaretçiye bağlı olduğuna bağlıdır. Mülakatçılar uygulama başına değil, route başına seçim yapmanı bekler; ve her seçimin ilk boyamaya ve tazeliğe ne yaptığını söylemeni.

## Nasıl çalışır

Dört zamanlama çoğu durumu kapsar:

```text
CSR   browser: empty shell -> download JS -> fetch data -> render
SSR   server:  fetch data -> render HTML per request -> hydrate in browser
SSG   build:   fetch data -> render HTML once -> serve from CDN
ISR   build:   SSG, then regenerate in the background after a time or an event
```

Client-side rendering bir shell gönderir ve içerik görünmeden önce JavaScript'i çalıştırır. Sunucu ucuzdur, ama ilk boyama script'i ve veriyi bekler. Server rendering HTML'i istek başına üretir; bu yüzden içerik script çalışmadan görünür. İlk byte süresi veri çekmeye bağlıdır ve sayfanın handler'ları çalışmadan önce hydration gerekir.

Statik üretim işi build zamanına taşır. Sonuç, CDN'deki bir dosyadır: hızlı sunulur ve her ziyaretçi için her zaman aynıdır; bu yüzden yalnızca son build kadar tazedir. Incremental regeneration bu hızı korur ve sayfaları belli bir süre ya da açık bir olaydan sonra yeniler. Next.js buna incremental static regeneration der.

Streaming HTML'i parça parça gönderir. Header gibi shell önce gider; Suspense gibi bir sınır, yavaş bir bölümü verisi gelene kadar tutar. Kullanıcı sayfayı daha erken görür, yavaş bölüm sonra dolar.

Server Component'ler yalnızca sunucuda çalışır. Kodları ve veri erişimleri asla tarayıcıya ulaşmaz; kendi istemci JavaScript'leri olmadan HTML render ederler. State ya da event handler gerektiren bir component bir client component'tir ve öyle işaretlenir. İkisi arasındaki çizgi, ana tasarım kararıdır.

Hydration, handler'ları ve state'i sunucu HTML'ine bağlar. Sunucu ile istemci aynı props için farklı çıktı üretirse React bir hydration uyuşmazlığı bildirir. Yaygın nedenler, mevcut zaman ya da rastgele bir id gibi render'lar arasında değişen değerler ve render sırasında `window` üzerine bir dallanmadır. Düzeltme, ilk istemci render'ını sunucuyla eşleştirmek ve tarayıcıya özgü değerleri bir effect'e taşımaktır.

## Seçenekler ve ödünler

| Strateji | Maliyeti | Ne zaman seç |
| --- | --- | --- |
| CSR | Zayıf cihazlarda yavaş ilk içerik ve daha zayıf arama indexlemesi | Sayfa girişin arkasındaysa ve tarayıcıların ilk boyamaya ihtiyacı yoksa |
| SSR | İstek başına sunucu işi ve istemcide hydration | İçerik ziyaretçiye bağlıysa ve ilk HTML'de olmalıysa |
| SSG | İçeriği değiştirmek için rebuild gerekir | İçerik herkes için aynıysa ve nadiren değişiyorsa |
| ISR | Yeniden üretimler arasında eski bir pencere | İçerik arada bir değişiyorsa ve sayfa sık okunuyorsa |
| Streaming | Daha karmaşık yükleme durumları | Yavaş bir bölüm tüm sayfayı geciktirmemeliyse |
| Islands | Her etkileşimli parça için kurulum ve net bir sınır | Sayfanın çoğu statikse ve az parça kullanıcıya tepki veriyorsa |

## Nerede bozulur

- **Statik bir sayfada bayat fiyat.** Sayfa dün gece build edildi, fiyat bu sabah değişti. Bir revalidation kuralı ya da isteğe bağlı bir purge kullan ve sayfanın ne kadar eski olabileceğini söyle.
- **Herkes için cache'lenmiş kişisel veri.** Dinamik bir sayfa CDN'de cache'lenir; ikinci ziyaretçi birinci ziyaretçinin hesabını görür. Kişisel yanıtları private olarak işaretle ve asla paylaşılan bir cache'te tutma.
- **Deploy sonrası hydration uyuşmazlığı.** Sunucu bir zaman damgası render eder, istemci farklı bir tane. Bu tür değerleri bir kez hesapla, prop olarak geçir ya da mount'tan sonra render et.
- **Tüm sayfayı geciktiren yavaş bir API.** Bir SSR sayfası, bir şey göndermeden önce en yavaş isteği bekler. Yavaş bölümü bir sınıra al ve geri kalanını stream et.

## AI burada neyi yanlış yapar

- Her sayfa için SSR önerir. Hangi içeriğin ziyaretçiye bağlı olduğunu sor ve bağlı olmayan yerde statik üretim kullan.
- Bir sayfanın en üstüne `"use client"` koyar ve server rendering'in faydasını kaybeder. Hangi component'in gerçekten state ya da handler'a ihtiyaç duyduğunu sor ve sınırı aşağı indir.
- ISR'ı, eski pencere olmayan sabit bir time-to-live olarak tanımlar. Eski pencere ödünün kendisidir; bu yüzden ziyaretçinin ne kadar süre eski içerik görebileceğini sor.
- Bir cache header'ını ya da framework seçeneğini ezbere adlandırır. Framework sürümünün güncel dokümantasyonunu kontrol et.

## Mülakatta

Önce route'u, sonra cevabı ver. "Ürün sayfası herkes için aynıdır ve günde birkaç kez değişir; bu yüzden onu statik üretir ve fiyat değişince revalidate ederdim. Sepet kişiseldir, bu yüzden sunucuda render edilir ve paylaşılan bir cache'te asla saklanmaz."

Sonra hydration maliyetini ve tazelik ödününü birer cümleyle adlandır. Güçlü bir kapanış: "Orta segment bir telefonda ilk byte süresini ve ilk içerikli boyamayı ölçerim; kişisel parçaların asla paylaşılan bir cache'e ulaşmadığını da doğrularım."
