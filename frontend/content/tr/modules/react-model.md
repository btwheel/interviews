## Bir dakikada fikir

React bir component ile iki iş yapar. Render, mevcut state için UI'ı tarif etmek üzere fonksiyonunu çağırır. Commit ise farkı DOM'a uygular. React'te şaşırtıcı şeylerin çoğu, bir render'ın yalnızca bir hesaplama olduğunu unutmaktan gelir: state'in bir snapshot'ını okur, birden fazla çalışabilir ve kendi dışında hiçbir şeyi değiştirmemelidir. Bu modeli akılda tutarsan key, effect, ref ve memoization sihirli olmaktan çıkar.

## Nasıl çalışır

Bir state güncellemesi, çalışan fonksiyondaki mevcut değişkenleri değiştirmez. Yeni bir render planlar ve o render yeni bir snapshot okur. Bu yüzden bir event handler, ileride bir şeyi await etse bile tıklama anındaki değeri görür:

```jsx
function Counter() {
  const [count, setCount] = useState(0)
  function handleClick() {
    setCount(count + 1)
    setCount(count + 1) // still adds one: both calls read the same snapshot
  }
  return <button onClick={handleClick}>{count}</button>
}
```

Bir sonraki değer öncekine bağlıysa updater formunu kullan: `setCount(c => c + 1)`.

React çocukları bir parent içindeki konumlarıyla ve `key`'leriyle tanır. `key={index}` kullanılan bir liste, öğe eklendiğinde ya da yeniden sıralandığında component state'ini yanlış öğeye taşır. Veriden gelen sabit bir key, state'i öğeyle birlikte tutar. Bir component'in key'ini değiştirmek remount zorlar; bu, bir formu sıfırlamanın işe yarar bir yoludur.

Bir effect commit'ten sonra çalışır ve component'i React dışındaki bir şeyle, mesela bir socket, bir subscription ya da bir DOM API ile senkronize eder. Türetilmiş değerler için uygun yer değildir. Bir değer render sırasında props ya da state'ten hesaplanabiliyorsa, orada hesapla. Effect'ler Strict Mode altında geliştirme sırasında iki kez de çalışır; bu yüzden eksik bir cleanup hızla ortaya çıkar.

Ref'ler, render'a yol açmayan değiştirilebilir bir değer tutar. DOM node'ları ve timer'lar için uygundurlar. Render sırasında `ref.current` okumak ya da yazmak render modelini bozar, çünkü çıktı React'in takip edemediği bir şeye bağlı hâle gelir.

## Seçenekler ve ödünler

| Teknik | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| State'i kullanan component'e doğru indirmek | Ağaç yeniden düzenlenince props'un şekli değişir | Yalnızca bir alt ağaç değeri okuyorsa |
| Children'ı kompozisyon olarak geçmek | Parent, layout'un daha fazlasına sahip olur | Bir wrapper'ın mantığını değil içeriğini değiştirmesi gerekiyorsa |
| Context | Değer değiştiğinde her consumer yeniden render olur | Birkaç değer çok seviyede okunuyor ve nadiren değişiyorsa |
| `startTransition` | Güncelleme bir an için eski içeriği gösterebilir | Bir filtre ya da büyük bir liste güncellemesi yazmayı engellememeli |
| `memo` ve `useMemo` | Her render'da bellek ve bir karşılaştırma | Bir profil, aynı pahalı render'ın eşit props ile tekrarlandığını gösteriyorsa |
| Error boundary | Yazılıp bakımı yapılacak bir class component | Bir alt ağaç, tüm sayfayı bozmadan başarısız olmalıysa |

## Nerede bozulur

- **Her render'da değişen bir context değeri.** Provider her seferinde yeni bir object literal geçirir; bu yüzden okuduğu hiçbir şey değişmese bile her consumer yeniden render olur. Değeri memoize et ya da context'i böl.
- **Bir effect'te bayat closure.** Bir interval, `count`'u ilk render'dan okur ve yeni değerleri hiç görmez. Updater formunu kullan ya da bağımlılığı listele ve cleanup yap.
- **Türetilmiş bir değer için kullanılan effect.** Her değişiklikten sonra bir effect içinde state set etmek fazladan bir render ve yanlış değerin bir an görünmesine yol açar. Değeri render sırasında hesapla.
- **Hatayı yakalamayan bir error boundary.** Event handler'larda ve async kodda fırlatılan hatalar boundary tarafından yakalanmaz. Bunları try ve catch ile ele al ve bir error state set et.

## AI burada neyi yanlış yapar

- Her handler'ı `useCallback`, her değeri `useMemo` ile sarar. Her birini haklı çıkaran profili iste ve kanıtı olmayanları kaldır.
- Getirilen veriyi bir effect'e koyar ve bir sebep olmadan state'e kopyalar. Verinin bir server-state kütüphanesine mi yoksa URL'e mi ait olduğunu sor.
- Bağımlılıkları, nedenini düzeltmek yerine uyarıyı silerek listeler. Her bağımlılığın neden gerekli olduğunu açıklamasını iste.
- React Compiler'ın tüm memoization'ı gereksiz kıldığını söyler. Bunun büyük bölümünü kaldırır, ama React kuralları yine geçerlidir; compiler çıktısını ve lint sonuçlarını kontrol et.

## Mülakatta

Render ve commit ayrımıyla başla, sonra her hook'un neyi okuyup neyi yazdığını söyle. "Handler tıklamadaki snapshot'ı okur, yani bir handler içindeki iki güncelleme updater formunu gerektirir." Bu cümle çıktıyı tahmin edebildiğini gösterir ve mülakatçılar tam da bunu test eder.

Güçlü bir kapanış: "Memoize etmeden önce component'i profilleyir, state'in aşağı taşınıp taşınamayacağına bakar ve effect'in gerçekten React dışındaki bir şeyle senkronize ettiğini doğrularım."
