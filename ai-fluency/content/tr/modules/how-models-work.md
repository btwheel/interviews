## Bir dakikada fikir

Bir dil modeli gerçekleri aramaz ve senin düşündüğün gibi düşünmez. Metni token'lar hâlinde okur, yalnızca bağlam penceresine sığanı görür, örüntülerini bir kesim tarihine kadarki veriden öğrenmiştir ve her bir sonraki token'ı olasılıklardan örnekleyerek yazar. En şaşırtıcı davranışların çoğu bu dört olgudan birinden gelir. Bir aracı yargılamadan önce bunları öğren.

## Nasıl çalışır

Metin önce token'lara dönüşür. Bir token bir metin parçasıdır; çoğu zaman bir kelimenin tamamı, bazen bir kelimenin parçası ya da bir noktalama işaretidir. Limitler ve fiyatlar sayfa değil, token sayar.

```text
"Summarise the contract" -> [Summar] [ise] [ the] [ contract]   (illustrative split)

one request  = system instructions + earlier messages + pasted files + your question
               all of it must fit inside the context window
one reply    = tokens written one at a time, each sampled from a probability distribution
```

Yukarıdaki bölünme örnek amaçlıdır. Gerçek bölünmeler modele ve dile göre değişir.

Her yanıt token'ı, isteğin içindeki her şeyin şekillendirdiği olasılıklardan seçilir. Örnekleme, olası seçenekler arasından seçim yapar; bu yüzden aynı prompt'un iki çalıştırması farklı yollar izleyip farklı ifadelerle bitebilir. Bazı ürünler, seçimin ne kadar değişeceğini kontrol eden bir sıcaklık ayarı sunar.

Eğitim verisi modelin neyi öğrendiğini belirler ve bir kesim tarihinde durur. Bundan sonrası, bir araç sağlamadıkça bilinmez. Model ayrıca hiç görmediği bir konuda akıcı bir cevap yazabilir. Buna uydurma (halüsinasyon) denir ve olası metin üretmenin bir sonucudur. Model yazarken bir veri tabanını kontrol etmez.

Akıl yürüten modeller, görünen cevaptan önce ara adımlara ekstra token harcar. Bu çok adımlı problemlerde yardımcı olur, ama süre ve maliyet ekler. Görseller, taramalar ve grafikler modelin işleyebileceği bir biçime çevrilir; bu yüzden küçük yazılar ve yoğun tablolar yanlış okunabilir.

## Seçenekler ve ödünler

| Seçim | Ne yapar | Ne zaman seç |
| --- | --- | --- |
| Düşük rastgelelik | Çıktıyı daha tekrarlanabilir yapar | Her çalıştırmada aynı biçime ihtiyacın varsa, mesela bir ayrıştırma adımında |
| Akıl yürüten model | Cevap vermeden önce adımlarla çalışır | Görevin birbirine bağlı birkaç adımı varsa, mesela bağlantılı varsayımlı bir dağılım |
| Standart model | Daha hızlı ve daha ucuz | Görev kısaysa ve kolay kontrol edilebiliyorsa, mesela tek bir paragrafı yeniden yazmak |
| Yeni sohbet aç | Eski materyali pencereden çıkarır | Sohbet rayından çıktıysa ya da iki konuyu karıştırıyorsa |
| Kaynağı yapıştır | Metni pencereye koyar | Cevap bilinen tek bir belgeden gelmek zorundaysa |
| Retrieval aracı | Soruya uyan pasajları getirir | Kaynak pencereden büyükse ve neyi arayacağını söyleyebiliyorsan |

## Nerede bozulur

- **Uzun sohbetler kayar.** 200 mesajlık bir oturumun başında konulan bir kural, daha yeni metne karşı ağırlık kaybedebilir. Belirti: model daha önce uyduğu bir biçim kuralını yok sayar. Çözüm: kuralı yeniden söyle ya da kısa bir özetle yeni bir sohbet başlat.
- **Uydurulmuş kaynaklar.** Bir dava ya da makale istendiğinde model var olmayan bir tane üretebilir. Belirti: doğru görünen ama bulunamayan bir atıf. Çözüm: açabileceğin bir kaynak iste, sonra aç.
- **Eski bilgi.** Kesim tarihinden sonra değiştirilmiş bir kanun, eski metinden cevaplanır. Belirti: güncel olmayan, makul görünen bir kural. Çözüm: güncel metni yapıştır ve modele yalnızca onu kullanmasını söyle.
- **Hafızadan hesap.** Uzun listelerdeki toplamlar yanlış çıkar. Belirti: toplamı tutmayan rakamlar. Çözüm: hesap yapan bir araç kullan ya da toplamı kendin kontrol et.

## AI burada neyi yanlış yapar

- Kendi akıl yürütmesini kontrol etmiş gibi açıklar. Akıcı bir açıklama kanıt değildir; her adımı kaynağa karşı kontrol et.
- Bildiğinde de bilmediğinde de aynı özgüvenle konuşur. Emin olmadığı kısımları işaretlemesini iste, sonra o kısımları önce doğrula.
- Bağlam penceresini hafıza gibi kullanır. 150 mesaj önce yapıştırılan bir şey eksik kalabilir ya da daha az ağırlık alabilir; bu yüzden kilit metni yeniden yapıştır.
- Eğitim verisinden bir sürüm numarası ya da fiyat verir. Sağlayıcının güncel sayfasını kontrol et.

## Mülakatta

Önce mekanizmayı, sonra belirtiyi anlat. Örneğin: "Model cevabını önündeki istekten tahmin eder; bu yüzden bağlamın dışında kalan her şey ona görünmez. Uzun bir görev yanlış cevap verdiğinde önce modelin neye erişimi olduğuna, sonra iddianın açabileceğim bir kaynağa dayanıp dayanmadığına bakarım."

Bunu yaklaşık 75 saniyede tut: mekanizma, bir belirti, bir çözüm ve yaptığın kontrol. Modelin metin ürettiğini söyle. Düşündüğünü ya da bildiğini söylemekten kaçın; çünkü mülakatçı, bu sözlerin arkasında hangi kanıt olduğunu soracaktır.
