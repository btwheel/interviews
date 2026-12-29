## Bir dakikada fikir

Bir backend döngüsü artık yalnızca bir bulmacayı çözebilip çözemediğini değil, bir servise sahip olup olamayacağını da test ediyor. 28 Aralık 2026'da derlenen, 55 şirketten 268 backend iş ilanı örneğinde “sahiplik” ilanların %86'sında, “güvenilirlik” %80'inde geçiyor. “Ölçeklenebilirlik” %75 ile sıradaki. Diller daha geride: Python %47, Go %41, Java %21.

Bunu, ekiplerin neyi önemsediğinin bir sıralaması olarak oku. Diller listesiyle açılan bir cevap, ilanların çoğunun sorduğundan daha dar bir soruyu yanıtlar.

## Nasıl çalışır

Yaygın bir döngünün dört parçası vardır: recruiter ile ön görüşme, bir ya da iki teknik aşama (çoğu zaman kodlama, bazen hata ayıklama), bir sistem tasarımı aşaması ve geçmiş işlerle ilgili davranışsal bir aşama. Şirketler isim ve sıra konusunda farklılık gösterir, o yüzden bunu bir harita olarak ele al, bir kural olarak değil.

İlandaki her tekrar eden satır bir aşamaya işaret eder. Hazırlık yapmadan önce satırları eşleştir:

```text
Post line                    Evidence to bring                    Round that tests it
"own services end to end"    an incident you led, or a launch     behavioural, system design
"design for scale"           a design you defended, with numbers  system design
"reliability and SLOs"       an alert you changed, and why        system design, deep dive
"Python or Go services"      code you wrote and can explain       coding
```

Güçlü bir hikâyenin dört parçası vardır: bağlamı tek cümlede, verdiğin kararı, öncesi ve sonrası sayıyı ve bir sonraki adımda yapacağın değişikliği. Kendi sayılarını kullan. Bu şekil, yalnızca sırayı göstermek için uydurma değerler kullanıyor:

```text
Context: checkout API paged the on-call engineer about 40 times a month.
Decision: capped retries at two, added jitter, and set a timeout budget per call.
Result: pages fell to 6 a month the next quarter.
Next: an SLO on checkout errors, so the next change is measured.
```

## Seçenekler ve ödünler

| Seçim | Bedeli | Ne zaman seçilir |
| --- | --- | --- |
| Olay hikâyesiyle aç | Gerçekten yönettiğin ya da şekillendirdiğin bir incident'a ihtiyacın var | İlan nöbeti, incident'ları ya da güvenilirliği vurguluyorsa |
| Tasarım hikâyesiyle aç | Takip soruları altında ödünlerini savunmak zorundasın | İlan sistem tasarımını ya da mimariyi vurguluyorsa |
| Tek bir dile hazırlan | Erişimini daraltır, ve mülakatçılar çoğu zaman kavramları test eder | İlanın ilk paragrafı o dili adlandırıyorsa |
| Kavramlara hazırlan | Onları ekibin kullandığı yığına çevirmen gerekir | İlan birkaç dil sayıyorsa ya da hiç dil saymıyorsa |
| Önce AI kurallarını sor | Bir yazılı soru kadar tutar | Politika belirsizse ya da aşamada araç serbest olabilirse |

## Nerede bozulur

- **Hikâyede sayı yok.** Belirti: mülakatçı “ne kadar?” diye sorar, sen sıfatlarla cevap verirsin. Neden: işi hatırlıyorsun, sonucunu değil. Çözüm: her proje için sonucu olan bir satır tut ve sonucu bildiğinde yaz.
- **Anahtar kelimeyle eleme.** Belirti: Kubernetes isteyen bir ilanı (%43) atlarsın, çünkü bilmiyorsun. Neden: her satırı katı bir şart gibi okuyorsun. Çözüm: kanıtla gösterebildiğin tekrar eden satırları say ve bu sayı yüksekse başvur.
- **AI'ın izinli olduğunu varsaymak.** Belirti: araçların yasakladığı bir aşamada bir asistan kullanırsın, bu da döngünün geri kalanına olan güveni zedeler. Neden: politikalar şirkete ve aşamaya göre değişir. Çözüm: aşamadan önce recruiter'a yazılı sor ve cevabı sakla.
- **Ezberlenmiş metin.** Belirti: kelimesi kelimesine bir cevap, ilk takip sorusunda dağılır. Neden: zaman çizelgesini ezberledin. Çözüm: bunun yerine kararı ve onun ödününü pratik et.

## AI burada neyi yanlış yapar

- **Geçmişin için sayı uydurur.** Yakalama yolu: her sayıyı kendi kayıtlarınla karşılaştır. Kaynağını bulamazsan sayıyı sil.
- **Hiç yaşamadığın cilalı bir olay hikâyesi yazar.** Yakalama yolu: takip sorularını kendin cevapla. Savunamadığın her iddiayı sil.
- **İş ilanını eksiksiz bir liste sanar.** Her satıra eşit ağırlık verir. Yakalama yolu: tekrar eden satırları kendin say.
- **Her şirketin mülakatta AI'a izin verdiğini söyler.** Yakalama yolu: şirketin kendi açıklamasını oku ya da sor.
- **Bir eğitimi “uzman” statüsüne çevirir.** Yakalama yolu: gece 3'te bir pod sürekli yeniden başlıyorsa ne yapacağını sor. Cevap, eğitimin adımlarını değil senin deneyimini kullanmalı.

## Mülakatta

“Sahip olduğun bir sistemi anlat” sorusunda 60 ila 90 saniye konuş. Bir cümlelik bağlam ver. Kararını ve neden o kararın senin olduğunu söyle. Öncesi ve sonrası sayıyı ver. Sonunda bir sonraki değişikliği ve farklı ne yapacağını anlat.

Aşama AI'a değindiğinde önce sor: “Bu aşamada AI araç kullanımına izin var mı, varsa hangi türleri?” Net bir cevap, kuralları okuduğunu gösterir. Soru da oturumu başlamadan önce planladığını gösterir.
