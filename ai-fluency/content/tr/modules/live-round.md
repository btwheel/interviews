## Bir dakikada fikir

Canlı aşama, ne ürettiğinden çok nasıl çalıştığını ölçer. AI'a izin verildiğinde yazmayı araç yapar. Sen görevi çerçevelersin, kontrol eder ve kararları verirsin; bunları yüksek sesle gösterirsin. Aşama yaklaşık bir saat sürer, bu yüzden zaman yönetimi de sınavın bir parçasıdır. Amacın, aracı yönlendirebildiğini, yanlış olduğunda fark ettiğini ve neyi neden kabul ettiğini açıklayabildiğini göstermektir.

## Nasıl çalışır

Saati beş bloğa böl ve her bloğun sonunda saate bak:

```text
0-5    frame:   restate the task, ask which tools are allowed, ask what done looks like
5-15   read:    the code, the file or the brief, before any prompt
15-45  work:    small guided prompts, one check after each, one decision said aloud
45-55  verify:  run it or recount it, test one edge case, cut what you cannot explain
55-60  close:   what you did, what you left out, what you would do next
```

Açık anlatımlar aynı yöne işaret ediyor. Canva, adayların belirsiz gereksinimleri nasıl ayrıştırdığına, teknik kararları nasıl verdiğine ve AI üretimi koddaki sorunları nasıl bulup düzelttiğine baktığını söylüyor. Meta'nın AI destekli kodlama aşamasından aday raporları ise mevcut kodu önce okumanın yardımcı olduğunu, bütün çözümü isteyen prompt'lar yerine küçük yönlendirilmiş prompt'ların daha iyi işlediğini ve her parçayı bitirmekten çok yaklaşımın daha çok puan kazandığını anlatıyor. Bunlar raporlar; işverenlerin puanlama formları değil. Bazı işverenler gerçek zamanlı AI'ı tamamen yasaklar, bu yüzden önce sor.

İki örnek aynı biçimi gösteriyor. Bir mühendisten, yenilemeden sonra bir indirimin iki kez uygulandığı bir ödeme hatasını düzeltmesi isteniyor. Sepet kodunu okuyor, indirimin hem state'e hem URL'ye yazıldığını buluyor ve şöyle yazıyor: "cart.ts içinde indirim iki yerde uygulanıyor. İki satırı da göster ve hangisinin yenilemede çalıştığını söyle. Henüz hiçbir şeyi değiştirme." Cevaptan sonra tek bir düzeltme yapıyor, testi çalıştırıyor ve ikinci yazmanın neden kaldırıldığını sesli söylüyor. Mühendis olmayan biri ise bir ürün lansmanı brief'i ile bir bütçe tablosu alıyor. Önce ikisini de okuyor, sonra modelden kontrol edilebilir tek bir adım istiyor: kanal bazında toplam harcama. Bunu bir pivot tabloyla yeniden sayıyor, farklı bir para biriminde olan bir satır buluyor ve plan kurmadan önce bunu söylüyor. Sosyal medya planını bir taslağa indiriyor ve nedenini belirtiyor.

## Seçenekler ve ödünler

| Yaklaşım | Mülakatçının gördüğü | Ne zaman seç |
| --- | --- | --- |
| Tüm çözümü isteyen prompt | Hızlı bir sonuç, az görünür muhakeme | Neredeyse hiç; mülakatçı bundan bir şey öğrenmez |
| Küçük yönlendirilmiş prompt'lar | Adımlar, kontroller ve kararlar | Aşamanın büyük kısmı için varsayılan |
| Elle yapmak | Senin hızın ve doğruluğun | Bir adımı tarif etmekten kendin yapmak daha hızlıysa |
| Dur ve konuş | Bir ödünle ilgili muhakemen | Cevap, mülakatçının duymak isteyebileceği bir seçime bağlıysa |

## Nerede bozulur

- **Uzun bir cevabı kabul edersin ama bir satırını açıklayamazsın.** Belirti: neden diye sorulunca sessizlik. Neden: okumadan kabul ettin. Çözüm: satır satır oku, modelden bir parçayı açıklamasını iste ve açıklayamadığın şeyi kes.
- **Beş parçanın sonuncusunda zaman biter.** Neden: zaman planı yok. Çözüm: her ara hedefte saate bak ve orta noktada kapsamı sesli olarak kes.
- **Model var olmayan bir fonksiyon uydurur.** Belirti: ilk çalıştırmada bir hata. Neden: prompt'ta gerçek kod yoktu. Çözüm: gerçek alıntıyı yapıştır, yeniden sor ve sonucu çalıştır.
- **Cevap belli olduktan sonra da prompt yazmaya devam edersin.** Neden: araç bir alışkanlık hâline geldi. Çözüm: bariz kararı elle ver ve bunu söyle.

## AI burada neyi yanlış yapar

- Derlenen ama mevcut isimleri ve stili yok sayan kod yazar. Önce en yakın mevcut örneği istemesini iste.
- Kendi çıktısını özgüvenle savunur. Hangi durumu test etmediğini sormasını iste.
- Yalnızca kısmen okuduğu bir dosyayı özetler. Kullandığı satırları ya da satırları listelemesini iste.
- Sorduğundan daha kolay bir soruyu yanıtlar. Soruyu kendi cümlelerinle yeniden söyle ve cevabın buna uyup uymadığını kontrol et.

## Mülakatta

"AI'ı aşamada nasıl kullandın?" sorusuna yaklaşık 60 ile 90 saniye ayır. Kurallarla başla: "Hangi araçlara izin verildiğini sordum, sonra prompt yazmadan önce materyali okudum." Sonra yöntemi anlat: "Küçük adımlarla çalıştım, her sonucu çalıştırarak ya da yeniden sayarak kontrol ettim ve kabul ettiğim her değişikliği sesli söyledim." Dürüst bir kapanışla bitir: "Bir parçayı bitirmedim; bu yüzden onu sesli olarak kestim ve sırada ne yapacağımı listeledim." Mülakatçı gerçek zamanlı AI'ı yasaklarsa kuralı izle ve onsuz çalışacağını söyle.
