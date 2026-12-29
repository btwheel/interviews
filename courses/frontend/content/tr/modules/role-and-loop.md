## Bir dakikada fikir

Frontend iş ilanı, şirketin senden kanıtlamanı istediği iddiaların listesidir. 2026-12-28 tarihinde toplanan, 29 şirketten 68 frontend iş ilanından oluşan bir örneklemde sahiplenme ilanların %87'sinde, React %78'inde ve TypeScript %66'sında geçiyor. Performans %63'te, ekipler arası iş %54'te, sistem tasarımı ya da mimari %51'de geçiyor. Bunlar en çok ağırlık taşıyan satırlar. Diğerleri bunlarla kıyaslanarak tartılır.

Senin işin her satırı kanıtla destekleyebileceğin bir iddiaya çevirmek. Destekleyemediğin satır bir boşluktur. Boşluk faydalı bilgidir, çünkü mülakattan önce neyi öğrenmen ya da inşa etmen gerektiğini gösterir.

## Nasıl çalışır

İlanı satır satır oku. Her gereksinimi bir iddia olarak yaz, sonra ona bir kanıt bul: bir proje, değiştirdiğin bir sayı ya da savunabileceğin bir karar. Çıktı kısa bir tablo olur. Nerede güçlü, nerede zayıf ve nerede henüz hiçbir şeyin olmadığını gösterir.

```text
requirement line -> claim to prove -> evidence (project, metric, decision) -> strong, weak or gap
```

Piyasa rakamlarını hazırlığının sırasını belirlemek için kullan, işe alım kuralı olarak değil. LLM ürün özellikleri ilanların %50'sinde, test %47'sinde geçiyor. Erişilebilirlik %37'de, tasarım sistemleri %32'de, günlük işte AI araçları %31'de geçiyor. Yalnızca ilanların %31'inde geçen bir satır bile belirli bir işi belirleyebilir, bu yüzden örnekle yetinmeden başvurduğun ilanı oku.

Bir proje hikâyesinin üç parçası var: problem, verdiğin karar, bir sayıyla birlikte sonuç ve bunu nasıl ölçtüğün. Bunları bu sırayla yaz, sonra üçünden birine hizmet etmeyen her cümleyi çıkar.

## Seçenekler ve ödünler

| Yaklaşım | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Tek bir ilanın her satırını kanıta eşle | Kendi işini dürüstçe yeniden okumak, bu rahatsız edici | Belirli bir rol için hazırlanıyorsan |
| Birçok ilana tek bir genel CV gönder | Genel bir hikâye ve düşük eşleşme oranı | Projelerin temel satırları zaten kapsıyorsa |
| Eksik bir zorunlu şart için küçük bir proje yap | Mülakattan önce zaman | Temel bir satırın hiç kanıtı yoksa |
| Recruiter'a AI kurallarını sor | Yazılı tek bir soru | Aşama AI araçlarına izin verebilir ya da yasaklayabilir |

## Nerede bozulur

- **Sayısı olmayan bir hikâye.** Mülakatçı "performansı iyileştirdik" duyar ve neyin değiştiğini sorar. Metriği, nasıl ölçtüğünü ve ne zaman ölçtüğünü ekle.
- **Savunamadığın bir anahtar kelime.** İlan istediği için TypeScript yazıyorsun, sonra daralma (narrowing) ile ilgili ilk soruda takılıyorsun. Yalnızca baskı altında açıklayabildiğin araçları listele.
- **Bir ekip sonucunun sahipliği.** Mülakatçı neye karar verdiğini sorar ve cevap veremezsin. Kendi kararını söyle, geri kalanı yapan insanları da adlandır.
- **AI'ın izinli olduğunu varsaymak.** Onu yasaklayan bir aşamada canlı bir soruyu bir asistana yapıştırıyorsun. Aşamadan önce yazılı sor ve cevabı sakla.

## AI burada neyi yanlış yapar

- Hikâyeyi daha güçlü göstermek için bir metrik uydurur. Her sayıyı kendi notlarına ya da depo geçmişine karşı kontrol et.
- Listelenen tüm satırları eşit sayar. Ona zorunluları isteğe bağlılardan ayırmasını söyle, sonra ayrımını çoğu ilanda geçen satırlarla karşılaştır.
- Bir analiz yerine motive edici bir paragraf yazar. Her gereksinim için bir satırı, kanıt için bir sütunu olan bir tablo iste.
- Bir şirketin AI politikasını ezbere söyler. Politikalar değişir. Şirketin kendi sayfasını oku ya da recruiter'a sor.

## Mülakatta

Mülakatçının adını verdiği satırla başla. Sonra iddiayı, kanıtı, kararını ve sonucunu yaklaşık 90 saniye içinde söyle. Orada dur ve takip sorusunu sormasına izin ver, çünkü hikâye takip sorusunda sınanır.

Mülakatta AI konusu geçerse önce sor: "Bu aşama AI araçlarına izin veriyor mu, veriyorsa hangileri?" Sonra onları ne için kullanacağını, neyi kendin kontrol edeceğini ve neyi devretmeyeceğini söyle. Güçlü bir kapanış cümlesi şöyle olabilir: "Taslaklar için asistanı kullanacağım, ama sonuca ben hesap verdiğim için her satırı okuyup çalıştırmadan ona güvenmeyeceğim."
