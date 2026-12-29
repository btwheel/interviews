## Bir dakikada fikir

Bir kullanıcı checkout'un yavaş olduğunu söylediğinde elinde bir soru vardır ve henüz bir cevap yoktur. Gözlemlenebilirlik, sistemin yaydığı veriden yeni sorulara, yeni kod göndermeden cevap verebilme yeteneğidir. Üç sinyal tipine dayanır. Metrikler zaman içinde toplanan sayılardır: saklaması ucuz, sorgulaması hızlı, "bir şey yanlış mı" sorusu için iyi. Trace'ler tek bir isteği servisler arasında izler: "bu istek nerede bekledi" sorusu için iyi. Loglar ayrıntılı ayrık olaylardır: "bu durumda tam olarak ne oldu" sorusu için iyi. Her biri farklı bir soruyu cevaplar ve paylaşılan bir trace ID onları birbirine bağlar.

Alarmlar öteki yarıdır. Nöbetçiyi uyandıran bir alarm, bir kullanıcının şu an zarar gördüğü anlamına gelmelidir. CPU'nun yüzde 80'de olmasına kurulan bir alarm, zararsız olabilecek bir durum için birini uyandırır. Hata bütçesinin hızla tükenmesine kurulan bir alarm ise kullanıcının hissettiği şeye işaret eder.

## Nasıl çalışır

Bir istek API'ye girer. Servis, süresinin bir histogramını ve hataların bir sayacını kaydeder ve veritabanına giden çıkış çağrısı için bir span açar. Span trace ID'yi taşır ve aynı ID, o isteğin her log satırına yazılır. Metrik p99'un yükseldiğini gösterir, trace tek bir veritabanı çağrısında 800 ms beklemeyi gösterir ve log tam o isteğin lock timeout'unu gösterir.

Label seçimi, metrik deposunun maliyetini belirler. Label değerlerinin her benzersiz kombinasyonu ayrı bir time series'tir. Bir kullanıcı ID'si taşıyan bir label, kullanıcı başına bir series yaratır ve depolama ile sorgu maliyeti onunla birlikte büyür. Label'ları rota şablonu, metot ve durum sınıfı gibi sınırlı kümelerde tut:

```text
http_server_request_duration_seconds_bucket{route="/orders/{id}", method="GET", status_class="5xx", le="0.5"}
  bounded:    route template, method, status class          OK
  unbounded:  user_id, order_id, raw URL, email address     cardinality explosion
```

İki yöntem dashboard'ları şekillendirir. RED (rate, errors, duration) istek odaklı servislere uyar. USE (utilisation, saturation, errors) CPU, disk ve connection pool gibi kaynaklara uyar. Doygunluk, insanların unuttuğu sinyaldir. Büyüyen bir kuyruk, bir kaynak yüzde 100'e ulaşmadan önce sizi uyarır.

OpenTelemetry üç sinyalin hepsi için tek bir API seti ve tek bir protokol, OTLP, sunar; böylece enstrümantasyonu yeniden yazmadan backend değiştirebilirsin. Neyin ölçmeye değer olduğunu ise belirlemez.

## Seçenekler ve ödünler

| Seçenek | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Metrikler | Düşük ayrıntı; label'lar sınırlı kalmalı | Trend, dashboard ve alarmlara ihtiyacın varsa |
| Trace'ler | Yoğun hacimde örnekleme; tail sampling için bellekli bir collector gerekir | Bir istek birkaç servisi geçiyorsa |
| Trace ID'li loglar | Yüksek hacim ve depolama maliyeti | Tek bir isteğin arkasındaki tam olayı istiyorsan |
| Semptom alarmları (SLO burn) | Keskin bir neden için kaynak alarmından yavaş olabilir | Kullanıcılar hatayı hissediyor ve nöbetçiyi yalnızca bunun için uyandırıyorsan |
| Neden alarmları (CPU, disk) | Sık gürültü ve yanlış alarmlar | Neden, servisi durduran sert bir limit olduğunda, örneğin dolu bir disk |

## Nerede bozulur

- **Bir label metrik deposunu patlatır.** Bir ekip customer_id'yi bir request histogram'ına ekliyor. Series sayısı binlerden milyonlara çıkıyor, sorgular zaman aşımına uğruyor ve fatura yükseliyor. Çözüm: label'ı kaldır ve ID'yi bir span attribute'una ya da bir log satırına koy.
- **Head sampling ihtiyacın olan trace'i düşürür.** Yüzde 1'lik bir head sample, istek bitmeden verilen kararla yüz hatadan yaklaşık birini tutar. Çözüm: bir collector'da tail sampling ile her hata trace'ini tut ya da kurala göre örnekle.
- **Alarmlar sessize alınır.** Her gece zararsız bir toplu işte bir CPU alarmı tetikleniyor. İnsanlar kanalı sessize alıyor ve gerçek alarm onunla birlikte kayboluyor. Çözüm: kullanıcı etkisine alarm kur ve geçen ay kimsenin harekete geçmediği her alarmı sil.
- **Commander'ı olmayan bir incident.** Beş mühendis beş ayrı thread'de hata ayıklıyor ve durum sayfası bir saat boyunca bir şey söylemiyor. Çözüm: başta bir incident commander, bir iletişim lideri ve bir scribe ata ve tek bir zaman çizelgesi tut.
- **Bir kişinin adını yazan bir postmortem.** Rapor, bir mühendisin kontrol etmeden deploy ettiğini söylüyor ve bir sonraki incident ekipten gizleniyor. Çözüm: hatanın kullanıcılara ulaşmasına izin veren koşulları ve bunu yakalayacak aksiyonları anlat. Suçlamasız bir postmortem gerçekleri tutar ve suçlamayı çıkarır.

## AI burada neyi yanlış yapar

- İsteğin her alanı için bir metrik önerir. Her label'ın alabileceği değer kümesini sor ve kümesi sınırsız olan her label'ı reddet.
- Kullanıcı e-postalarını ve token'ları loglar, çünkü örnek girdi bunları içeriyordu. Her log ifadesini asla loglanmaması gereken alanların listesine karşı kontrol et.
- CPU ve bellek alarmlarını nöbetçiyi uyandıran ilk alarm yapar. Her alarmın hangi kullanıcıya görünen semptomu koruduğunu sor.
- OpenTelemetry'yi bir depolama ürünü gibi ele alır. Tasarımında collector ile depolama seçiminin ayrı kararlar olduğunu kontrol et.
- Eksiksiz görünen ama hiç kontrol etmediği bir kök nedeni adlandıran bir postmortem yazar. Her iddiayı zaman çizelgesi ve log satırlarıyla karşılaştır.

## Mülakatta

Soruyla başla: "Kullanıcılar ne görüyor ve hangi sinyal bunu ilk gösterir?" Üç sinyali ve her birinin neye cevap verdiğini adlandır. Sonra nöbetçiyi neyin uyandıracağını anlat: SLO'dan bir semptom alarmı, RED ve doygunluğa göre bir dashboard ve yavaş hop'u bulmak için bir trace. Canlı bir incident için rolleri, ilk beş dakikayı ve hafifletmenin kök nedenden önce geldiği kuralını adlandır. Postmortem ile bitir: bir zaman çizelgesi, katkıda bulunan koşullar ve sahibi ve tarihi olan aksiyonlar.
