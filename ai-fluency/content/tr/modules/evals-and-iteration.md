## Bir dakikada fikir

Eval; sabit bir vaka seti, her vakanın geçme kuralı ve bir prompt'un her sürümü için aynı çalıştırmadır. Onsuz bir prompt değişikliği bir görüştür: daha iyi okunuyor, o hâlde daha iyi olmalı. Eval ile değişiklik ölçülmüş bir sonuca dönüşür ve neyi düzelttiğinin yanında neyi bozduğunu da görürsün. Mülakatçı, ayar yapmadan önce testi kurduğunu ve başarı puanına değil başarısızlıklara baktığını duymak ister.

## Nasıl çalışır

Her eval aynı döngüyü çalıştırır: sabit vakalar girer, her sürüm çıktı üretir, bir puanlayıcı onları puanlar ve rapor toplamları ile tek tek değişen vakaları gösterir.

```text
test set (inputs + expected result or rubric)
   |
   v
run the baseline and the candidate on the same cases
   |
   v
grader: exact match | rule check | rubric score | model judge
   |
   v
pass rate per version, the cases that changed, cost and time per item
```

Döngüden üç tasarım kuralı çıkar. Gerçek girdiler kullan, anonimleştirilmiş olsun, çünkü uydurulan örnekler fazla temizdir. Seti bir ayarlama bölümüne ve bir ayrılmış bölüme böl; ayrılmış bölüme karar verilene kadar bakma. Çıktılar değiştiğinde her vakayı birden fazla kez çalıştır, çünkü tek bir geçiş, bazen başarısız olan bir vaka hakkında çok az şey söyler.

## Seçenekler ve ödünler

| Yöntem | Neyi ölçer | Maliyet | Ne zaman seç |
| --- | --- | --- | --- |
| Tam eşleşme | Çıktı bilinen bir etikete ya da değere eşittir | Düşük | Tek bir doğru cevap varsa, mesela bir kategori, bir kimlik ya da bir sayı |
| Kural kontrolü | Çıktının bir biçimi, uzunluğu ya da zorunlu bir öğesi var | Düşük | Gereksinim geçerli JSON ya da bir kelime sınırı gibi bir kural olarak yazılabiliyorsa |
| İnsan puanlama ölçütü | Bir kişi her ölçütü yazılı seviyelere göre puanlar | Yüksek | Kalite bir muhakeme meselesiyse ve set elle puanlanabilecek kadar küçükse |
| Değerlendirici model | Bir model çıktıyı puanlama ölçütüne göre puanlar | Orta | Elle puanlanamayacak kadar çok çıktı varsa ve değerlendiriciyi kalibre ettiysen |

Soruyu cevaplayabilecek en ucuz yöntemle başla. Değerlendirici model ölçeklendiği için cazip, ama ancak kalibrasyonu kadar iyidir.

## Nerede bozulur

- **Laboratuvarda yüksek, kullanımda düşük puan.** Neden: prompt, puanlandığı vakalarla ayarlandı. Çözüm: ayrılmış seti tut ve son karşılaştırmaya kadar açma.
- **Set eskir.** Belirti: canlı geri bildirimde yeni bir mesaj türü varken eval geçiyor. Neden: ürün değişti, set değişmedi. Çözüm: her ay tarihli bir canlı girdi örneği ekle ve her temanın kapsamını kontrol et.
- **Değerlendirici uzunluğu ödüllendirir.** Neden: değerlendirici uzun cevapları tercih eder. Çözüm: insan etiketleriyle kalibre et, her seferinde tek bir ölçütü puanla ve önce uyuşmazlık vakalarını oku.
- **Daha iyi bir prompt çok daha pahalı.** Belirti: kalite yükseliyor ama token sayısını kimse fark etmedi. Neden: maliyet ve gecikme ölçülmedi. Çözüm: her geçme oranının yanına token ve süreyi kaydet.

## AI burada neyi yanlış yapar

- Kendi hayal gücünden bir test seti yazar; düzgün görünür ama gerçek kullanıcıların gönderdiği dağınık girdileri kaçırır. Anonimleştirilmiş gerçek girdileri kullan.
- Aynı vakalarda önce-sonra karşılaştırması olmadan bir prompt'un iyileştiğini ilan eder. İki çalıştırmayı tek tabloda istemesini iste.
- Etiketleri yazmak ve çıktıyı yargılamak için aynı modeli kullanır. Bir insanın etiketlediği örneklemle uyumu kontrol et.
- Tek bir çalıştırmayı sonuç olarak bildirir. Çıktıların değiştiği yerlerde tekrarlı çalıştırma iste ve ne kadar farklılaştıklarını raporla.

## Mülakatta

Yaklaşık 60 ile 90 saniye kullan. Test etmen gereken iddiayla başla: "Yeni prompt hata bildirimlerini, diğerlerini kaybetmeden daha iyi etiketlemeli." Sonra seti anlat: "Anonimleştirilmiş gerçek mesajlardan oluştururum, bölerim ve ayrılmış kısmı sona kadar dokunmadan tutarım." Karar kuralıyla bitir: "Ayrılmış setteki geçme oranlarını karşılaştırırım, geçerliyken başarısıza dönen her vakayı okurum ve maliyeti kontrol ederim. Bir gerileme hata bildirimlerine dokunuyorsa yeni prompt yayınlanmaz."
