## Bir dakikada fikir

Bir test, bir değişikliğin bir davranışı koruduğuna dair bir iddiadır ve değeri tam olarak başarısız olabilme gücü kadardır. Veritabanını mock'layan, bir mock'un çağrıldığını doğrulayan ve sorgu silindikten sonra da geçen bir test hiçbir şey kanıtlamaz. İş, gerçek hatayı yakalayacak en ucuz testi seçmek ve test paketini insanların merge etmeden önce çalıştıracağı kadar hızlı tutmaktır.

AI testleri hızlı yazar ve onları geçecek şekilde yazma eğilimindedir. Test paketi böylece sağlıklı görünür; ama yalnızca mock'lanması kolay yolları kapsar. Senin review'un asıl kontrol noktasıdır.

## Nasıl çalışır

Bir backend servisi için işe yarayan bir ayrım, her testin neye dokunduğuna göre yapılır:

```text
test type      what it proves                      typical cost        runs on
unit           logic in isolation                  milliseconds        every save
integration    code against a real database        seconds             every commit
contract       consumer and provider still agree   seconds             every commit, each side
load           latency and errors under traffic    minutes to hours   before release, in staging
```

Integration testleri, test çalışması için gerçek bağımlılığı başlatır. Testcontainers, Docker içinde tek kullanımlık bir PostgreSQL ya da Kafka başlatır; böylece test gerçek SQL'i, gerçek unique index'i ve gerçek transaction'ı çalıştırır. Bu önemlidir, çünkü bir mock veritabanının ne yaptığını kanıtlayamaz. "Bir anahtar müşteri başına benzersizdir" gibi bir kural unique index'te yaşar; bu yüzden ikinci bir insert'in reddedildiğini yalnızca veritabanına karşı bir test gösterebilir.

Contract testleri bir servis ile consumer'ı arasındaki anlaşmayı kontrol eder. Consumer odaklı bir contract'ta consumer, ihtiyaç duyduğu request'leri ve alanları yazar; provider bunları kendi build'inde doğrular ve iki ekipten hiçbiri diğerinin çalışmasına ihtiyaç duymaz. Bu, sıradan bir provider testinin kaçıracağı, kaldırılmış bir alanı deploy öncesinde yakalar.

Test verisi her testin içinde olmalıdır. Testin ihtiyaç duyduğu satırları küçük bir builder ile kur ve her teste kendi tanımlayıcılarını ver; böylece hiçbir test başka bir testin önce çalışmış olmasına bağımlı olmaz. Flaky testler aynı kodda hem geçer hem kalır. Olağan nedenleri paylaşılan state, gerçek saatler, seed'siz rastgele değerler, test sırası ve ağdır. Bu hafta düzeltemediğin bir flaky testi karantinaya al, ona bir sahip ve bir tarih ver ve yeşile dönene kadar yeniden çalıştırma.

Mutation testi testlerin kendisini kontrol eder. Bir araç kodunda bir operatörü, örneğin `>` yerine `>=`, değiştirir ve suite'i çalıştırır. Hiçbir testin başarısız olmadığı bir mutant, testlerin aslında kontrol etmediği bir satırı işaret eder.

## Seçenekler ve ödünler

| Seçenek | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Unit test | Wiring, SQL ve serileştirme hatalarını kaçırır | Mantık saf ve çok sayıda durum içeriyorsa |
| Gerçek bağımlılıkla integration testi | Daha yavaş ve CI'da Docker gerektirir | Risk SQL, constraint'lerde ya da gerçek bir protokolde yaşıyorsa |
| Bağımlılığın mock'u | Gerçek sistem bozulurken geçebilir | Çağıranın davranışını test ediyorsun, bağımlılığın ne yaptığını değil |
| Contract testi | Ortak bir contract ve bir broker ya da dosya gerektirir | Birbirini çağıran servisleri iki ekip deploy ediyorsa |
| Load testi | Staging kapasitesi ve zaman harcar | Bir değişiklik yük altındaki gecikmeye dokunuyorsa ya da bir limit risk altındaysa |

## Nerede bozulur

- **Mock'lanmış bir repository geçer, production bozulur.** Unit testi repository'yi mock'lar, ama production migration'ın yeniden adlandırdığı bir kolonu kullanan bir sorgu çalıştırır. Çözüm: aynı motor ve sürümde, migration'ları uygulanmış bir integration testi.
- **Retry'lar flaky suite'i gizler.** CI her başarısız testi üç kez yeniden çalıştırır ve job yeşile döner. Aylar içinde insanlar kırmızı build'leri okumayı bırakır. Çözüm: suite için otomatik retry'ı kapat, flaky testleri sahibiyle birlikte bir listede izle ve düzelt ya da karantinaya al.
- **Paylaşılan test verisi.** A testi sabit bir e-posta adresiyle bir kullanıcı oluşturur. B testi önce çalışırsa başarısız olur, çünkü adres zaten alınmıştır. Çözüm: her test için benzersiz veri ve her testten sonra geri alınan bir transaction.
- **Contract sapması.** Provider, bir consumer'ın hâlâ okuduğu bir alanı kaldırır. Provider'ın testleri yeşil kalır, çünkü kimse onu consumer'a karşı test etmedi. Çözüm: consumer odaklı contract'lar; bir broker'a yayınlanır ve provider'ın build'inde kontrol edilir.
- **Farklı bir ortamda load testi.** Staging tek bir veritabanı node'una ve cache'e sahip değil; bu yüzden sonuç production hakkında çok az şey söyler. Çözüm: farklılıkları rapora yaz ve darboğaz olma ihtimali en yüksek bileşeni test et.

## AI burada neyi yanlış yapar

- Her işbirlikçiyi mock'lar; böylece her test kendi mock'unun çağrıldığını kontrol eder. Testin hangi gerçek hatayı yakalayacağını sor ve veriye sahip herhangi bir şeyin mock'unu kaldır.
- `assert result is not None` gibi ya da kodun döndürdüğü şeyin snapshot'ı gibi assertion'lar yazar. Her assertion'ın gereksinimden bir davranışı belirttiğini kontrol et.
- Bir race'i düzeltmek için sleep ekler. Testin beklemesi gereken olayı bul ve o olayı bekle.
- Beklenen değerleri kodu okuyarak yazar; böylece hata beklentiye dönüşür. Beklenen değeri önce gereksinimden yaz.
- Ortam değişkeni ya da saat gibi paylaşılan bir global'i değiştirir ve değişmiş bırakır. Bunları bulmak için suite'i rastgele sırada çalıştır.

## Mülakatta

Riskle başla: "Kullanıcı için ne bozulabilir ve bu ilk nerede görünür?" Sonra davranışı kanıtlayacak en küçük testi seç. Bir backend için, SQL ve constraint'lerin gerçek bir motora karşı test edildiğini, servisler arası contract'ların iki tarafta test edildiğini ve saf mantığın unit testleri olduğunu söyle. Suite'in nasıl hızlı kaldığını anlat: paralel çalıştırmalar, izole veri ve gerçek ağ olmaması. Flakiness'i hayatın bir gerçeği değil, takip ettiğin bir maliyet olarak ele al. AI sorulursa, üretilen testlerin neyi başarısız kılabileceğine göre review edildiğini ve beklenen davranışın kod üretilmeden önce gereksinimden yazıldığını söyle.
