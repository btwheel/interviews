## Bir dakikada fikir

Bir design system; renk, boşluk, tip ve component'ler hakkında paylaşılan kararlar ile ekiplerin kod kopyalamadan kullanabileceği bir API'dir. CSS mekanizmayı sağlar: custom property'ler kararları tutar, cascade layer'lar kural gruplarının hangisinin kazanacağını belirler ve container query'ler bir component'in içinde durduğu kutuya uyum sağlamasını mümkün kılar. Sistemin kendisi API'dir ve yükseltme yoludur. Stylesheet yalnızca bu API'nin nasıl sunulduğudur.

## Nasıl çalışır

İyi sistemler üç katmanı birbirinden ayrı tutar. Ham değerler bir rengi ya da boyutu adlandırır. Semantic token'lar bir amacı adlandırır; örneğin birincil bir eylemin rengi. Component'ler yalnızca semantic token'ları okur; böylece bir tema değişikliği iki yüz selector yerine tek bir kapsamı düzenler.

```css
@layer reset, tokens, components, utilities;

@layer tokens {
  :root {
    --blue-600: oklch(50% 0.17 250);
    --color-action: var(--blue-600);
    --space-3: 0.75rem;
  }
  [data-theme="dark"] {
    --color-action: oklch(76% 0.12 245);
  }
}

@layer components {
  .card-wrap { container-type: inline-size; }
  .card { padding: var(--space-3); }
  .card__title { color: var(--color-action); }

  @container (min-width: 30rem) {
    .card { display: grid; grid-template-columns: 1fr 2fr; }
  }
}
```

`@layer` satırının sırası önemlidir. Daha sonraki bir layer'daki kural, her iki selector'ın specificity'si ne olursa olsun önceki layer'daki kuralı geçer. Layer'a alınmamış stiller her layer'ı geçer. Container query `.card`'ı hedefler, çünkü container onun üst elemanı olan `.card-wrap`'tır. Bir container kendi boyutunu sorgulayamaz.

## Seçenekler ve ödünler

| Yaklaşım | Maliyeti | Ne zaman seç |
| --- | --- | --- |
| Token ve layer'larla düz CSS | Adlandırmada disiplin; kuralları zorlayan bir build adımı yok | Ürün CSS'i doğrudan gönderiyor ve az temaya sahipse |
| CSS Modules | Üretilen class adları; global override'lar bilinçli bir kaçış ister | Component'lerin çalışma zamanı olmadan yerel stillere ihtiyacı varsa |
| Utility class'lar | Uzun class listeleri; tasarım kuralları bir config dosyasında durur | Ekip kısıtların markup'ta görünmesini istiyorsa |
| Çalışma zamanı CSS-in-JS | Stiller tarayıcıda hesaplanır; sunucu render'ı ek kurulum ister | Varyantlar çalışma zamanı props'una çok bağlıysa ve yığın zaten bunu kullanıyorsa |

## Nerede bozulur

- **Bir vendor stylesheet, buton padding'ini yok sayar.** Vendor CSS layer'a alınmamıştır; bu yüzden tanımladığın her layer'ı geçer. Vendor dosyasını kendi layer'ı içinde, ilk tanımlanacak şekilde yükleyerek düzelt; böylece senin layer'ların onu geçersiz kılabilir.
- **Bir flex öğesi küçülmeyi reddeder ve kartın dışına taşar.** `min-width`'i varsayılan olarak `auto`'dur; bu da içeriğinin genişliğidir. Küçülmesi gereken öğede `min-width: 0` ayarla.
- **Token şişmesi.** Üç yüz neredeyse aynı mavisi olan bir sistem, üç üründe üç farklı mavi alır. Semantic seti küçük tut ve her yeni token'ı gözden geçir.
- **Yeniden adlandırılan bir token, minor bir sürümde tüketicileri bozar.** Eski adı bir sürüm boyunca alias olarak tut, deprecated olarak işaretle ve bir codemod yayınla.

## AI burada neyi yanlış yapar

- Component dosyalarının içine token yerine hex değerleri yazar. Token dosyası dışında ham renkleri yasaklayan bir lint kuralıyla yakala.
- Dar bir kenar çubuğunda ve geniş bir sütunda görünen bir karta viewport media query'leri ekler. Kartı bir test sayfasında iki yerde de render ederek yakala.
- Başka bir kuralla tartışmayı kazanmak için `!important` ve uzun selector'ler ekler. Tarayıcının cascade panelinde, kazanan kuralın nerede durduğunu göstererek yakala.
- Sistemde olmayan token adları uydurur. Çıktıdaki her `var(--...)`'ı token dosyasıyla karşılaştırarak yakala.

## Mülakatta

Sorunla başla: ekipler stilleri kopyalar ve birbirinden uzaklaşır. Sonra sistemi token'lar, component'ler ve bir yükseltme yolu olarak tanımla. Mekanizmayı her biri bir cümleyle anlat: custom property'ler kararları taşır, layer'lar sırayı sabitler ve container query'ler component'leri sayfalarından bağımsız yapar. Ödünü adlandır: sıkı token'lar tutarlılığı korur ama tek seferlik bir ihtiyacı olan ekibi yavaşlatır. Sistemi nasıl sürümleyeceğini, bir token'ı nasıl deprecate edeceğini ve bir tema değişikliğini paylaşılan component'lerdeki görsel regresyon testleriyle nasıl kanıtlayacağını anlatarak bitir.
