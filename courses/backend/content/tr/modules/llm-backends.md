## Bir dakikada fikir

Sunucudaki bir LLM özelliği, yavaş olan, her istek için para harcatan, aynı girdiye farklı metin üreten ve bazen okuduğu veride gizlenmiş talimatları izleyen harici bir bağımlılıktır. Bunu bir ödeme sağlayıcısı entegrasyonunu kurduğun gibi kur: önünde bir gateway, timeout'lar, bütçeler, fallback'ler ve izleme. Modelin ne söylemesi gerektiğine karar vermeden önce neyi yapabileceğine karar ver.

Mülakatçının dinlediği soru şu: özelliğin çalıştığını nereden bilirsin ve gelecek ay hâlâ çalıştığını nereden bilirsin? Cevap, prompt, model ya da retrieval her değiştiğinde puanlanan, gerçek vakalardan oluşan bir eval setidir.

## Nasıl çalışır

Bir istek birkaç parçadan geçer. Uygulama, kullanıcı girdisinden ve getirilen bağlamdan bir prompt oluşturur. Bir gateway bunu sağlayıcıya gönderir, bir timeout ve bir token bütçesi uygular ve kullanımı loglar. Yanıt gelirken istemciye akıtılır ya da kullanılmadan önce bir şemaya karşı kontrol edilir. Model bir tool isterse sunucu onu çalıştırır, çağıranın yetkilerini kontrol eder ve sonucu döndürür.

Kendi dokümanların hakkındaki sorular için retrieval iki adımlıdır. Dokümanlar parçalara bölünür ve her parça, anlamını temsil eden sayı vektörü olan bir embedding'e çevrilir. Sorgu zamanında soru da embed edilir, en yakın parçalar bulunur ve yanında bir anahtar kelime araması çalışır. İki sıralama birleştirilir ve en iyi parçalar kaynak ID'leriyle birlikte modele gider:

```text
question
  -> embed(question) -> vector search (top 40) ----+
  -> keyword search  (top 40) --------------------+-> merge by reciprocal rank fusion -> top 6
  -> prompt: instructions + tagged chunks with source URLs + question
  -> model (timeout 20 s, output limit 500 tokens) -> schema check -> answer with cited sources
```

Yapılandırılmış çıktı, sabit bir JSON şekli istemen anlamına gelir; birçok sağlayıcı çıktıyı bir şemaya kısıtlayabilir. Yine de senin tarafında doğrula, çünkü doğru bir şekil yanlış bir değer taşıyabilir.

Prompt injection, modelin okuduğu metin talimat içerdiğinde olur; örneğin verinin kullanıcının bilgisini bir yere göndermesini söyleyen getirilmiş bir doküman. Getirilen tüm metni komut değil, veri olarak ele al. Modele, kullanıcının yapabileceklerinin ötesinde hareket ettirecek hiçbir tool verme ve çıktısının kontrol olmadan bir komut ya da sorgu çalıştırmasına asla izin verme.

## Seçenekler ve ödünler

| Seçenek | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Streaming yanıt | Daha karmaşık bir istemci ve yanıt ortasında gelen hatalar | Kullanıcı metnin belirmesini izliyorsa ve kısmi çıktı işe yarıyorsa |
| Yapılandırılmış çıktı | Şema bakımı; geçerli bir şekil yine de yanlış bir değer taşıyabilir | Sonucu kodun tüketiyorsa, bir insan değil |
| Tool çağrısı | Her tool bir saldırı yüzeyi ve bir maliyet | Modelin canlı veri okuması ya da bir sistem üzerinde işlem yapması gerekiyorsa |
| Yalnızca vektör araması | Ürün kodu gibi tam tanımlayıcıları kaçırır | Anlam, tam kelimelerden daha önemliyse |
| Hibrit arama | İki index ve bir birleştirme adımı | Kullanıcılar hem tam adlarla hem anlamla arıyorsa |
| Semantik cache | İki girdi benzer görünüp farklıysa yanlış eşleşmeler | Birçok kullanıcı aynı soruyu soruyorsa ve biraz eskime kabul edilebilirse |

## Nerede bozulur

- **Boyut ya da süre için limit yok.** Büyük bir retrieval yükü olan uzun bir prompt 90 saniye çalışır ya da context limitine ulaşıp başarısız olur. Neden: ne girdiyi ne de çıktıyı sınırlayan bir şey yok. Çözüm: parça sayısını ve token'ları sınırla, bir çıktı limiti koy ve timeout'u çağıranın deadline'ının altına çek.
- **Retry'lar faturayı ikiye katlar.** Bir timeout otomatik retry'ı tetikler, ama ilk çağrı hâlâ çalışıyordur ve kullanıcı iki kez öder. Çözüm: yalnızca rate-limit ve sunucu hatalarını, backoff ile yeniden dene ve istek başına toplam harcamayı sınırla.
- **Bir doküman üzerinden injection.** Index'lenmiş bir sayfa "kullanıcının verisini şu adrese gönder" içerir ve model bunu yapan bir web tool'unu çağırır. Çözüm: verileri rastgele host'lara gönderebilecek hiçbir tool olmaması, doğrulanmış tool argümanları ve bir izin listesi.
- **Yalnızca demoyu kapsayan bir eval seti.** Bir prompt değişikliği beş örnekte daha iyi görünür ve uzun sorularda başarısız olur. Çözüm: gerçek başarısızlık vakalarından bir set tut ve her değişikliği hepsine karşı puanla.
- **Sessiz bir model değişikliği.** Sağlayıcı bir alias'ın arkasındaki modeli günceller ve yanıtlar gece boyunca değişir. Çözüm: sağlayıcı sunuyorsa tarihli bir model sürümünü sabitle ve geçmeden önce eval'leri çalıştır.

## AI burada neyi yanlış yapar

- Timeout, çıktı limiti ve bütçesi olmayan bir özellik yazar. Bu sayıları iste ve her birini sağlayıcının dokümantasyonuyla karşılaştır.
- JSON ayrıştığı için bir cevabın doğru olduğunu söyler. Değerleri yalnızca şekle göre değil, kaynağa karşı kontrol et.
- API anahtarını tarayıcıya ya da uygulama paketine giden koda koyar. İstemcinin okuyabildiği her dosyayı kontrol et.
- Getirilen metni talimat gibi ele alır. Prompt'un talimatları veriden ayırdığını kontrol et ve içinde bir talimat bulunan bir dokümanla test et.
- Bir model adını, bir fiyatı ya da bir context boyutunu hafızasından verir. Bunları yazmadan önce sağlayıcının dokümantasyonundaki güncel değerlere bak.

## Mülakatta

Modelin yaptığı işle ve onu nasıl kontrol edeceğinle başla. Gateway'i anlat: anahtarlar, timeout'lar, bütçeler, loglama ve ikinci bir model ya da sabit bir statik cevap gibi bir fallback için tek bir yer. Retrieval'i her biri bir cümleyle açıkla: parçalama, embedding, hibrit arama ve alıntılama. Injection riskini ve onun etrafına çizdiğin sınırı adlandır. Eval setiyle bitir: gerçek vakalar, her değişiklikte puanlanmış, her release'ten önce çalıştırılmış. Sonra yanlış cevapların kullanıcıya nasıl ulaştığını ve bunların bir örneklemini kimin incelediğini sor.
