## Bir dakikada fikir

Bir sohbet modeli, kendisine verilen metinden cevap verir. Bir araç onun eylemde bulunmasına izin verir: bir dosyayı okuma, bir tabloyu sorgulama, bir veri tabanında arama. Bir agent bir adım daha ileri gider. Kendi sonraki adımını seçer, sonucu kullanır ve hedefe ulaşana ya da bir sınır durdurana kadar devam eder. Her basamak daha fazla yardım ve daha fazla risk demektir. Mülakatçı, işin üçünden hangisini gerektirdiğini ve her birinin hangi izinleri almasını gerektiğini bildiğini duymak ister.

## Nasıl çalışır

Bir agent bir döngü çalıştırır. Model hedefi ve bağlamı okur, bir eylem önerir, uygulama onu çalıştırır ve sonuç bağlama geri döner.

```text
goal + context --> model --> tool call (e.g. read_file "shipments_week.csv")
                    ^                              |
                    |                              v
                    +------- result added ---------+
                    (stop when the goal is met or a step limit is reached)
```

Senin için iki olgu önemli. Birincisi, modeli aracı çalıştırmaz. Yapılandırılmış bir istek yazar ve uygulama onu çalıştırıp çalıştırmayacağına karar verir. İzinler orada durur. İkincisi, her sonuç bağlamda kalır; bu yüzden uzun bir çalıştırma büyür, daha pahalı olur ve sapar.

Model Context Protocol (MCP), bir araç sunucusunun araçlarını, kaynaklarını ve prompt'larını bir istemciye nasıl sunacağını standartlaştırır. Tek bir sunucu birden çok AI uygulamasına hizmet edebilir. Bir mülakat için ağ biçimine ihtiyacın yok. Bir MCP sunucusunun kendi izinleri olan bir araç paketi olduğunu ve birini bağlamanın bir güvenlik kararı olduğunu bilmen yeterli.

## Seçenekler ve ödünler

| Seçenek | Ne yapar | Ne zaman seç |
| --- | --- | --- |
| Sohbet | Yapıştırdığın metinden cevap verir | İş, zaten elinde olan materyal üzerinde yazmak, özetlemek ya da akıl yürütmekse |
| Araçlı asistan | İstek başına adlandırılmış araçları bir kez çağırır | Güncel veriye ya da bir aramaya ihtiyacın varsa ve her adımı kendin kontrol edeceksen |
| Sabit iş akışı | Bilinen adımları sabit bir sırayla çalıştırır | Süreç biliniyorsa ve her seferinde aynı türde bir sonuç üretmesi gerekiyorsa |
| Agent | Bir döngü içinde sonraki adımını seçer | Yol bilinmiyorsa ve çok adım varsa, bir sınırın ve bir incelemenin varsa |
| Paralel agent'lar | Birkaç agent ayrı parçalar üzerinde çalışır | Parçalar aynı dosyalara ya da kayıtlara dokunmuyorsa ve sonuçları birisi birleştiriyorsa |

Çoğu ekip işi gören en az özerk seçeneğe karar verir. Geniş erişimli açık bir agent, bir demoda etkileyici görünür. Tek bir model çağrısı ve bir kontrol içeren sabit bir iş akışı ise genellikle test etmesi ve açıklaması daha kolay olandır.

## Nerede bozulur

- **Agent bir saat boyunca aynı aramayı tekrar eder.** Neden: bir durdurma kuralı yok, döngünün bir sonu yok. Çözüm: bir adım sınırı ve modelin her adımda belirtmek zorunda olduğu bir hedef kontrolü koy.
- **Kimsenin onaylamadığı bir e-posta gönderir.** Neden: gönderme aracı varsayılan olarak açıktı. Çözüm: okuma araçlarına izin ver; her yazma, gönderme ya da silme için bir kişi iste.
- **İki agent aynı dosyanın üzerine yazar.** Neden: kapsamları çakışıyor. Çözüm: her agent'a kendi klasörünü ver ve tek bir son adımda birleştir.
- **Çalıştırmanın sonlarında cevaplar kötüleşir.** Neden: bağlam eski sonuçlarla dolu. Çözüm: kontrol noktalarında özetle ve bu özetten yeni bir çalıştırma başlat.

## AI burada neyi yanlış yapar

- Hiç açmadığı bir dosyayı kontrol ettiğini söyler. Hangi araç çağrısını yaptığını adlandırmasını iste ve verdiği çıktıyı dosyayla karşılaştır.
- İki açıklama birbirine benzediği için yanlış aracı seçer. Açıklamaları, her aracın tek bir net kullanımı olacak şekilde yeniden yaz.
- Başarısız bir araç çağrısını başarı sayar ve yine de özgüvenli bir sonuç yazar. Her adımın çağrı günlüğünü oku.
- Tek bir prompt'un çözeceği bir görev için tam bir agent önerir. İşin en basit hâlinin ne olacağını sormasını iste.

## Mülakatta

Yaklaşık 60 ile 90 saniye kullan. Ayrımla başla: "Sohbet cevap verir, araç kullanan bir asistan bir aracı bir kez çağırır, bir agent ise bir hedefe varana kadar döngüye girer." Sonra işi ve riskini adlandır: "Bu, gönderme adımı olan aylık bir süreç; bu yüzden sabit bir iş akışı kullanırdım ve göndermeyi bir onayın arkasına koyardım." Denetimle bitir: "Bir adım sınırı koyar, her çağrıyı kaydeder ve sistemden hiçbir şey çıkmadan önce her taslağı okurdum."
