## Bir dakikada fikir

Tek bir makinede, başarısız bir çağrı genellikle neyin olduğunu söyler. Bir ağ üzerinden bunu yapmaz. Zaman aşımına uğrayan bir istek başarısız olmuş, başarılı olmuş ya da hâlâ çalışıyor olabilir. Bir mesaj geç, iki kez ya da hiç gelmeyebilir. Dağıtık sistem tasarımı bu belirsizlikten başlar ve sistemin her parçasının cevabı henüz bilemediğinde ne yapacağını sorar.

İşin çoğu, gerçeğin nerede yaşadığını, kaç kopya bulunduğunu ve kopyalar birbirinden ayrılırken bir okuyucunun neyi görmesine izin verildiğini seçmektir. Zekice algoritmalar ikinci sırada gelir. Önce arızayı, sonra mekanizmayı adlandıran bir aday genellikle doğru yolda olur.

## Nasıl çalışır

Üç fikir işin büyük kısmını taşır.

**Kısmi hata.** Bir timeout bir arıza raporu değildir. Çağıran ya bir idempotency key ile retry yapmalı ya da işlemi tekrarlamadan önce durumunu sorgulamalıdır. Bunlardan biri olmadan bir retry bir etkiyi iki katına çıkarabilir.

**Tutarlılık modelleri.** Linearizability, her işlemin başlangıç ile bitiş arasında tek bir anda etki ettiği görünmesi ve sonraki okumaların bunu görmesi demektir. Eventual consistency yalnızca yazmalar durduğunda kopyaların yakınsayacağını vaat eder. Bunların arasında read-your-writes ve monotonic reads yer alır; kullanıcıların gerçekten ihtiyaç duyduğu çoğu şey bunlardır. Lider'in gerisinde kalan bir takipçi, asenkron replikasyonun sıradan bir parçasıdır; bu yüzden bir değişikliği kaydedip sayfayı yenileyen bir kullanıcı, okumalar kısa bir pencere için lider'e yönlendirilmedikçe eski değeri görebilir.

**Konsensüs.** Raft ve Paxos gibi protokoller, bir çoğunluğun sıralı tek bir log üzerinde anlaşmasını sağlar; bir küme lider seçmesi ve değişiklikleri commit etmesi bu yolla olur. Üç düğüm bir arızayı, beş düğüm iki arızayı tolere eder; çünkü bir çoğunluk erişilebilir kalmalıdır.

Fencing, bir kilidi güvenli kılan mekanizmadır. Bir kilit servisi, her kilit verildiğinde artan bir token ile bir lease verir:

```text
A acquires lock, token 33
A pauses (long garbage collection, or a slow network)
the lease expires; B acquires lock, token 34, and writes
A resumes and writes with token 33
the storage rejects 33, because it has already accepted 34
```

Süresi olan düz bir kilit, A'nın geç yazmasını durduramaz. Storage token'ı kontrol etmelidir.

## Seçenekler ve ödünler

| Seçim | Bedeli | Ne zaman seçilir |
| --- | --- | --- |
| Senkron replikasyonlu tek lider | Yazmalar bir replikayı bekler; bir kesinti yazmaları durdurur | Doğruluk, yazma gecikmesinden daha önemliyse |
| Asenkron lider-takipçi | Replikalar bayat okuma sunabilir; failover yakın zamandaki yazmaları kaybedebilir | Okumalar trafiğin çoğunu oluşturuyor ve küçük bir kayıp penceresi kabul edilebilirse |
| Metadata için konsensüs grubu | Çoğunluk yazmaları düğümler arasında bir round trip'e mal olur | Üzerinde anlaşılmış tek bir lider ya da yapılandırmaya ihtiyacın varsa |
| Birleştirme kurallı eventual replikasyon | Çakışmalar baştan tasarlanmalı; last-writer-wins yazmaları düşürebilir | Her replika yazma kabul etmeli ve birleştirmeler iyi tanımlıysa |
| Yerel transaction'ların sagası | Global rollback yok; telafiler başarısız olabilir | Bir iş süreci, tek bir transaction paylaşamayan servisleri kapsıyorsa |
| İki fazlı commit | Koordinatör arızası katılımcıları bloke edebilir | Az katılımcı, güvenilir bir ortam ve kısa bir prepare penceresi varsa |

