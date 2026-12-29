## Bir dakikada fikir

Akıcı bir cevap, doğru olup olmadığını söylemez. Yanlış bir tarih, doğru bir tarihle tamamen aynı gelir. Bu yüzden kontrol bir hisse değil, bir plana dayanır: hangi iddianın yanlış olursa en çok maliyet getireceğine karar ver, onları kaynağın kendisine karşı kontrol et, geri kalanı örnekle ve yaptığını yaz. Mülakatçı AI'a güvenmediğini görmek istemez. Dikkatini nereye harcayacağını bildiğini ve neyi kontrol ettiğini kanıtlayabildiğini görmek ister.

## Nasıl çalışır

Çıktıdaki her iddiadan başla ve ne tür bir iddia olduğunu sor. Her türün kendi kontrolü vardır.

```text
claim in the output
   |
   +-- a number, date or deadline   -> compare with the exact line in the source
   +-- a quote or a citation        -> open the source and find the words
   +-- a conclusion                 -> trace the steps back to evidence you hold
   +-- code                         -> run it, then test one edge case
   |
   v
confirmed | not in source | wrong      (never "probably")
```

Kontrol, iddiayı üreten modele bağlı olmamalıdır. Aynı model tekrar sorulursa aynı girdilerden başlar ve çoğu zaman aynı hatayı tekrarlar. Bağımsız bir kontrol farklı bir kaynak, farklı bir yöntem ya da çıktıyı görmemiş bir kişi kullanır. Kullandığın her kaynağın sürümünü ve tarihini kaydet; çünkü eski bir taslaktan alınmış bir madde kusursuz kontrol edilebilir ve yine de yanlış madde olabilir.

## Seçenekler ve ödünler

| Kontrol | Nasıl çalışır | Ne zaman seç |
| --- | --- | --- |
| Kaynağı yeniden oku | Tam sayfayı ya da maddeyi aç ve kelimeleri karşılaştır | Çıktı alıntılanacak, üzerine işlem yapılacak ya da ödenecekse |
| Yeniden hesapla | Hesabı bir elektronik tabloda ya da başka bir araçta tekrarla | Bir sayı bir karara yol açıyorsa ya da bir yönetim kurulu dosyasına giriyorsa |
| Bağımsız inceleme | Bir meslektaş, özeti görmeden iddia listesini kontrol eder | Tek bir hatadan çok sistematik bir hata şüphesi varsa |
| Örnekleme | Rastgele bir seçim ve yüksek riskli her satır | Çıktı uzunsa ve her satır benzer bir risk taşıyorsa |
| Hafif kontrol | Birkaç maddeyi tara, gerisini mantıklı mı diye oku | Çıktı, henüz kimsenin güvenmeyeceği bir taslaksa |

Örnekleme, bir kaçırılan hatanın atlatılabilir olduğu durumda uzun bir tablo için doğru araçtır. Bir sözleşmedeki son tarih gibi durumlarda, bu tür her satırı kontrol et.

## Nerede bozulur

- **Kontrol yanlış şeyi doğrular.** Belirti: özet maddeyle eşleşiyor, ama madde eski bir taslaktan gelmiş. Neden: sürüm hiç kaydedilmedi. Çözüm: kontrol edilen her iddianın yanına belge adını, sürümü ve tarihi yaz.
- **Otomasyon yanlılığı.** Belirti: bir denetçi üç satır okuduktan sonra kırk satırı onaylıyor. Neden: düzgün bir tablo güven davet eder. Çözüm: rastgele bir örneği ve yüksek riskli her satırı kontrol et ve gerçekte neyi okuduğunu kaydet.
- **Bir atıf gerçek görünür ama sayfa onu söylemez.** Neden: model makul bir referans üretti. Çözüm: her bağlantıyı aç ve iddiayı kabul etmeden önce alıntılanan kelimeleri ara.
- **İki kontrol aynı kör noktayı paylaşır.** Neden: aynı model, aynı bağlamdan kendi çıktısını inceledi. Çözüm: farklı bir kaynak, farklı bir yöntem ya da bir kişi kullan.

## AI burada neyi yanlış yapar

- Kira sözleşmesi aylar diyorsa bildirim süresini gün olarak verir ya da iş günü ifadesini düşürür. Alıntılanan maddeyi her rakamın yanına koyarak yakala.
- Farklı eklerden iki maddeyi birleştirir. Ek tarihlerini listeleyip ihtiyacın olan tarihte hangi ifadenin geçerli olduğunu sor.
- Dosyayı hiç açmadığı hâlde bir şeyi doğruladığını söyler. Hangi satırları okuduğunu sor ve bu satırların senin kopyanda var olup olmadığını kontrol et.
- Metnin söylemediği bir niyet hakkında bir sonuç belirtir. Bunu destekleyen cümleyi ve metnin açık bıraktıklarını sormasını iste.

## Mülakatta

Yaklaşık 60 ile 90 saniye kullan. Önce riski adlandır: "Fesih maddesi en önemlisi, çünkü kaçırılan bir tarih müşteriye para kaybettirir." Sonra kontrolü adlandır: "İmzalı sözleşmeyi açar, maddeyi alıntılar ve özetin ifadesine güvenmek yerine ek tarihini kontrol ederdim." Dürüstlükle bitir: "Geri kalanda örnekleme yapar, neyi kontrol ettiğimi ve etmediğimi kaydederdim. Bir şeyi doğrulayamazsam, tahmin etmek yerine bunu yazardım."
