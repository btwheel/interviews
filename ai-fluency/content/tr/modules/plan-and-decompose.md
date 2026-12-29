## Bir dakikada fikir

Muğlak bir istek, kendinden emin ama genel bir sonuç üretir. Çözüm daha uzun bir prompt değildir. Bu bir spec'tir: sonuç, hedef kitle, sınırlar ve işin bittiğini söyleyen test. Spec hazır olduğunda işi kontrol edilebilecek kadar küçük adımlara bölersin ve bir sonrakinin başlamasına izin vermeden her birini kontrol edersin.

Bu, bir yöneticinin proje brief'ine uyguladığı disiplinin aynısıdır. Bir işe alım planı, bir kampanya, bir sözleşme incelemesi ya da bir dashboard için de işe yarar; yalnızca yazılım için değil.

## Nasıl çalışır

Modelin soru sormasıyla başla. Bir istekte cevabı değiştirecek boşluklar varsa, soruları listelemesini ve beklemesini söyle. Yanlış bir planı önlemek için birkaç dakika harcıyorsun.

Sonra spec'i dört blokta yaz. Kapsam neyin içinde olduğunu söyler. Kapsam dışı neyin olmadığını söyler, çünkü sapmaların çoğu kimsenin dışlamadığı şeylerden gelir. Kabul ölçütleri evet ya da hayır testleridir. Varsayımlar ise sağlamadığın, işaretlenmiş gerçeklerdir.

```text
SPEC
  outcome:      an approved first-year plan the director can take to finance
  scope:        roles, timing, data sources for three named questions
  out of scope: salaries, office space, hires outside the current region
  criteria:     total cost under the ceiling; each question has a named data source;
                every role has a start month
  assumptions:  marked ASSUMPTION, each with the person who can confirm it

PLAN
  step 1  ...  check: <a test you can run in under 15 minutes>
  step 2  ...  check: ...
```

Her adım incelenebilecek tek bir şey üretir. "Analiz" üreten bir adım fazla büyüktür. "Sorumlusu olan veri kaynaklarının listesi" üreten bir adım ise kontrol edilebilecek kadar küçüktür.

Spec odaklı çalışma, spec'i tek bir sohbette değil bir dosyada tutar. Sonraki oturumlar aynı tanımdan başlar ve spec'teki bir değişiklik sessiz bir sapma değil, görünür bir karar olur.

Riske ve sonucu yargılama yeteneğine göre devret. Modele biçimlendirmeyi, ilk taslakları ve kontrol edebildiğin materyal içinde aramayı ver. İnsanlar, para ve taahhütler gibi sonuçları olan kararları kendinde tut.

## Seçenekler ve ödünler

| Yaklaşım | Ne kazanırsın | Ne zaman seç |
| --- | --- | --- |
| Önce soru sor | Daha az yanlış varsayım | İstek belirsizse ve cevap boşluklara bağlıysa |
| Spec dosyası yaz | Oturumlar arasında yaşayan ortak bir tanım | İş birkaç oturuma ya da birkaç kişiye yayılıyorsa |
| Kontrollü küçük adımlar | Hatalar erken ve ucuza yakalanır | Çıktı uzun, maliyetli ya da geri almak zorsa |
| Tek seferde büyük üretim | Önemsiz bir görevde hız | Çıktı kısaysa ve bir bakışta yargılayabiliyorsan |
| Elle yap | Tam kontrol ve inceleme maliyeti yok | Karar hassassa ya da muhakemen işin kendisiyse |

## Nerede bozulur

- **Kapsam büyümesi.** Spec kapsam dışını söylemez ve plan kimsenin istemediği bir bordro bölümü ekler. Belirti: belge brief'in iki katı büyüklüğünde. Çözüm: kapsamdan önce kapsam dışı listesini yaz.
- **Uydurma rakamlar.** Model bütçeyi makul görünen rakamlarla doldurur. Belirti: hiçbir girdiyle eşleşmeyen bir personel maliyeti. Çözüm: kaynaksız rakamları yasakla ve her varsayımı işaretle.
- **Başarısız olamayan kontroller.** "Plan iyi görünüyor" bir kontrol değildir. Belirti: her adım geçer ama sonuç yine yanlıştır. Çözüm: net bir başarısızlık koşulu olan kontroller yaz, mesela her kaynak için adlandırılmış bir sorumlu.
- **Uzun, incelenmemiş çalıştırmalar.** Bir agent kimse birinci adımı okumadan beşinci adımda bir saat çalışır. Belirti: erken yapılmış yanlış bir seçime dayanan bitmiş bir sonuç. Çözüm: her kontrol noktasında dur ve devam etmeden önce çıktıyı oku.

## AI burada neyi yanlış yapar

- Yeterli gerçek olmadan yazmaya başlar ve tahminlerini gereksinim gibi sunar. Önce soruları listelemesini ve varsayımları işaretlemesini iste.
- Çok adımlı bir plan üretir, ama hiç kontrol koymaz. Her adımdan sonra bir kontrol iste ve adım sayısını sınırla.
- Kabul ölçütünü bir açıklama gibi ele alır. "Plan tamamlandı" test edilebilir değildir. Her ölçütü evet ya da hayır testine çevirmesini iste.
- Çalışırken spec'i sessizce değiştirir. Spec'e yaptığı her değişikliği ve nedenini listelemesini iste.

## Mülakatta

Aracı kullanmadan önce sırayı anlat. Örneğin: "Önce neyin planı değiştireceğini sorarak başlarım. Sonra kapsamı, kapsam dışını ve kabul testlerini yazarım. İşi her biri kontrolle biten adımlara bölerim ve ikinci adımın modelin çalıştırmasına izin vermeden önce ilk adımı incelerim. İnsanlarla ve bütçeyle ilgili kararlar bende kalır."

Bunu yaklaşık 75 saniyede tut. Bir ilkeden çok, soruların planı değiştirdiği somut bir örnek ver; somut örnek bir ilkeden daha inandırıcıdır.
