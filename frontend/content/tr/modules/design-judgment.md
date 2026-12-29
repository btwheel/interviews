## Bir dakikada fikir

Kod ucuz olduğunda bir ekranın pahalı kısmı, ne söylemesi gerektiğine, kullanıcının önce ne yapması gerektiğine ve veri eksik ya da yanlış olduğunda ne olacağına karar vermektir. Mühendis için tasarım yargısı, bu kararları gerekçeleriyle verebilmek, üretilmiş bir ekranı okuyup neyin yanlış olduğunu görebilmek ve bir tasarımın ürünün yapamayacağı bir şeyi istediğinde geri çevirebilmektir. Tasarımcı olman gerekmez. Gereken, kelime dağarcığı ve her durumu kontrol etme alışkanlığıdır.

## Nasıl çalışır

Bir ekranı sabit bir sırayla yargıla. Önce hiyerarşi: kullanıcının yapmaya geldiği tek şey nedir ve ana şey gibi mi görünüyor? İkincisi durumlar: boş, yükleniyor, hata, kısmi ve normal durum. Üçüncüsü metinler: etiketler sonucu adlandıran fiiller mi, hatalar kullanıcıya sonra ne yapacağını söylüyor mu? Dördüncüsü boşluk ve hizalama; benzer şeyler benzer görünmeli, bu yüzden bir ölçeği izlemeli.

```text
Screen: Invoices
1. Primary action: "New invoice" is the largest button. Correct.
2. States:
   empty    -> "No invoices yet" with "Create invoice" as the only action
   loading  -> skeleton rows with the same heights as real rows
   error    -> "Invoices did not load. Try again." with a retry button
   partial  -> totals shown; the failed section says "Payments unavailable"
3. Copy:  "Save" not "Submit"; "Delete invoice?" names the object
4. Spacing: 8 px scale; no value between 12 and 16 px
```

Bu şekilde yazılmış bir inceleme, satır başına bir sorunu etkilediği durum ya da öğeyle birlikte adlandırır. "Daha temiz yap" gibi belirsiz bir inceleme tasarımcıya hareket edecek bir şey vermez.

## Seçenekler ve ödünler

| Desen | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| İskelet yükleme | Gerçek düzene uyan kod, zamanla kayar | Düzen biliniyor ve bir ya da iki saniyede yükleniyor |
| Döner gösterge | Neyin geleceği hakkında bir fikir vermez | Alan küçük ya da bekleme kısa |
| Satır içi hata | Formda ya da listede yer kaplar | Düzeltme tek bir alana ya da tek bir satıra ait |
| Tam sayfa hata | Çalışan şeyler dahil her şeyi engeller | Tüm ekran hiçbir yararlı şey gösteremiyor |
| Onay diyaloğu | Bir adım ekler ve akışı böler | Eylem yıkıcı ve geri alınamaz |

## Nerede bozulur

- **Her durum mutlu yol için tasarlanır.** Boş liste boş beyaz bir alan gösterir, hata bir kod gösterir. Her durumu incelemede ayrı bir madde yap, sonradan düşünülmüş bir şey olmasın.
- **Birincil buton ikincil butonla yarışır.** Eşit ağırlıkta iki dolu buton kullanıcıyı okumaya zorlar. Birini dolu yap, diğerini metin ya da çerçeveli yap.
- **Metin sistemi anlatır, kullanıcıyı değil.** "Request failed with status 500" kullanıcıya hiçbir şey söylemez. Ne olduğunu ve sonra ne yapması gerektiğini söyle.
- **Boşluk bir piksel kayar.** Her bileşen tek başına doğrudur, ama sayfa düzensiz görünür. Token ölçeğini kullan ve yeni değerleri incele.
- **Tasarım, backend'in döndürmediği veriye ihtiyaç duyar.** API'de zaman damgası olmayan bir "last seen" satırı yapılamaz. Tasarım onaylanmadan önce bunu gündeme getir.

## AI burada neyi yanlış yapar

- Her karta bir sayı, bir rozet ve bir ikon koyar. Bunu, kullanıcının karar vermek için hangilerine ihtiyaç duyduğunu sorarak ve gerisini kaldırarak yakala.
- Ürünün sahip olmadığı bir metrik ya da durum etiketi uydurur. Her etiketi veri sözleşmesine karşı kontrol ederek yakala.
- "Something went wrong" gibi hatalar yazar. Mesajı okuyan kullanıcının sonra ne yapması gerektiğini sorarak yakala.
- Her şey için tek bir font ağırlığı kullanır ve hiyerarşiyi bitmiş sayar. Ekrana kısık gözle ya da daha küçük boyutta bakarak yakala.

## Mülakatta

Bir mülakatçı bir ekran gösterdiğinde kullanıcının işiyle başla: "Kişi burada ne yapmaya çalışıyor ve bunu ne sıklıkla yapıyor?" Sonra hiyerarşi, durumlar ve sözcükler üzerinden, bu sırayla ilerle. Bir tasarıma itiraz ettiğinde nedeni ve bir alternatifi ile yap: "Bu, kullanıcıdan altı sayıyı aynı anda karşılaştırmasını istiyor. Kararı yönlendiren iki sayıyı gösterip gerisine bir bağlantı koyabilir miyiz?" Kabul ettiğin ödünü adlandır, örneğin ayrıntıyı tek ekstra dokunuşun arkasına saklayan daha sade bir ekran.

İyi bir kapanış cümlesi: "Boş, hata ve kısmi durumlar tasarlanmadan bu ekranı onaylamam, çünkü kullanıcılar bu durumları en kötü günlerinde görür."