CAP genellikle "üçten ikisini seç" diye alıntılanır. Doğru ifade daha dardır: bir ağ bölünmesi sırasında sistem, olası bayat veriyle cevap vermek ile bazı istekleri reddetmek arasında seçim yapmalıdır. Bölünme dışında aynı sistem ikisini de sunabilir. Sistemin CAP konumunu adlandırmadan önce önemli olan işlemleri adlandır.

## Nerede bozulur

- **Split brain.** Belirti: bir bölünmeden sonra iki düğüm aynı veri için yazma kabul eder ve veri ayrışır. Neden: çoğunluk kuralı olmadan lider seçimi. Çözüm: liderleri konsensüs üzerinden seç ve eski liderin yazmalarını fencing ile durdur.
- **Duraklatılmış bir kilit sahibi.** Belirti: iki worker aynı job'ı işler. Neden: lease bir duraklama sırasında biter ve eski sahip hâlâ yazar. Çözüm: storage'ın kontrol ettiği fencing token'ları.
- **Modulo ile yeniden sharding.** Belirti: tek bir düğüm eklemek anahtarların çoğunu taşır ve ağı doldurur. Neden: shard `hash(key) mod N`. Çözüm: consistent hashing ya da aynı anda yalnızca bir tanesi taşınan sabit bir slot kümesi.
- **Saga telafisi başarısız olur.** Belirti: bir sipariş bir serviste iptal edilir ama iade hiç gerçekleşmez. Neden: telafi adımı başarısız oldu ve kimse yeniden denemedi. Çözüm: telafileri idempotent yap, yeniden dene ve kalıcı hataları bir kişinin inceleyeceği bir kuyruğa yönlendir.
- **Duvar saatlerine göre sıralama.** Belirti: daha yeni bir yazma, daha eski bir yazmaya yenilir. Neden: yeni yazma, saati geri kalan bir makineden geldi. Çözüm: her makinenin zaman damgası yerine tek bir otorite tarafından atanmış bir versiyon ya da sıra numarası.

## AI burada neyi yanlış yapar

- **Redis kilidini doğru bir dağıtık kilit sanır.** Sahip lease'i geçecek kadar duraklarsa storage'ın ne yaptığını sorarak yakala. Fencing token yoksa cevap, eski yazmayı kabul ettiğidir.
- **Birkaç makineden gelen yerel zamana göre olayları sıralar.** Bir saatini birkaç saniye kaydıran ve sonucu kontrol eden bir testle yakala.
- **CAP'i kalıcı bir ikili seçim olarak sunar.** Bölünme sırasında hangi işlemin etkilendiğini ve kullanıcının ne gördüğünü sorarak yakala.
- **Varsayılan olarak mikroservisler arasında iki fazlı commit önerir.** Koordinatör prepare ve commit fazları arasında çökerse ne olduğunu kontrol ederek yakala.
- **Replikasyon gecikmesi ya da gecikme rakamlarını bir kaynak olmadan verir.** Kendi sisteminde gecikmeyi ölçerek ya da sistemin dokümantasyonuna atıf yaparak yakala.

## Mülakatta

Yaklaşık 75 saniyede cevap ver. Tasarladığın arızayla başla: bir timeout, bir bölünme ya da duraklatılmış bir worker. Gerçeğin kaynağının nerede yaşadığını ve kaç kopya bulunduğunu söyle. İşlemin ihtiyaç duyduğu tutarlılık seviyesini seç ve hangi okumaların bayat olabileceğini belirt. Arıza yolu ve nasıl test edeceğinle bitir; örneğin bir yük testinde lider'i öldürmek gibi.

Daha derine inmen istenirse, fencing'i, quorum örtüşmesini ya da saga telafisini cevaba getir ve her birinin hangi varsayımla geçerli olduğunu belirt.
