## Bir dakikada fikir

Bir model yanıtını bağlamındakilerden üretir: talimatlardan, şimdiye kadarki sohbetten ve yapıştırdığın ya da bir aracın getirdiği materyalden. Bağlam mühendisliği, neyin içeri gireceğine, hangi sırayla gireceğine ve neyin dışarıda kalacağına karar vermek işidir. Bu, çoğu ifade ayarından daha önemlidir; çünkü bir model asla almadığı bir gerçeği kullanamaz ve kalabalık ya da çelişkili metni zayıf tartar.

Becerinin özü seçmektir. İyi bağlam küçük, güncel ve açıkça etiketlidir. Kötü bağlam ise elindeki her şeydir; eski taslak ve yerine geçmiş politika dahil.

## Nasıl çalışır

Her istek katmanlardan oluşur. Çoğunu sen kontrol edersin.

```text
standing instructions   project file (AGENTS.md, CLAUDE.md), system prompt
conversation so far     earlier turns, summaries of earlier work
source material         pasted documents, tables, retrieved passages
your request            the task, the output shape, the check
                        -> everything above must fit in the context window
```

Uzun oturumlar bozulur. Eski, gürültülü turlar önemli olanı boğar ve model daha önce yaptığı bir hatayı tekrarlamaya başlar. İnsanlar buna bağlam çürümesi der. Çözüm, kısa bir devirle yeniden başlamaktır: hedef, verilen kararlar, açık sorular ve güncel doğru kaynak.

Proje talimat dosyası, o klasördeki iş için sabit bağlam olarak yüklenir. Araçlar farklı dosya adları okur; hangisini okuduğunu kontrol et. Dosyayı kısa tut. Oraya derleme komutu ve ev stili gibi sabit bilgileri koy; her hafta değişen şeyleri bırak.

Retrieval bir arama adımıdır. Sistem belgeleri parçalara böler, anlama göre aranabilecek biçimde saklar, soruya en yakın pasajları bulur ve yalnızca onları bağlama koyar. Kaynak pencereden büyük olduğunda işe yarar. Ama aradığın pasajı kaçırabilir; bu yüzden döndürdüğü parçaları kontrol et.

Gizli veri, neyi yapıştırabileceğini değiştirir. Materyali barındırılan bir araca göndermeden önce kurumunun kurallarına ve aracın veri koşullarına bak.

## Seçenekler ve ödünler

| Yaklaşım | Ne sağlar | Ne zaman seç |
| --- | --- | --- |
| Tüm belgeyi yapıştır | Hiçbir şey kaçmaz | Pencereye sığarsa ve her bölüm ilgiliyse |
| Seçilen bölümleri yapıştır | Daha az gürültü, daha hızlı cevap | Soruyu yanıtlayan bölümleri adlandırabiliyorsan |
| Retrieval | Büyük koleksiyonlara ölçeklenir | Koleksiyon yapıştırmak için çok büyükse ve soru spesifikse |
| Devir özeti | Yeni oturum temiz başlar | Sohbet uzunsa ya da iş yeni bir araca geçiyorsa |
| Proje talimat dosyası | Her görev için sabit kurallar | Aynı bilgiler o klasördeki her oturum için geçerliyse |

## Nerede bozulur

- **Eski taslak.** Notlarda onaylı olanın yanında eski bir politika duruyor. Belirti: cevap güncel olmayan rakamı alıntılıyor. Çözüm: her kaynağı durumu ve tarihiyle etiketle, eski olanı adıyla dışarıda bırak.
- **Uzun oturum.** İki yüz mesajdan sonra model, başta uyduğu bir kısıtı unutur. Belirti: biçim ya da gerçekler kayar. Çözüm: bir devir notu yaz, yeni sohbet aç ve notu kaynakla birlikte yapıştır.
- **Retrieval kaçırması.** Arama, ilgili maddeyi değil genel pasajları döndürür. Belirti: ilgili maddeyi yok sayan özgüvenli bir cevap. Çözüm: döndürülen parçaları yazdır ve kilit pasajın bunlar arasında olduğunu kontrol et.
- **Sızdırılan kayıt.** Analiz için yapıştırılan bir elektronik tablo müşteri adlarını ve banka bilgilerini içeriyor. Belirti: yanlış bir cevap değil, bir veri olayı. Çözüm: yapıştırmadan önce tanımlayıcıları çıkar ve önce veri kurallarını kontrol et.

## AI burada neyi yanlış yapar

- Kendisine verilen materyali, iki kaynağın çeliştiğini fark etmeden kullanır. Cevap vermeden önce çelişkileri listelemesini iste.
- Bir talimat dosyasını öneri gibi görür ve içindeki bir kuralı yok sayar. Bir kuralı, izlediği satırı alıntılamasını isteyerek test et.
- Açık soruları dışarıda bırakan bir devir yazar; böylece sonraki oturum tartışmayı baştan başlatır. Kararların ve çözülmemiş maddelerin listesini iste.
- Yalnızca ilk sayfası yapıştırılmış bir kaynağı okuduğunu iddia eder. Kullandığı sayfaları ya da bölümleri adlandırmasını iste.

## Mülakatta

Neyi bağlama koyacağını ve neyi bırakacağını, nedenleriyle anlat. Örneğin: "Modele onaylı kararı, notun dayandığı tek elektronik tablo sekmesini ve hedef kitleyi verirdim. Önerilen eski teklifi adıyla anar ve dışarıda bırakırdım. Uzun bir projede tüm geçmiş yerine kısa bir devir notu tutardım ve onaylı araçlarımızın dışına bir şey çıkmadan önce kişisel veriyi ayıklardım."

Cevabı 60 ile 90 saniye arasında tut. Kontrolle bitir: modelin doğru kaynağı kullandığını nasıl doğrulayacağını söyle.
