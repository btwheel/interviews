## Bir dakikada fikir

Backend güvenliği her istekte sorulan üç soruya iner. Çağıran kim (kimlik doğrulama)? Ne yapabilir (yetkilendirme)? Ve bu belirli nesne onun mu (nesne düzeyinde yetkilendirme)? Gerçek ihlallerin çoğu üçüncü sorunun atlanmasından gelir. Giriş başarılıydı, ama `GET /invoices/1841` endpoint'i oturum açmış her kullanıcıya herhangi bir faturayı döndürüyordu.

Üç gerçeği baz al: girdi düşmandır, gizli bilgiler sızar ve bir token bazen çalınır. Sonra bu olaylardan her birinin maliyetini mümkün olduğunca düşür.

## Nasıl çalışır

Kimlik doğrulama ve yetkilendirme farklı yerlerde yapılır ve birbirine karıştırılmamalıdır. Kimlik doğrulama bir kimlik bilgisini bir kimliğe çevirir. Yetkilendirme ise her kaynaktaki her işlem için bu kimliğin o işlemi yapıp yapamayacağına karar verir. OAuth 2.0 (RFC 6749), bir istemcinin kullanıcı adına neler yapabileceğini belirten bir access token verir. Kullanıcının kim olduğunu söylemez. OpenID Connect, OAuth 2.0'ın üstüne bir ID token ekler: kullanıcının kimliğine dair imzalı bir beyan.

Sahiplik kontrolü, veriyi sahip olan serviste, sorgunun yanında yapılır:

```text
GET /invoices/1841
1. verify the token: signature, issuer, audience, expiry, algorithm
2. subject = token.sub
3. SELECT ... FROM invoices WHERE id = 1841 AND account_id = <account of subject>
4. no row -> 404, so the response does not reveal that the invoice exists
```

JWT imzalanır, şifrelenmez. Onu elinde tutan herkes claim'lerini okuyabilir; imza yalnızca kimin ürettiğini ve değiştirilmediğini kanıtlar. Yapılandırmada beklediğin algoritmayı sabitle, `none` değerini asla kabul etme ve `iss`, `aud` ve `exp` değerlerini kontrol et. İptal zayıf noktadır: geçerli bir JWT süresi dolana kadar çalışır. Ömürleri kısa tut ve hassas işlemler için bir session ya da iptal listesi kontrol et.

Gizli bilgiler bir secret manager'da durmalı ve çalışma anında verilmelidir. Repository'ye, image'a ya da loga asla girmezler; planlı olarak ve bir sızıntıdan sonra döndürülürler.

## Seçenekler ve ödünler

| Seçenek | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Sunucu tarafı session | Her istekte bir arama ve ölçeklemek için state | Anında iptal gerekiyorsa ve istemci bir tarayıcıysa |
| JWT access token | İptal, süre dolmasını bekler | Birçok servis token'ı yerel olarak doğruluyorsa ve kısa ömür kabul edilebilirse |
| PKCE'li OAuth 2.0 | İstemcide daha fazla hareketli parça | Mobil ya da tek sayfa uygulama gibi public bir istemci kullanıcıları giriş yaptırıyorsa |
| Client credentials | İstemci, korunması gereken bir secret tutar | Bir servis, kullanıcı olmadan başka bir servisi çağırıyorsa |
| Merkezi politika motoru (örneğin Open Policy Agent) | Çalıştırılıp test edilecek bir bileşen daha | Kurallar karmaşıksa ve birçok servis tarafından paylaşılıyorsa |

## Nerede bozulur

- **Nesne düzeyinde yetkilendirme hatası.** Kullanıcı `/invoices/1841` adresini `/invoices/1842` yapar ve başkasının faturasını okur. Neden: sorgu yalnızca ID'ye göre filtreler. Çözüm: aynı sorguda sahibe göre filtrele ve iki hesapla test et.
- **Bir URL özelliği üzerinden SSRF.** Bir içe aktarma özelliği kullanıcının verdiği her URL'yi çeker; istek bulut metadata adresine ulaşır ve kimlik bilgilerini döndürür. Neden: sunucu, kullanıcı adına sınırsız istekler atar. Çözüm: host izin listesi, çözülen adresin özel aralıklara karşı kontrolü ve listede olmayan hostlara yönlendirme yok.
- **Yanlış algoritmayla kabul edilen JWT.** Bir servis `alg` başlığına güvenir ve kabul etmemesi gereken bir anahtarla imzalanmış token'ı kabul eder. Neden: kütüphane algoritmayı token'dan alır. Çözüm: beklenen algoritmayı yapılandırmada sabitle.
- **Log'daki token.** Bir debug satırı Authorization başlığı dahil tüm isteği basar. Çözüm: bu başlığı loglama middleware'inde maskele ve logları token desenlerine karşı tara.
- **Parola değiştikten sonra eski token.** Çalınmış token günlerce çalışmaya devam eder. Çözüm: parola sıfırlamada değişen, hassas endpoint'lerde kontrol edilen bir session versiyonu.

## AI burada neyi yanlış yapar

- Bir nesneyi ID ile yükleyip döndüren bir endpoint yazar. Sahibi içeren sorguyu göstermesini iste ve ikinci bir hesapla test et.
- Örnek bir decoder kullandığı için JWT'yi imzasını doğrulamadan decode eder. Kodun imzayı sabitlenmiş bir algoritma ve bilinen bir anahtarla doğruladığını kontrol et.
- Access token'ı script enjeksiyon riskini tartmadan localStorage'da saklar. Saklama seçimini istemcinin tehdit modeline göre kontrol et.
- "Kolaylık olsun diye" her URL'yi çeker. Kullanıcı girdisinden oluşan her dışa giden isteği bir izin listesine karşı kontrol et.
- Kullanımdan kalkmış ya da var olmayan bir kütüphane seçeneğinin adını verir. Adı kütüphanenin kendi dokümantasyonunda kontrol et.

## Mülakatta

Varlıkları ve aktörleri adlandırarak başla: hangi veri değerli, ona kim ulaşmalı? Bir isteği üç soruyla adım adım yürüt. Giriş için akışı adlandır (uygulamalar için PKCE'li yetkilendirme kodu), token'ların nerede durduğunu ve nasıl sona erdiğini ve iptal edildiğini söyle. Veri için sahiplik kontrolünün nerede çalıştığını ve nasıl test edildiğini anlat. Servis URL çekiyorsa SSRF'den ve izin listesinden bahset. Son olarak bir ihlali erken nasıl fark edeceğini anlat: hassas kayıtlara erişim için audit log'lar ve olağandışı hacim için uyarılar.
