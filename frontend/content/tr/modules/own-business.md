## Bir dakikada fikir

Bir frontend geliştirici, küçük bir işletmenin tek başına yapamayacağı bir işi satabilir: telefonda çalışan bir randevu sayfası, hızlı yüklenen bir dükkân önü ya da tek bir sektör için küçük bir araç. Alıcı senin genel becerin için ödemez. Kontrol edebileceği tek bir sonuç için öder; örneğin müşterilerin telefon etmeden randevu aldığı bir sayfa. Senin işin tekrarlanan tek bir adımı olan bir alıcı bulmak, teklifi tek başına teslim edebileceğin kadar küçük tutmak ve işletmenin ihtiyacı olan hesapları sahibinde bırakmak. Ödeme kısmını önce öğrenmek istersen [formlar ve ödeme dersiyle](#/m/forms-and-checkout) başla.

## Nasıl çalışır

Bu işi bu sırayla yap ve bir sonraki adıma geçmeden önce her adımı kontrol et:

```text
1. Listen     the owner's weekly manual step, and what it costs them
2. Offer      one fixed scope, one fixed price, a written list of exclusions
3. Build      measure the current page, then change one thing at a time
4. Prove      the same measures after the work, shown beside the baseline
5. Hand over  the owner holds the accounts, you hand over a runbook and leave
```

Bu düzene üç tür iş uyar. Bir [yerel web sitesi](/business/local-websites/) tek bir firma için randevu alabilir; örneğin bir diş hekimi ya da bir tesisatçı. Bir [tasarım stüdyosu](/business/design-studio/) kimliği ve materyalleri hazırlar. [Tek bir sektör için küçük yazılım](/business/niche-software/) tekrarlanan tek bir sorunu küçük bir araçla çözer. Her biri büyük bir fikirden değil, tek bir alıcıdan ve tek bir adımdan başlar.

Güven ilk sırada gelir. Yerel bir alıcı randevu almadan önce adresi, çalışma saatlerini, adlandırılmış iletişim kişisini ve kaydı kontrol eder. Bunları sayfaya koy ve her birinin doğru olduğundan emin ol. Akıllıca bir düzen bunların yerini tutmaz.

## Seçimler ve ödünler

| Seçenek | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Sabit kapsamlı proje | Zamanla daha az gelir ve ek iş için sert bir durdurma noktası | Sahibin adını koyabildiği tek bir adımı varsa |
| Bitiş tarihi olan bakım dönemi | Sona kadar yanıt verme görevi ve yazılı bir çıkış | Site zaten var ve sahibin belirli bir süre yardıma ihtiyacı varsa |
| Süresiz retainer | Sınırsız kapsam ve ücretsiz zamanına sınır yok | Neredeyse hiçbir zaman; ilk müşteri olarak asla |
| Müşterinin sitesini kendi barındırmanda tutmak | Erişimin onların riski olur | Yalnızca başlamadan önce yazılmış bir devir planıyla |
| Sahibin tuttuğu hesaplar, sana adlandırılmış bir rol | İlk gün daha fazla kurulum | Neredeyse her zaman; çünkü sen uzaktayken işletme kontrolü elinde tutar |

## Nerede bozulur

- **Site senin adına.** Geliştirici alan adını ve barındırmayı kaydettirir; sahip gerektiğinde DNS'i değiştiremez. Neden: sahiplik kuralı yok. Düzeltme: sahip registrant olur ve kayıt sağlayıcının izin verdiği yerde yalnızca adlandırılmış bir rol tutarsın. ICANN, registrant'ın kaydın ve kullanımının tek sorumluluğunu üstlendiğini söyler.
- **Kaydı yanlış kişi doğrular.** Google, sahipliği doğrulamayı tamamlayan kişiye verir ve kodu paylaşmamayı söyler. Düzeltme: sahip kodu alır ve girer, sen sonra yönetici olarak eklenirsin.
- **İlk işte kapsam genişlemesi.** Sahip yeni bir sayfa, her ay bir fiyat listesi güncellemesi ve bir logo değişikliği ister. Neden: yazılı bir dışarıda kalan liste yok. Düzeltme: işi ve dışarıda kalanları listeleyen tek sayfalık bir teklif ve her ek istek için yazılı bir teklif.
- **Ölçülmemiş bir hız iddiası.** Dükkânın hızlandığını söylersin ama değişiklikten önce sayfayı kimse ölçmedi. web.dev'in iyi sınırları LCP için 2,5 saniye, INP için 200 milisaniye ve CLS için 0,1; ziyaretlerin en az %75'inde. Düzeltme: önce başlangıç ölçümünü al, sonra işten sonra aynı ölçümleri göster.
- **Tek yönetici sensin.** Bir hafta hastalanırsın ve sahip girişi sıfırlayamaz. Neden: erişimi tek bir kişi tutuyor. Düzeltme: sahip hesapları tutar ve işletim kılavuzu her birini listeler.

## AI burada neyi yanlış yapar

- Sahip olmayan özellikleri, hazırmış gibi sunarak bir teklif yazar. Her özelliği senin inşa ettiğin sayfayla karşılaştır.
- İşletmenin fiyatlarını, çalışma saatlerini ya da yorumlarını uydurur. Yalnızca sahibin verdiği gerçekleri ver ve fiyatları yer tutucu olarak işaretle.
- Daha fazla randevu ya da daha hızlı sayfa gibi bir sonucu, arkasında hiçbir ölçüm yokken yazar. Kimse ölçmediyse kaldır.
- Yasal ya da vergi kuralını emin bir tonla verir. Kuralı ülken için resmî bir sayfada kontrol et ya da lisanslı bir danışmana sor.
- Metne "garantili" ya da "en iyi" yazar. Taslakta bu kelimeleri ara ve kanıtlayamadığın her iddiayı kaldır.

## Mülakatta

Mülakatçılar genellikle yan projelerdeki sahipliğini sorar ve bir iş sözleşmesi bunu sınırlayabilir. Yan işi anlatmadan önce sözleşmeni oku ve işverenin verilerini, müşterilerini ya da iç sistemlerini adlandırma. Sonra cevabını üç parçada ver. Neyi kimin için yaptığını söyle: "Tek bir yerel sahip için bir randevu sayfası yaptım." Neyin kimde olduğunu söyle: "Alan adını ve kaydı sahip tutuyor; ben adlandırılmış bir rol ve bir işletim kılavuzu tutuyorum." Sonra öğrendiğin ödünü adlandır: "Dar bir teklif daha az satar, ama bitirip devredebilirim." Bir sonraki adımda yapmayacağın şeyle kapat; örneğin tek başına süresiz bir retainer almak. Bu cevap yargı gücünü gösterir ve bir fikir listesinden daha inandırıcıdır.
