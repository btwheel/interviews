## Bir dakikada fikir

Tarayıcıda JavaScript tek bir thread üzerinde çalışır. Kodun, event handler'ların ve promise callback'lerinin sırası, tarayıcının işleriyle (layout, paint ve input) dönüşümlü gelir. Sıradaki işe event loop karar verir. Rastgele görünen hataların çoğu (bayat bir değer, unmount'tan sonra gelen bir güncelleme ya da geç kalan bir tıklama) bu sıra hakkında ya da bir referansı kimin hâlâ tuttuğu hakkında yanlış bir tahminden gelir.

## Nasıl çalışır

Loop, task kuyruğundan bir task alır, onu sonuna kadar çalıştırır, sonra bir sonraki task'ı almadan önce microtask kuyruğunu tamamen boşaltır. Tarayıcı task'lar arasında render edebilir, ama hiçbir task'ın ortasında etmez.

```text
run one task -> drain all microtasks -> maybe render -> next task
tasks:       setTimeout, click and input events, network callbacks
microtasks:  promise callbacks, queueMicrotask, MutationObserver
```

Bir promise callback'i, promise zaten çözülmüş olsa bile asla senkron çalışmaz. Bu yüzden `.then()` sonrasındaki kod her zaman `.then()` callback'inden önce çalışır; bir timer callback'i ise mevcut task ve onun microtask'leri bitene kadar bekler.

Closure'lar değişkenleri yakalar, değerleri değil. Bir döngüde `var` kullanılarak oluşturulan bir fonksiyon tek bir paylaşılan değişkeni görür; `let` ise her iterasyona kendi binding'ini verir. `this` fonksiyonun nerede yazıldığıyla değil, çağrı yeri tarafından belirlenir. Arrow fonksiyonlar `this`'i çevresindeki kapsamdan alır; bu yüzden callback'lere ve class field'larına uygundurlar.

İptal için `AbortController`, fetch ve event listener'ların anladığı bir signal verir. Her tuş vuruşunda yeni bir istek başlatan bir arama kutusu, önceki isteği iptal etmeli ve geç gelen cevabı yok saymalıdır:

```js
let controller
async function search(query) {
  controller?.abort()
  controller = new AbortController()
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
    return await res.json()
  } catch (error) {
    if (error.name !== 'AbortError') throw error
  }
}
```

İptal edilen bir fetch `AbortError` ile reddedilir. Bunu bir hata değil, normal bir sonuç olarak ele al.

## Seçenekler ve ödünler

| Teknik | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Debounce | Sonuç bir duraklamadan sonra gelir, bu yüzden geri bildirim geç olur | Son değer önemliyse, mesela bir arama sorgusu |
| Throttle | Bazı ara event'ler bilerek atlanır | Düzenli güncelleme gerekiyorsa, mesela scroll konumu |
| Bayat istekler için `AbortController` | Her çağıran abort hatasını ele almak zorundadır | Yeni bir istek eski cevabı işe yaramaz hale getiriyorsa |
| `queueMicrotask` | Tarayıcı render edebilmeden ya da input işleyebilmeden önce çalışır | Bir sonraki paint'ten önce küçük bir adımı bitirmen gerekiyorsa |
| Yield için `setTimeout` | Parçalar arasına gecikme ekler | Uzun bir döngü arada input'un çalışmasına izin vermeli |

## Nerede bozulur

- **Bir listener'dan bellek sızıntısı.** Bir component `window` listener'ı ekler ama hiç kaldırmaz. Her mount bir tane daha ekler ve handler eski component'in verisini canlı tutar. Cleanup'ta kaldır ya da `addEventListener`'a bir `AbortSignal` ver ve unmount'ta abort et.
- **Ateşlenmeye devam eden bir timer.** Bir interval closure içinde oluşturulur ve id'si kaybolur. Id'yi sakla ve iş bittiğinde temizle.
- **Sırası karışık cevaplar.** İki arama çalışır. İkinci cevap önce gelir, sonra birinci cevap onun üstüne yazar. State'i yazmadan önce eski isteği abort et ya da sorguyu karşılaştır.
- **Bir closure'ın tuttuğu ayrılmış DOM ağacı.** Bir cache, kaldırılmış node'lara referans tutar. Sayfanın belleği her navigasyonda büyür.

## AI burada neyi yanlış yapar

- `setTimeout(fn, 0)`'ın "hemen" çalıştığını söyler. Mevcut task'tan ve sıraya girmiş her microtask'ten sonra çalışır; bu çok daha geç olabilir.
- Son çağrıyı kaybeden ya da gereksinim son kenara ihtiyaç duyarken baş kenarda ateşlenen bir debounce yazar. Tam davranışı iste ve son çağrıyı test et.
- Bir object metodunun içindeki arrow fonksiyonda `this` kullanır ve nesnenin geleceğini bekler. `this`'in nereden geldiğini kontrol et.
- Bir isteğe `AbortController` ekler ama çağıranın `AbortError`'ı yakalaması gerektiğini unutur. İptal yolunu bir kez çalıştır ve konsolu oku.

## Mülakatta

Düzeltmeden önce modeli anlat: tek thread, task'lar, microtask'ler, render fırsatları. Sonra belirtiyi ve ona yol açan sırayı adlandır. "İkinci cevap kazanıyor, çünkü birinci en son geliyor. Önceki isteği abort edeceğim ve sonucunu yok sayacağım."

Güçlü bir kapanış: "Yavaş ağ throttle'ı ile yarış durumunu yeniden üretir, abort'u ekler ve bayat sonucun state'e hiç ulaşmadığını doğrulardım. Sonra geri ileri gezindikten sonra heap snapshot'ında listener sayısına bakardım."
