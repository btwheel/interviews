## Bir dakikada fikir

Kullanıcılar üç şeyi hisseder: ana içerik ne kadar hızlı görünüyor, sayfa ne kadar hızlı tepki veriyor ve sayfa yerinden oynuyor mu. Core Web Vitals her birine bir sayı verir. **LCP** (Largest Contentful Paint) yüklemeyi, **INP** (Interaction to Next Paint) tepkiyi, **CLS** (Cumulative Layout Shift) ise kararlılığı ölçer. İyi eşikler 2,5 saniye, 200 milisaniye ve 0,1'dir; gerçek ziyaretlerin 75. yüzdeliğinde ölçülür.

Performans işi bir döngüdür: sahada ölç, yavaş parçayı bul, tek bir şeyi değiştir, yeniden ölç. İlk adımı atlayanlar yanlış şeyi optimize eder.

## Nasıl çalışır

LCP tek bir gecikme değildir. Birbirinin ardından gelen dört parçadır:

```text
| TTFB | resource load delay | resource load duration | element render delay |
  server   late discovery        big file / slow CDN      blocked by CSS, JS
```

Her parçanın farklı bir düzeltmesi vardır. Tarayıcı görseli geç keşfediyorsa daha küçük bir görsel hiçbir şey yapmaz, çünkü gecikme indirme başlamadan önce yaşanır.

INP'nin de parçaları vardır: girdi gecikmesi (ana thread meşguldü), işleme süresi (senin handler'ların) ve sunum gecikmesi (stil, layout ve paint). JavaScript tek bir ana thread'de çalışır, bu yüzden 50 ms'den uzun bir task arkasındaki her tıklamayı bloke eder.

```html
<link rel="preload" as="image" href="/hero.avif" fetchpriority="high">
<img src="/hero.avif" width="1200" height="600" fetchpriority="high" alt="Team at work">
```

Preload geç keşfi düzeltir. `width` ve `height` yer ayırır, böylece görsel geldiğinde layout'u kaydıramaz.

## Seçenekler ve ödünler

| Teknik | Maliyeti | Ne zaman seç |
| --- | --- | --- |
| Route'a göre code splitting | Navigasyonda fazladan bir istek | İlk sayfa, kimsenin açmadığı sayfaların kodunu yüklüyorsa |
| Preload | Diğer kritik isteklerle yarışır | Bilinen bir kaynak geç keşfediliyorsa |
| Sanallaştırılmış liste | Sayfa içi arama ve erişilebilirlik zorlaşır | Bir liste yüzlerce satır ya da daha fazla render ediyorsa |
| İşi worker'a taşımak | Mesajlar kopyalanmalı ya da aktarılmalı | Bir hesaplama girdiyi bloke ediyorsa |
| Sunucu render'ı | Sunucu maliyeti ve hidrasyon işi | İçerik JavaScript çalışmadan önce görünmeliyse |
| Memoizasyon | Bellek ve ek karşılaştırmalar | Bir profil tekrarlayan pahalı render'ları gösteriyorsa |

## Nerede bozulur

- **Lab puanı yeşil, saha kırmızı.** Lighthouse tek bir simüle cihazda tek bir sayfa yüklemesi çalıştırır. Gerçek etkileşimlerden gelen INP'yi göremez. Kararı saha verisine bırak, nedeni bulmak için lab'i kullan.
- **Hero görselinde `loading="lazy"`.** Tarayıcı görseli istemeden önce layout'u bekler, bu yüzden LCP kötüleşir. Yalnızca ekranın altında başlayanları lazy-load et.
- **Sahibi olmayan bir tag manager büyür.** Üçüncü taraf script'ler senin ana thread'inde çalışır. INP yavaşça düşer ve hiçbir sürüm suçlu görünmez. CI'daki performans bütçesi senin kodunu yakalar, onların kodunu değil, bu yüzden üçüncü tarafları bir takvime göre gözden geçir.
- **Hidrasyon girdiyi bloke eder.** Sunucuda render edilmiş HTML hazır görünür, ama framework handler'larını bağlayana kadar tıklamalar beklenir.

## AI burada neyi yanlış yapar

- Her yere `useMemo` ve `useCallback` ekler. Her birini haklı çıkaracak profili iste.
- Genel bir on ipucu listesi verir. Bu liste bir teşhis değildir. Modele LCP dökümünü ver ve hangi parçanın baskın olduğunu sor.
- Hâlâ **FID**'den bahseder. INP, Mart 2024'te FID'in yerine Core Web Vital oldu.
- Hiç ölçmediği bir hız kazancı iddia eder. Çıktıdaki her sayıyı, trace'i çalıştırana kadar kanıtlanmamış say.

## Mülakatta

Kullanıcıyla ve metrikle başla: "Hangi sayfa, hangi kullanıcılar ve bu saha mı lab verisi mi?" Sonra baskın fazı adlandır ve bunu nasıl doğrulayacağını açıkla. Bir düzeltme öner, maliyetini söyle ve işe yaradığını ve geri gelmesini nasıl önleyeceğini kanıtlayacağını anlat.

İyi bir kapanış cümlesi: "Bunu bir flag arkasında trafiğin bir kısmına yayınlar, iki grup arasında p75 LCP'yi karşılaştırır ve bir sonraki sürümün geri almasını engellemek için bir bütçe eklerdim." Tek cümlede ölçümü, risk kontrolünü ve sahipliği gösterir.
