## Bir dakikada fikir

Erişilebilirlik, klavye, ekran okuyucu, büyüteç, sesli kontrol ya da yüksek kontrast ayarı kullanan kişilerin, herkesle aynı görevleri tamamlayabilmesi demektir. Kodda bunun çoğu tek bir soruya iner: tarayıcı bu eleman hakkında yardımcı teknolojiye ne söylüyor? Tarayıcı, HTML'den ve rollerinden, adlarından ve durumlarından bir erişilebilirlik ağacı oluşturur. Bu ağaç yanlışsa, sayfa ne kadar iyi görünürse görünsün, o kullanıcılar için yanlıştır.

## Nasıl çalışır

Yerel elemandan başla. Bir `<button>` zaten "button" rolüne sahiptir, odak alır, Enter ve Space'e yanıt verir ve adını duyurur. Tıklama handler'ı olan bir `<div>`'in bunların hiçbiri yoktur. Eklediğin her ek ARIA özniteliği, kendin tutman gereken bir sözdür.

```html
<!-- Wrong: no role, no focus, no keyboard support -->
<div class="btn" onclick="save()">Save</div>

<!-- Right: the browser does the work -->
<button type="button" onclick="save()">Save</button>

<!-- A status message that screen readers announce without moving focus -->
<p role="status">Saved</p>
```

Erişilebilir ad, bir düğmenin içeriğinden, `aria-label`'dan ya da bir input'a bağlı bir `<label>`'dan gelir. Görünür bir label ile ad farklıysa, sesle kontrol eden kullanıcı görünen kelimeleri söyler ve control yanıt vermez. Görünür metni adın içinde tut.

## Seçenekler ve ödünler

| Yaklaşım | Maliyeti | Ne zaman seç |
| --- | --- | --- |
| Yerel HTML elemanı | Stil için daha fazla özen gerekir, ama bakılacak bir şey yoktur | Neredeyse her zaman. Herhangi bir şeyden önce elemanı dene |
| Özel widget'ta ARIA rolü | Odağı, tuşları ve durumları kendin uygularsın | Hiçbir yerel eleman uymuyorsa, ör. bir ağaç ya da combobox |
| Component kütüphanesi | Hatalarını ve eksiklerini devralırsın | Kütüphane testlerini geçiyorsa ve klavye dokümanlarını okuduysan |
| `showModal()` ile yerel `<dialog>` | Eski tarayıcılar için bir fallback gerekir | Bir modal lazımsa; odak ve Escape hazır gelir |

## Nerede bozulur

- **Bir rota değişikliğinden sonra odak kaybolur.** Eski sayfa kaldırılır, odak dokümanın en üstüne düşer. Odağı yeni ana başlığa ya da yeni görünümün ilk kontrolüne taşı.
- **Bir modal, klavye odağının arkasındaki sayfaya kaçmasına izin verir.** Yerel bir dialog kullan ya da odağı dialog'un içinde tut ve kapandığında tetikleyiciye geri ver.
- **Bir canlı bölge hiçbir şey duyurmaz.** Bölge, metni değişmeden önce sayfada var olmalıdır. Bölgeyi ve metni aynı güncellemede eklemek çoğu zaman sessiz kalır.
- **Otomatik kontroller geçer, ama bir ekran okuyucu kullanıcısı takılır.** axe gibi araçlar yalnızca bazı sorunları bulur. Bir control bir ada sahip olup yine de klavyeden kullanılamaz olabilir.
- **Hata durumunu yalnızca renk taşır.** Metin ve bir ikon ekle; böylece renkleri ayırt edemeyen kişiler de hatayı görür.

## AI burada neyi yanlış yapar

- Bir div'e `role="button"` ekler ve klavyeyi unutur. Fareyi kullanmadan sayfada Tab'a basarak yakala.
- Görünen metinden farklı bir `aria-label` yazar. Sesle kontrol ile ya da etiketi boyanan metinle karşılaştırarak yakala.
- Odaklanabilir bir elemana `aria-hidden="true"` koyar. Tarayıcının erişilebilirlik panelinde yakala.
- Tek etiket olarak bir placeholder kullanır. Placeholder, kullanıcı yazınca kaybolur. Gerçek bir `<label>` olup olmadığını kontrol ederek yakala.

## Mülakatta

Kullanıcıyla başla: "Bunu kim, hangi araçlarla kullanıyor?" Sonra yerel HTML ile başladığını ve ARIA eklemeden önce erişilebilirlik ağacını kontrol ettiğini söyle. Çalıştırdığın üç kontrolü adlandır: yalnızca klavye, ana akışta bir ekran okuyucu ve ilk geçiş olarak gördüğün, son geçiş olarak değil, otomatik bir tarama. Somut bir hata ve düzeltmesini ver; örneğin navigasyondan sonra odağın sıfırlanması. Ödünle bitir: özel bir widget gerçek bir emek ister; bu yüzden yerel eleman uyduğunda onu seçersin.

İyi bir kapanış cümlesi: "Yayından önce ödeme akışını klavye ve VoiceOver ile test ederdim; çünkü otomatik bir tarama hata mesajının duyurulup duyurulmadığını bana söylemez."
