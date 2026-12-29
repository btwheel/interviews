## Bir dakikada fikir

Bir müşteri ödeme yaptığında iki sistemin aynı sonuçta buluşması gerekir. Ödeme sağlayıcısı kartı çeker, senin veritabanın siparişi kaydeder. İkisi ortak bir işlem paylaşmaz. Sağlayıcı kartı çektikten sonra istek zaman aşımına uğrayabilir. Bir webhook iki kez gelebilir ya da daha sonra gelen başka bir olaydan sonra ulaşabilir. Tasarımın sorusu şudur: her adım güvenle tekrar çalışabilir mi, ve senin kaydın hâlâ sağlayıcınınkiyle eşleşiyor mu? İşin büyük kısmını üç araç taşır: idempotency key, her olay için bir kez uygulanan imzalı webhook'lar ve mutabakat. Kart numaraları asla kendi sunucularına ulaşmamalı, çünkü aksi halde tüm kart ortamı PCI DSS kapsamına girer.

## Nasıl çalışır

Bir sipariş, tek deneme:

```text
1. Save order 42 as pending, and store the key "order-42-try-1" with it
2. Send create-payment with Idempotency-Key "order-42-try-1", amount 1099, currency EUR
   The request times out, but the provider already charged the card
3. Retry with the same key. The provider returns the saved result, with no second charge
4. The provider sends a signed webhook, payment_intent.succeeded, with a Stripe-Signature header
5. Your handler verifies the signature on the raw body, then in one transaction
   inserts the event id if it is new, locks order 42, and moves pending to paid
6. A duplicate delivery finds the event id and changes nothing
7. Nightly, compare the provider's payments with your orders by id and amount
```

```python
def handle_event(raw_body: bytes, signature: str) -> int:
    if not verify_signature(raw_body, signature):
        return 400
    event = json.loads(raw_body)
    with db.transaction():
        if not db.insert_if_absent("processed_events", event["id"]):
            return 200
        order = db.get_order(event["data"]["object"]["metadata"]["order_id"], lock=True)
        if event["type"] == "payment_intent.succeeded" and order.status == "pending":
            order.status = "paid"
    return 200
```

## Seçimler ve ödünler

| Seçenek | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Barındırılan ödeme sayfası, sağlayıcının sayfası ya da yönlendirme | Sayfa üzerindeki kontrol azalır, bir yönlendirmeyi de yönetmen gerekir | Kart verisinin sistemlerinin dışında kalmasını istiyorsan |
| Sağlayıcının sunduğu gömülü alanlar | Daha fazla ön yüz işi, ve düzen sağlayıcının alanlarına uymalı | Kendi düzenin gerekiyor, ama yine de kart numaralarını işlememelisin |
| API'ye veri gönderen kendi kart formun | Tam PCI DSS kapsamı, Stripe'ın sayımına göre 300'ün üzerinde kontrol | Neredeyse hiçbir zaman, ve yalnızca bir denetim planın hazırsa |
| Her deneme için bir idempotency key | Her deneme için saklanan bir anahtar ve kayıtlı sonuç | Zaman aşımının tekrarlayabileceği her oluşturma ya da çekim isteği |
| Durum değiştiğinin sinyali olarak webhook | Geç, tekrarlı ve sırasız olaylar, bunları ele almak zorundasın | Durum değişikliği müşterinin tarayıcısı kapandıktan sonra oluyorsa |
| API'yi sorgulamak (polling) | Ek yük ve gecikme | Bir webhook kaçırıldığında yedek yöntem olarak |
| Gece mutabakatı | Boşluklar bir gün geç görünür | Her zaman. Anahtarların ve webhook'ların kaçırdığını yakalar |

## Nerede bozulur

