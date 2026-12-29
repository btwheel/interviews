## Bir dakikada fikir

Güvenilirlik, ölçebileceğin bir sözdür. Bir servis seviyesi göstergesi (SLI) ölçümdür; örneğin 300 ms'den kısa sürede başarılı olan isteklerin oranı. Bir servis seviyesi hedefi (SLO) bu ölçüm için bir pencere boyunca hedeftir; örneğin 30 günde yüzde 99,9. Hedef ile mükemmel arasındaki fark hata bütçesidir. Bütçe kaldıkça ekip riskli değişiklikleri yayımlayabilir. Bütçe tükendiğinde özellik işi bekler ve istikrar önce gelir.

Çoğu kesinti tek bir bozuk makine değildir. Yavaş bir bağımlılık thread'leri tutar, kuyruklar dolar, çağıranlar retry yapar ve retry'lar yükü çarpar. Güvenilirlik işinin büyük kısmı, bu zinciri yayılmadan önce kırmaktır.

## Nasıl çalışır

Bir SLO'nun aritmetiğini kafadan yapmak değer. 30 günde yüzde 99,9, yaklaşık 43 dakikalık tam kesinti bırakır. Yüzde 99,99 ise yaklaşık 4,3 dakika bırakır. Her ek dokuz, bir öncekinden çok daha pahalıdır.

Retry'lar en yaygın yükseltici etkendir. Her biri üç deneme yapan üç katman varsa, en derin servis bir kullanıcı isteği için 27 çağrı alabilir. Retry'ı yalnızca bir katmanda yap ve her retry'a tam jitter'lı bir backoff ver:

```text
client --deadline 2 s--> API --deadline 1.5 s--> orders --deadline 1 s--> payments
                          |                         |
                  one retry layer only     breaker open: fail fast
retry sleep = random(0, min(cap, base * 2^attempt))      (full jitter)
```

Deadline, istek zincirde aşağı indikçe küçülür. Her çağrı, kullanıcının hâlâ beklemeye razı olduğu süreyi alır; böylece bir ödeme çağrısı kullanıcı vazgeçtikten sonra asla çalışmaz.

Bir circuit breaker üç duruma sahiptir. Closed çağrıları geçirir. Open, bir bekleme süresi boyunca onları hemen reddeder. Half-open birkaç deneme çağrısına izin verir ve kararını onların sonucundan verir. Bulkhead, her bağımlılığa kendi bağlantı havuzunu verir; böylece tek bir yavaş bağımlılık her thread'i alamaz. Load shedding fazla istekleri 503 ya da 429 ile erken reddeder, çünkü çağıranın zaten bıraktığı kuyruktaki iş saf bir israftır. Graceful degradation, tüm sayfa için 500 yerine azaltılmış ama faydalı bir yanıt döndürür; örneğin öneriler olmadan sayfayı.

## Seçenekler ve ödünler

| Mekanizma | Bedeli | Ne zaman seçilir |
| --- | --- | --- |
| Backoff ve jitter ile retry | Daha yavaş arıza; sınırsızsa ekstra yük | Hata geçici ve işlemi tekrarlamak güvenliyse |
| Circuit breaker | Open durumda hızlı hatalar; yanlış bir tetiklenme iyi trafiği bloke eder | Bir bağımlılık patlamalar hâlinde arızalanıyor ve beklemek durumu kötüleştiriyorsa |
| Bulkhead (ayrı havuz) | Daha az paylaşım ve her havuzda boşta kalan kapasite | Bir çağıran, paylaşılan bir kaynak yüzünden diğerlerini aç bırakabiliyorsa |
| Load shedding | Bazı kullanıcılar bilerek hata alır | Talep kapasiteyi aşabiliyor ve kuyruk yalnızca gecikme ekliyorsa |
| Graceful degradation | Azaltılmış bir özellik seti tasarlanmalı ve test edilmeli | Kritik olmayan bir parça, çekirdek görevi engellemeden arızalanabiliyorsa |
| Sıcak standby failover | Boşta kapasitenin maliyeti ve replikasyon gecikmesi | Kurtarma süresi hedefi, yeniden kurmaktan kısaysa |

## Nerede bozulur

- **Bir blip'ten sonra retry fırtınası.** Bir ödeme sağlayıcısı on saniye yeniden başlıyor. Her client aynı anda retry yapıyor ve yeni instance'lar yeniden çöküyor. Neden: jitter'sız ve bütçesiz retry'lar. Çözüm: jitter'lı üstel backoff, bir retry bütçesi (örneğin retry'lar en fazla yüzde 10 ekstra yük ekleyebilir) ve bir breaker.
- **Çağırandan uzun yaşayan timeout'lar.** Client 2 saniyede vazgeçiyor, ama sunucu 30 saniye daha çalışıp siparişi yine yazıyor. Neden: isteğin yanında bir deadline taşınmıyor. Çözüm: deadline'ı isteğle birlikte geçir ve her pahalı adımdan önce kontrol et.
- **Fazla tetiklenen bir breaker.** Tek bir breaker tüm client'ı sarıyor, bu yüzden yavaş bir rapor endpoint'i checkout için de devreyi açıyor. Çözüm: bağımsız arızalanan her işlem için bir breaker.
- **Failover hiç test edilmemiş.** Standby veritabanı 40 dakika geride, ama kimse fark etmedi çünkü replikasyon gecikmesi için alarm yoktu. Neden: kurtarma hiç çalıştırılmadı. Çözüm: planlı game day'ler ve gecikme için bir alarm.
- **Kapasite ortalamalardan planlanmış.** CPU ortalama yüzde 40'ta, sonra bir e-posta kampanyası on dakika boyunca istekleri ikiye katlıyor. Çözüm: pik için pay bırakarak planla ve load shedder'ı o pikte test et.

## AI burada neyi yanlış yapar

- Her çağrıya bir timeout ve üç retry ekler, kodu dayanıklı sayar. Tüm zincir boyunca hangi timeout'un deadline olduğunu ve son retry'dan sonra ne olduğunu sor.
- Her hatayı, 400 ve 422 dahil, retry eder. Durum kodlarını kontrol et: yalnızca timeout, 429 ve 503 gibi geçici hatalar retry'a değer ve yalnızca tekrarı güvenli olan işlemler için.
- Kullanıcıya dönük bir tanımı olmayan bir SLO hedefi uydurur. Her SLI'nin, isteğin kullanıcı tarafından ölçüldüğünü kontrol et.
- Uzak servise hiç ulaşmayan bir çağrıyı circuit breaker'a sarar. Bir trace ya da testle breaker'ın senin sandığın çağrıyı sarıp sarmadığını kontrol et.
- RPO ya da RTO olmadan bir felaketten kurtarma planı yazar. İkisini de belirtmesini iste, sonra onları umduğun değil ölçtüğün geri yükleme süresiyle karşılaştır.

## Mülakatta

"Bu çalıştığında kullanıcı ne görüyor ve SLO nedir?" diye başla. Sonra bir isteği bağımlılıkları boyunca izle ve her bekleme yerini adlandır. Her bekleme için karşılık gelen mekanizmayı öner: bir deadline, sınırlı bir retry, bir breaker, bir shed eşiği. Bir arıza sırasında bilerek neden vazgeçtiğini söyle. Veri için RPO ve RTO'yu belirt. Staging'de arızayı enjekte ederek bir game day çalıştırmak ve tasarımın kağıt üzerinde değil gerçekte çalıştığını test etmekle bitir.
