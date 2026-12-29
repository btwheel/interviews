## Bir dakikada fikir

Bir API, diğer ekiplerin üzerine inşa ettiği bir sözleşmedir; bu yüzden en zor kısımları zamanla değişen kısımlarıdır: retry'lar, sayfalar, hatalar ve yeni alanlar. İyi bir tasarım, yaygın yolu açık, hatalı yolu ise güvenli kılar. İstemci bir isteği işi iki kez yapmadan tekrar edebilmeli, bir listeyi satır kaçırmadan okuyabilmeli ve durum kodu ile gövdeden neyin yanlış gittiğini anlayabilmelidir.

Eylem adlarıyla anılan endpoint'lerden değil, kaynaklardan başla. Bir `transfer` oluşturabileceğin, okuyabileceğin ve listeleyebileceğin bir şeydir. “POST /transfers” ne olduğunu anlatır; “POST /doTransfer” ise kodun nasıl düzenlendiğini anlatır.

## Nasıl çalışır

Güvenli bir oluşturma çağrısı bir idempotency key taşır; böylece zaman aşımından sonraki bir retry parayı iki kez taşımaz. Sunucu anahtarı sonucuyla birlikte saklar ve tekrar gelen istek için saklanan sonucu döndürür.

```http
POST /v1/transfers HTTP/1.1
Idempotency-Key: 7c9e2f1a-3b4d-4e5f-8a6b-1d2c3e4f5a6b
Content-Type: application/json

{"from": "acc_1", "to": "acc_2", "amount": 1250, "currency": "EUR"}
```

İş kuralı başarısız olduğunda yanıt, her endpoint için aynı hata biçimini kullanır. RFC 9457, RFC 7807'nin yerini alan bu “problem details” biçimini tanımlar:

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{"type": "https://api.example.com/problems/insufficient-funds",
 "title": "Insufficient funds",
 "status": 422,
 "detail": "Balance is 1000 EUR; the transfer needs 1250 EUR.",
 "instance": "/v1/transfers/req_8h2"}
```

Durum kodunu sonucun sınıfı için kullan: yeni bir kaynak için `Location` başlığıyla 201, gövdesiz başarı için 204, çağıran kimlik doğrulanmamışsa 401, kimliği doğrulanmış ama izni yoksa 403, kaynak yoksa 404, durum çakışmasında 409, geçerli ama iş kurallarının reddettiği bir istek için 422 ve bir hız sınırı uygulandığında 429. Para API'lerinde tutarlar genellikle minör birimlerde tam sayılardır; yani 1250, 12,50 EUR demektir.

## Seçenekler ve ödünler

| Seçim | Bedeli | Ne zaman seçilir |
| --- | --- | --- |
| Offset sayfalama | Derin sayfalar yavaşlar ve ekleme sayfalar arasında satırları kaydırır | Liste küçük, sabit ya da kullanıcının sayfa numarasına ihtiyacı varsa |
| Cursor sayfalama | Sayfa atlanamaz ve cursor istemciler için opaktır | Kullanıcılar okurken listeler değişiyorsa ya da liste büyükse |
| JSON üzerinden REST | Gereğinden fazla veri gelir ve ilişkili veri için çok sayıda gidiş-dönüş olur | Kaynak yapılı verinin olduğu halka açık ya da partner API'leri |
| GraphQL | Önbellekleme zorlaşır ve sorgu maliyetinin sınırlanması gerekir | Birçok istemci tek bir endpoint'ten farklı biçimler ister |
| protobuf ile gRPC | Tarayıcı dostu değildir ve araçlar daha ağırdır | Kendi servislerin arasında tipli, düşük gecikmeli çağrılar |
| Webhook'lar | Alıcılar tekrarları ve kesintileri ele almalıdır | Diğer sistemlerin polling yapmadan olaylardan haberdar olması gerekiyorsa |

Cursor sayfalama, döndürdüğün son satırın konumunu kodlar. SQL'de sorgu bir keyset kullanır, örneğin `WHERE (created_at, id) < (?, ?) ORDER BY created_at DESC, id DESC LIMIT 50`. `id`, eşitlikleri bozar; böylece aynı zaman damgalı satırlar atlanmaz.

## Nerede bozulur

- **Retry edilen bir POST iki kayıt oluşturur.** Belirti: ağ zaman aşımından sonra mükerrer tahsilat. Neden: sunucu ilk denemeyi hatırlamıyor. Çözüm: idempotency key'i yanıtla birlikte sakla, hesap bazında kapsamla ve belirtilen bir pencereden sonra süresini doldur.
- **Offset sayfaları satırları atlar ya da tekrarlar.** Belirti: değişen bir akışta kaydıran kullanıcı aynı öğeyi iki kez görür. Neden: offset'ten önce yapılan bir ekleme sonraki her satırı kaydırır. Çözüm: kararlı bir sıralama anahtarı üzerinde cursor sayfalama.
- **Paylaşılan bir alanda kırıcı değişiklik.** Belirti: bir sürümden sonra eski mobil istemciler çöker. Neden: bir alan yeniden adlandırıldı ya da tipi değişti. Çözüm: yeni alanı ekle, eskisini bir kullanımdan kaldırma döneminde tut ve bitiş tarihini bir `Sunset` başlığıyla (RFC 8594) duyur.
- **Webhook alıcıları olayları iki kez işler.** Belirti: bir müşteriye iki kez e-posta gider. Neden: teslim en az bir kez yapılır, bu yüzden retry'lar olayları tekrarlar. Çözüm: her olaya bir id ver ve alıcı, daha önce gördüğü bir id'yi yok saysın.

## AI burada neyi yanlış yapar

- **Hata içeren bir gövdeyle 200 döndürür.** Yakalama yolu: her hata durumu için durum kodunu doğrulayan bir test yaz.
- **POST ve PUT'u birbirinin yerine kullanılabilir sanır.** RFC 9110'a göre PUT idempotenttir, POST değildir. Yakalama yolu: her işlem için metodu kontrol et.
- **Her liste için offset sayfalama kullanır.** Yakalama yolu: iki sayfa isteği arasına bir satır ekleyen bir test yaz.
- **Koddan bir OpenAPI dosyası üretip buna tasarım der.** Yakalama yolu: uygulamadan önce sözleşmeyi gözden geçir, sonra sunucuya karşı bir sözleşme testi çalıştır.
- **Header adları ya da RFC numaraları uydurur.** Yakalama yolu: yayınlamayı planladığın her ad için RFC metnini kontrol et.

## Mülakatta

Yaklaşık 75 saniyede, dört adımda cevap ver. İstemcinin ihtiyaç duyduğu kaynakları ve işlemleri adlandır. Oluşturma yolunu, idempotency key'iyle birlikte anlat. Bir hatayı, hata biçimi ve durum koduyla birlikte anlat. Uyumlulukla bitir: bir alanı nasıl ekleyeceğini ve bir alanı nasıl emekliye ayıracağını söyle.

REST, gRPC ve GraphQL arasında seçim istendiğinde önce bir kazanan adlandırma. Önce istemcileri, gecikme gereksinimini ve sözleşmeyi sürdürecek ekibi söyle, sonra seç.