- **Zaman aşımından sonra çift çekim.** İstemci oluşturma çağrısını anahtar olmadan yeniden dener, bu yüzden sağlayıcı iki denemeyi tutar. Neden: yeniden deneme yeni bir istek gibi görünür. Çözüm: sipariş denemesi başına bir anahtar, çağrıdan önce kaydedilir ve her yeniden denemede aynen kullanılır. Farklı bir içerikle kullanılan aynı anahtar reddedilmelidir.
- **Bir hata teslimatları durdurur.** Bir handler tek bir olay türü için 500 döner. Sağlayıcı canlı modda üç güne kadar yeniden dener, sonra o olayı denemeyi bırakır. Neden: başarısız teslimatlar için uyarı yok. Çözüm: başarısız teslimatlarda uyarı kur ve handler'ı düzelt.
- **Geç gelen bir olay siparişi geriye çeker.** Başarılı bir olaydan sonra bir iade olayı uygulanır ve kod durumu yalnızca olaya bakarak ayarlar. Çözüm: mevcut durumu okuyan bir durum koruması, belirsiz olduğunda ise bir API okuması.
- **Her imza kontrolü başarısız olur.** Bir JSON ara katmanı gövdeyi ayrıştırıp yeniden yazar, bu yüzden HMAC artık eşleşmez. Ekip doğrulamayı kapatır, bu da herkesin sahte bir "ödendi" olayı göndermesine izin verir. Çözüm: doğrulamayı ham baytlar üzerinde yap.
- **Paraları float ile tutmak.** Tutarlar float olarak saklanır, bu yüzden toplamlar bir sent kayar. Çözüm: her tutarın yanında para birimi kodu olan, en küçük birimde tam sayılar.
- **Defterde olmayan iadeler.** Sağlayıcıda kısmi bir iade var ama kayıtlarında yok, bu yüzden sipariş tutarın tamamını alınmış gösterir. Çözüm: mutabakatta kontrol edilen bir iade tablosu.

## AI burada nerede yanılır

- "Kontrolü biz sağlayalım diye" kart numarasını kendi API'sine gönderen bir kart formu kurar. Kart numarasının ilk hangi sunucuya ulaştığını kontrol et. Senin sunucun ise dur.
- Yeniden deneme döngüsünün içinde yeni rastgele bir idempotency key üretir. Anahtarın bir kez üretilip her yeniden denemede değişmeden gönderildiğini kontrol et.
- JSON'u ayrıştırır, sonra imzayı yeniden serileştirilmiş metne karşı doğrular. Doğrulamanın ham baytları aldığını kontrol et.
- Olayları created zaman damgasına göre sıralar. Sağlayıcının kuralını kontrol et: Stripe, olay sırasını belirlemek için created kullanılmamasını söyler.
- Tutarları float olarak saklar. Tutarın minör birimde tam sayı olduğunu ve para biriminin yanında saklandığını kontrol et.
- Siparişi başarı sayfasından ödendi olarak işaretler. Ödendi durumunun doğrulanmış bir webhook'tan ya da ödemenin sunucu tarafında okunmasından geldiğini kontrol et.

## Mülakatta

60 ila 90 saniye harca. Riskle başla: "Bir ödeme ortak bir işlem olmadan iki sistemden geçer, bu yüzden tekrarlara ve geç gelen olaylara hazırlanırım." Sonra yol: "Her deneme için bir idempotency key oluşturur ve siparişle birlikte saklarım. Kart verisi sağlayıcının barındırılan sayfasından geçer, böylece sunucularımız PCI DSS'in büyük kısmının dışında kalır." Sonra olay: "Webhook ham gövde üzerinde doğrulanır, olay kimliğiyle ve sipariş değişikliğiyle aynı işlemde kaydedilir ve mevcut duruma göre korunur, çünkü teslimat tekrar edebilir ve herhangi bir sırayla gelebilir." Sonra güvenlik ağı: "Gece mutabakatı, sağlayıcı kayıtlarını siparişlerle kimlik ve tutara göre eşleştirir." Son olarak test: "Sağlayıcının test modunda tekrarlanan ve sırası bozuk olayları yeniden oynatırım, bir zaman aşımı ve yeniden deneme zorlarım ve siparişe ait tek bir çekim olduğunu kontrol ederim."
