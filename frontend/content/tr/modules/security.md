## Bir dakikada fikir

Tarayıcı güvenliği hatalarının çoğu tek bir yanlışa iner: başkasının yazdığı veri kod gibi ele alınır ya da bir sayfa sorgulaması gereken bir isteğe güvenir. Siteler arası betik çalıştırma (XSS), saldırganın verisini sayfaya betik olarak sokar. Siteler arası istek sahteciliği (CSRF), kullanıcının istemediği bir istek gönderir. Clickjacking, kullanıcıya seçmediği bir çerçevenin içinde gerçek bir sayfa gösterir. Frontend savunması katmanlıdır: varsayılan olarak kaçışlamak, neyin çalışabileceğini sınırlayan bir içerik güvenlik politikası, tarayıcının yalnızca olması gereken yerlerde gönderdiği çerezler ve bilerek kabul ettiğimiz kısa bir üçüncü taraf kod listesi.

## Nasıl çalışır

Siteler arası betik çalıştırma bağlama bağlıdır. Aynı string metin olarak zararsızdır, bir özniteliğin içinde tehlikelidir, bir URL'nin içinde de tehlikelidir. Kontrol edilecek şey girdi değil, sink'tir.

```html
<!-- Safe: the browser treats the value as text -->
<p id="comment"></p>
<script>
  document.getElementById("comment").textContent = userComment;
</script>
```

```text
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-r4nd0m'; frame-ancestors 'none'
```

Bu header, bu origin'den gelen betiklere ve nonce taşıyan her betiğe izin verir, başka sitelerin çerçeveleme yapmasını da engeller.

`innerHTML`, girdisini markup olarak ayrıştırır. React metin çocuklarını varsayılan olarak kaçışlar, ama `dangerouslySetInnerHTML` bu kaçışı atlar. React ayrıca bir `href` değerini de sanitize etmez, bu yüzden kullanıcı girdisinden gelen bir `javascript:` URL'si tıklanınca yine çalışır.

## Seçenekler ve ödünler

| Seçenek | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| `localStorage`'da token | Origin'deki her betik onu okuyabilir, bu yüzden tek bir XSS token'ı sızdırır | Sunucu tarafında bir oturumun yoksa ve XSS'in ciddi bir risk olduğunu kabul ediyorsan |
| `SameSite` ayarlı `HttpOnly` çerez | JavaScript onu okuyamaz ve isteklerde CSRF savunmasına ihtiyaç duyarsın | Uygulamanın aynı siteden bir backend'i varsa, yaygın durum budur |
| Yenileme çerezli bellek içi token | Sayfa yenilenince sessiz bir yenileme gerekir | API ayrıysa ve kısa ömürlü access token kabul edilebilirse |
| Nonce ya da hash'li sıkı CSP | Satır içi betikler işaretlenmelidir ve eski kod bozulur | Yeni kod ya da her betiğin üzerinde kontrolün olduğu bir sayfa |

## Nerede bozulur

- **Bir yayından sonra CSP uygulamayı engeller.** Yeni bir satır içi betik ya da üçüncü taraf etiketi reddedilir. Rapor modu, zorlamadan önce ihlalleri gösterir.
- **Bir bağımlılık güncellemesi kurulumda kötü amaçlı kod çalıştırır.** Kurulum betikleri geliştiricinin yetkileriyle çalışır. Bir lock dosyası kullan, `npm ci` ile kur ve projenin ihtiyacı olmayan yerlerde kurulum betiklerini kapatmayı düşün.
- **`postMessage` her göndereni güvenilir sayar.** Her mesaja göre hareket eden bir dinleyici, başka bir sayfa tarafından yönlendirilebilir. `event.origin` ve mesaj biçimini kontrol et.
- **Bir refactor sırasında sanitizer kaldırılır.** HTML olarak render edilen Markdown, sanitizer hatta durduğu sürece güvenlidir. Birim testlerinde bilinen bir payload ile test et.
- **Bir üçüncü taraf betik formu okur.** Tag manager'lar sahibinin eklediği her kodu çalıştırabilir. Bir politikayla sınırla ve bir sürüme sabitlediğin dosyalar için alt kaynak bütünlüğü kullan.

## AI burada neyi yanlış yapar

- Örnek kısa olduğu için varsayılan olarak JWT'yi `localStorage`'da saklar. Kod yazmadan önce ondan ödünü ve çerez seçeneğini iste.
- Bir hatayı yok etmek için CSP'ye `'unsafe-inline'` ekler. Bunu koda değil, yanıttaki politika header'ını okuyarak yakala.
- Kullanıcı Markdown'ını, ham HTML eklentisiyle ve sanitizer olmadan render eder. `<img src=x onerror=alert(1)>` değerini alana yapıştırarak yakala.
- Şablon oluşturmak için `eval` ya da `new Function` kullanır. Birleştirmeden önce bu çağrılar için arama yaparak yakala.

## Mülakatta

Varlıkla başla: neyin özel kalması gerektiğiyle, bir oturum ya da kişisel veri gibi. Sonra her risk için saldırı sınıfını ve ona karşı kontrolü adlandır. XSS için kontrol kaçışlama artı bir CSP'dir. CSRF için `SameSite` çerezleri ve gerekirse bir token'dır. Tarayıcı OAuth istemcisi için, OAuth güvenlik en iyi uygulamasının anlattığı gibi PKCE'li yetkilendirme kodu akışını kullandığını ve implicit grant kullanmadığını söyle. Kabul ettiğin ödünle bitir, örneğin yenileme yolu gerektiren kısa ömürlü bir access token.

İyi bir kapanış cümlesi: "Politikayı önce yalnızca rapor modunda başlatır, bulduklarını düzeltir, sonra zorlarım, böylece yayın ödeme adımını bozmaz."
