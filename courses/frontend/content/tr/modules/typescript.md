## Bir dakikada fikir

TypeScript, değerlerin şeklini derleme zamanında kontrol eder. Yapısaldır: iki tip, adları aynı olduğu için değil, üyeleri uyduğu için uyumludur. Sonra her annotation'ı siler; bu yüzden çalışan JavaScript'te tip kalmaz. Bir tip, kodun neyi beklediğini söyler. Çalışma zamanında bir network isteğinden, dosyadan ya da formdan gelenin ne olduğunu kanıtlamaz. TypeScript mülakat sorularının çoğu bu iki gerçeğe iner.

## Nasıl çalışır

Derleyici, kodun her noktasında bir değer hakkında neyi bildiğini takip eder. `string | undefined` gibi bir union, derleyicinin anladığı kontrollerle daraltılır: `typeof`, `in`, `instanceof`, bir literal ile eşitlik, truthiness ve bir discriminant property. Kontrolden sonra bloğun içindeki tip daha dardır.

```ts
type Result =
  | { status: 'ok'; data: string[] }
  | { status: 'error'; message: string }

function show(result: Result) {
  switch (result.status) {
    case 'ok':
      return result.data.join(', ')
    case 'error':
      return result.message
    default: {
      const unreachable: never = result
      return unreachable
    }
  }
}
```

Birisi üçüncü bir status ekler ve onu ele almazsa, `never` ataması derlenmez. Durumlar için discriminated union kullanmanın sebebi budur.

`unknown` güvenli üst tiptir. Ona her şeyi atayabilirsin, ama kullanmadan önce daraltmak zorundasın. `any` o değer ve ona dokunan her şey için kontrolü kapatır, bu yüzden sessizce yayılır. `satisfies`, bir değerin bir tipe uyduğunu kontrol eder ama kendi daha kesin çıkarılmış tipini korur:

```ts
const routes = {
  home: '/',
  product: '/products/:id',
} satisfies Record<string, string>
```

Generic'ler bir fonksiyonun girdi ve çıktıları arasındaki ilişkiyi korumasına izin verir. `<T extends { id: string }>` gibi bir constraint, `T`'nin hangi üyelere sahip olması gerektiğini söyler ve dönüş tipi doğrudan `T`'yi kullanabilir.

Tipler çalışma zamanında kaybolur. `as` ile bir cast, derleyiciye sana güvenmesini söyler ve hiçbir şey kontrol edilmez. Sunucudan gelen bir cevap, bir tip taşıyabilmeden önce çalışma zamanı kontrolü ister; genelde bir schema kütüphanesi ya da bir type predicate döndüren elle yazılmış bir guard.

## Seçenekler ve ödünler

| Teknik | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Discriminated union | Yazılacak ve bakımı yapılacak daha fazla durum | Bir değer birkaç durumdan birinde olabilir |
| Sınırda `unknown` | Açık daraltma kodu | Veri programın dışından geliyor |
| Generic fonksiyon | Okumak zorlaşır, hata mesajları uzar | Çıktı girdinin tipine bağlı |
| `satisfies` | Yalnızca kontrol eder, çalışma zamanı kodu eklemez | Literal tipin korunmasını ve bir şeklin kontrol edilmesini istiyorsun |
| Çalışma zamanı schema doğrulaması | Kod boyutu ve bir parse adımı | Veri bir network ya da depolama sınırını geçiyor |
| `as` assertion | Kontrolü kaldırır ve riski gizler | Derleyicinin göremediği bir şeyi biliyorsun ve bunu söylüyorsun |

## Nerede bozulur

- **API hakkında yalan söyleyen bir tip.** Interface `User` diyor, ama sunucu silinmiş bir kullanıcı için `null` gönderiyor. Kod `user.name`'i okur ve hata fırlatır. Cevabı sınırda doğrula ve doğrulayana kadar `unknown` döndür.
- **Bir hatayı susturan cast.** `as Product`, derleme hatasını yok eder ve eksik bir alan sonra UI'da ortaya çıkar. Cast'i bir guard ile değiştir ya da tipi düzelt.
- **Güvenli görünen index erişimi.** `noUncheckedIndexedAccess` açık değilse `items[0]`'ın tipi `T`'dir; bu yüzden boş bir dizi derleyiciyi geçer ve çalışma zamanında çöker. Yeni projelerde bu flag'i aç.
- **Kontrolleri atlayan geniş bir union.** İçinde `string` olan bir tip her literal'ı uyumlu yapar; bu yüzden yanlış yazılmış bir status derlenir. Sonlu kümeler için literal union kullan.

## AI burada neyi yanlış yapar

- Bir hatayı yok etmek için `any` ya da `as`'e cast eder. Tipi düzeltmesini ya da bir guard eklemesini iste ve yorumda bir sebebi olmayan her cast'i reddet.
- API cevabı için bir tip tanımlar ve onu doğrulanmış gibi ele alır. Tip bir iddiadır, kontrol değildir. Parse adımını ara.
- Bir string literal union yeterliyken `enum` kullanır ve ihtiyacın olmayan çalışma zamanı kodu ekler. Neden olduğunu sor.
- `interface` ile `type`'ın her durumda birbirinin yerine geçtiğini söyler. Declaration merging gerçek bir farktır; projenin kuralını kontrol et.

## Mülakatta

Derleme zamanı ve çalışma zamanı ayrımıyla başla, çünkü adayların çoğu burada erken durur. Sonra bir daraltma örneği ve bir sınır göster: "Tip, kodun varsayımlarını kanıtlar. Schema veriyi kanıtlar. API cevabını sınırda bir kez doğrularım, geri kalan kod daraltılmış tipe güvenir."

İyi bir kapanış: "Strict modu ve noUncheckedIndexedAccess'i açar, any cast'lerini guard'larla değiştirir ve bozuk bir cevabı sınırdan geçiren bir test eklerim."
