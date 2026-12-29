## Bir dakikada fikir

Bir deployment, karıştırılması kolay iki kararı bir araya getirir: yeni kodu makinelere koymak ve kullanıcıları ona yönlendirmek. İyi delivery bu ikisini ayrı tutar. Image bir kez build edilir, bir kez test edilir ve her ortamda değiştirilmeden ilerletilir. Trafik adım adım taşınır ve geri dönüş yolu hızlıdır. Yapılandırma ortamdan gelir; altyapı yazılıdır, gözden geçirilir ve her seferinde aynı şekilde uygulanır.

Maliyet de tasarımın parçasıdır. Kaynak request'leri ve limit'leri, bir node'a kaç konteynerin sığacağını belirler. Sınırı olmayan bir servis, bir node'un tamamını komşularından alabilir.

## Nasıl çalışır

Bir konteyner image'ı, paketlenmiş bir dosya sistemi ile bir başlatma komutudur. Kubernetes bunu bir Pod içinde çalıştırır ve konteynerle ne yapacağını üç probe söyler:

```yaml
containers:
  - name: api
    image: registry.example.com/orders@sha256:4f3c9a...   # pinned by digest
    resources:
      requests: { cpu: "250m", memory: "256Mi" }
      limits:   { memory: "512Mi" }
    startupProbe:
      httpGet: { path: /healthz, port: 8080 }
      failureThreshold: 30
      periodSeconds: 2
    readinessProbe:
      httpGet: { path: /ready, port: 8080 }
      periodSeconds: 5
    livenessProbe:
      httpGet: { path: /healthz, port: 8080 }
      periodSeconds: 10
```

Liveness başarısız olursa konteyner yeniden başlatılır. Readiness başarısız olursa Pod, yeniden başlatılmadan Service'in endpoint'lerinden çıkarılır. Startup probe, uygulama başlayana kadar diğer ikisini geri tutar. Scheduler kapasiteyi limit'lere göre değil, request'lere göre ayırır. Bellek limitini aşmak konteyneri öldürür (OOMKilled). CPU limitini aşmak ise konteyneri throttle eder; bu genelde bir çökme değil, gecikme olarak görünür.

Delivery bir pipeline'dır. Image'ı build eder, testleri çalıştırır, tarar ve aynı digest'i önce staging'e, sonra production'a deploy eder. Rolling update Pod'ları gruplar halinde değiştirir. Blue-green iki tam kopya çalıştırır ve router'ı değiştirir. Canary, trafiğin küçük bir payını (örneğin yüzde 5) yeni sürüme gönderir ve daha ileri gitmeden önce hata oranını ve gecikmeyi eskisiyle karşılaştırır. Feature flag deploy ile release'i ayırır: kod canlıdır ama flag bir grup için açılana kadar kapalıdır.

Yapılandırma twelve-factor kuralını izler: uygulama ayarlarını başlangıçta ortamdan okur ve gizli bilgiler image'ın dışında kalır.

## Seçenekler ve ödünler

| Seçenek | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Rolling update | Eski ve yeni sürüm yan yana çalışır | Değişiklik geriye uyumluysa ve ekstra kapasite istemiyorsan |
| Blue-green | Geçiş sırasında iki katı kapasite | İki sürüm trafiği güvenle paylaşamıyorsa |
| Canary | Bir trafik bölücü ve metrik karşılaştırması gerekir | Tam yayından önce gerçek kullanıcılardan kanıt istiyorsan |
| Feature flag | Flag borcu ve test edilmesi gereken ekstra kod yolları | Bir değişiklik yeniden deploy etmeden kapatılabilmeli |
| Altyapı kodu olarak (Terraform, Helm, Kustomize) | Korunması gereken state ve kontrol edilmesi gereken drift | Birden fazla ortamın birbirine uyması gerekiyorsa |

## Nerede bozulur

- **Veritabanını kontrol eden bir liveness probe.** Veritabanı yavaşlar, her Pod liveness'ı geçemez ve platform hepsini aynı anda yeniden başlatır. Neden: yeniden başlatma yavaş bir bağımlılığı düzeltemez. Çözüm: liveness yalnızca process'i kontrol eder, readiness bağımlılıkları kontrol eder.
- **Zirede OOMKilled.** Bir cache trafikle birlikte büyür, bellek limitine ulaşılır ve konteynerler yük altında yeniden başlar. Neden: limit boşta ölçülen bir değerden belirlenmiş. Çözüm: yük testinde tepe belleği ölç, limiti bunun üstüne koy ve cache boyutunu sınırla.
- **Geri alınamayan bir rollback.** Bir migration kolonu siler ve eski image artık var olmayan kolonu okur. Çözüm: expand ve contract migration'ları; böylece önceki sürüm yeni şemada da çalışır.
- **Aylarca açık kalan bir flag.** Kapalı yol çürümüş ve flag kapatılınca checkout bozuluyor. Çözüm: her flag'e bir son kullanma tarihi ve bir kaldırma görevi.
- **Production'da latest tag'i.** İki node aynı tag altında farklı image çalıştırır ve kullanıcılara hangisinin hizmet verdiğini kimse bilmez. Çözüm: digest ile deploy et ve bunu release'e kaydet.

## AI burada neyi yanlış yapar

- Request'siz bir manifest yazar; böylece scheduler node'ları körlemesine doldurur. Yük testinden sayılar iste ve yalnızca dosya tam görünsün diye seçilmiş her değeri reddet.
- Veritabanını çağıran bir liveness probe ekler. Her probe için, bir yeniden başlatmanın neyi düzelteceğini sor.
- Image tag'i olarak `latest` kullanır. Diff'teki image referansını kontrol et ve bir digest ya da değişmez bir tag iste.
- Bir Helm chart'ının values.yaml dosyasına bir parola koyar. Commit'ten önce diff'te gizli bilgi olup olmadığını tara.
- Bir canary'yi yüzde ile anlatır ama başarı kriteri yoktur. Metriği, eşiği ve zaman penceresini iste.

## Mülakatta

Önce build, deploy ve release'i ayırarak başla ve değişikliğin hangisine dokunduğunu söyle. Pipeline'ı anlat: tek bir artefact, testler, tarama ve digest ile terfi. Yayın yöntemini riske uydur: küçük değişiklikler için rolling, yalnızca gerçek trafiğin kanıt olduğu yerde canary, iki sürüm birlikte çalışamıyorsa blue-green. Flag'i, sahibini ve kaldırılma tarihini adlandır. Rollback yoluyla bitir ve veri değişikliğinin buna izin verip vermediğini kontrol et. Probe'lar ve limit'ler takip sorularında sık çıkar; bu yüzden hangisinin bir konteyneri yeniden başlattığını, hangisinin onu trafikten çıkardığını bil.
