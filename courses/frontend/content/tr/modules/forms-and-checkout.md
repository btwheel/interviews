## Bir dakikada fikir

Form, kişinin bitirmeye ya da ayrılmaya karar verdiği andır. Her alan çaba ve güven ister. İyi bir form yalnızca ihtiyacı olanı sorar, her alanı görünür bir metinle adlandırır, girdiyi doğru anda kontrol eder ve bir şey ters gittiğinde kişinin yazdıklarını korur. Ödeme formu bunlara para ekler. Kart bilgileri ödeme sağlayıcının barındırdığı bir sayfada olmalı ve sipariş, müşterinin ödemeden sonra gördüğü sayfayla değil, sunucun tarafından onaylanmalıdır.

## Nasıl çalışır

Bir checkout'u şu sırayla ele al:

```text
1. Label and type     visible <label>, input type, autocomplete token
2. Validate           browser checks first, error in text beside the field
3. Submit once        disable the button, send one idempotency key per attempt
4. Pay                send the customer to a hosted payment page
5. Confirm            webhook checkout.session.completed fulfils the order once
```

Önce etiketler gelir. WCAG 3.3.2, içerik girdi istediğinde etiketlerin ya da talimatların sağlanmasını söyler. autocomplete özniteliği `email`, `tel` ve `one-time-code` gibi sabit değerler kullanır; böylece tarayıcı alanı doğru doldurabilir.

Doğrulama tarayıcıda başlar. `required` özniteliği alan boşken formun gönderilmesini durdurur, `checkValidity()` ise sorunu olan bir alan için `false` döndürür. `reportValidity()` geçersiz alanları bildirir ve bir gönderim işleyicisinde `preventDefault()` ile birlikte kullanışlıdır. Script'i yalnızca tarayıcının ifade edemediği kurallar için ekle ve sunucu tarafında da bir kontrol tut.

Ödeme gönderimi tekrar edilmesine karşı güvenli olmalıdır. İstemci her denemeye bir idempotency key gönderir. Stripe, aynı key ile yapılan tekrar denemeye kaydedilmiş yanıtı döndürür; böylece bağlantı koptuğunda ikinci bir tahsilat oluşmaz.

## Seçimler ve ödünler

| Seçenek | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Yerel tarayıcı doğrulaması | Mesajlar tarayıcıya göre değişir ve biçimlendirme sınırlıdır | Basit kurallar ve hızlı bir ilk sürüm |
| Özel script doğrulaması | Test edilecek daha fazla kod ve script yoksa çalışmaz | Diğer alanlara ya da aramalara bağlı kurallar |
| Yalnızca sunucu tarafı doğrulama | Yavaş geri bildirim; her kontrol için bir gidiş dönüş | Tarayıcının sahip olmadığı veriye ihtiyaç duyan kurallar; her zaman ikinci kontrol olarak |
| Tam barındırılan ödeme sayfası | Daha az tasarım kontrolü ve sağlayıcının sayfasına bağımlılık | Kart verisinin kodunun dışında kalmasını ve hızlı bir başlangıcı istiyorsan |
| Gömülü ödeme formu | Daha fazla görünüm kontrolü ve izlenecek daha fazla güncelleme | Ödeme adımının sayfanda markanla uyumlu olması gerekiyorsa |
| Elements ile kendi kart alanların | En fazla iş ve en fazla bakım | Ödeme akışının tamamını kontrol etmen gerekiyorsa ve bunu yürütecek kişin varsa |

Stripe bu seçeneklerin bakım yükünü kendisi karşılaştırır: en az bakımı tam sayfa ister, gömülü form biraz ister, Elements en çoğunu ister.

## Nerede bozulur

- **Hata en üstte ve hiçbir alan neyin yanlış olduğunu söylemiyor.** Ekran okuyucu kullanan kişi onu bulamaz. Neden: mesaj bir alana bağlı değil. Düzeltme: mesajı alanın yanında metin olarak göster, alanı geçersiz olarak işaretle ve odağı ilk geçersiz alana taşı.
- **Kart iki kez çekilir.** Müşteri Öde'ye iki kez basar ya da bağlantı koptuktan sonra bir tekrar deneme çalışır. Neden: idempotency key yok ve istek gönderilirken düğme aktif kalıyor. Düzeltme: gönderirken düğmeyi devre dışı bırak ve her deneme için bir key gönder.
- **Ödeme yapan müşterinin siparişi yok.** Müşteri öder, sonra başarı sayfası yüklenmeden bağlantısı kopar. Neden: sipariş yalnızca o sayfada oluşturuluyor. Düzeltme: Stripe'ın istediği gibi siparişi `checkout.session.completed` webhook'undan oluştur. Stripe, yalnızca iniş sayfasına güvenemeyeceğini söyler.
- **Yazılan adres kayboluyor.** Bir sunucu hatası formu temizliyor. Neden: form her hatada sıfırlanıyor. Düzeltme: değerleri durumda tut ve bir taslağı tek sekmeyle sınırlı olan `sessionStorage`'a kaydet. Kart bilgilerini web depolamasında tutma.
- **Tarayıcı yanlış veriyi dolduruyor.** Bir alanın değeri, anlamına uymayan bir token taşıyor. Neden: token tahmin edildi. Düzeltme: o alan için MDN listesinden token seç ve otomatik doldurmayı destekleyen bir tarayıcıda test et.

## AI burada neyi yanlış yapar

- Düzgün görünmesi için placeholder'ı tek etiket olarak yazar. Her alan adı için erişilebilirlik ağacını kontrol ederek yakala.
- Geçerli adresleri reddeden katı bir e-posta deseni ekler. Artı işaretli ve uzun alan adlı bir adresle test ederek yakala.
- Kart alanlarını kendisi kurar ve kart numarasını state'e ya da depolamaya yazar. Kodu ve depolama çağrılarını kart alanları için tarayarak yakala.
- Siparişi başarı sayfası işleyicisinde yerine getirir. Akışı okuyarak ve bir webhook işleyicisinin var olduğunu ve test edildiğini kontrol ederek yakala.
- Bir Stripe parametresini ya da olay adını uydurur. Stripe referansını açıp adın orada olduğunu bularak yakala.
- Idempotency key olmadan bir tekrar deneme döngüsü yazar; böylece her tekrar deneme yeni bir tahsilat oluşturur. İstek kodunda bir key olup olmadığını okuyarak yakala.

## Mülakatta

Yaklaşık 60 ila 90 saniyede, şu sırayla cevap ver. Önce kişi: "Formu telefonda yazan biri dolduruyor; bu yüzden her alanın görünür bir etiketi ve doğru autocomplete token'ı var." Sonra hatalar: "Doğrulama gönderimde ve alan odağı kaybettikten sonra çalışır; her mesaj alanı adlandırır ve nasıl düzelteceğini söyler." Sonra para: "Kart bilgileri barındırılan bir sayfada kalır. Bir ödeme gönderimi tek bir idempotency key gönderir ve sipariş, iki kez çalışması güvenli olan bir webhook'tan gelir." Son olarak yeniden bakacağın ödünle kapat: "Barındırılan sayfa başlamak için hızlı ve güvenlidir; ama marka ödeme adımının sayfamızda olmasını istiyorsa gömülü forma geçer ve aynı trafikle test ederim."
