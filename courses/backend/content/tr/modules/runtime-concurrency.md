## Bir dakikada fikir

Bir süreç kendi belleğine sahiptir. Bir sürecin içindeki thread'ler bu belleği paylaşır; bu da onları birbirleriyle konuşmada ucuz, ama bozmada kolay yapar. Eşzamanlılık, aynı anda uçuşta olan birçok görevi yapılandırma biçimidir. Paralellik ise birkaç görevin aynı anda birkaç çekirdekte çalışması demektir. Çoğu backend kodu zamanının çoğunu bir veritabanını, bir ağ çağrısını ya da diski beklemekle geçirir, bu yüzden ilk soru hep şudur: bu iş bekliyor mu, yoksa hesap mı yapıyor?

Little yasası hızlı bir boyutlandırma kuralı verir. Ortalama uçuştaki iş, işlem hacmi ile ortalama gecikmenin çarpımına eşittir; L = λW olarak yazılır. Saniyede 200 istek işleyen ve ortalama gecikmesi 0,5 saniye olan bir servis, yaklaşık 100 isteği uçuşta tutar. Bu kapasitenin en az bu kadarına, bir de pay eklenmiş haline ihtiyacın var.

## Nasıl çalışır

Üç model çoğu backend runtime'ını kapsar.

- **Thread'ler** birkaç çekirdekte paralel çalışır. Her biri bellek ve zamanlama maliyeti getirir; birkaç yüz uygundur, yüz bin uygun değildir.
- **Event loop'lar** birçok görevi tek bir thread'de çalıştırır. Bir görev I/O beklerken yol verir. Senkron bir driver çağrısı ya da uzun bir CPU döngüsü gibi bloklayan her şey, o loop üzerindeki diğer tüm görevleri durdurur.
- **Goroutine'ler** Go'nun hafif görevleridir. Çalışma zamanı, bunların çoğunu daha küçük bir OS thread kümesine dağıtır; bu yüzden bloklayan I/O bir thread'i tutmaz.

İşte bir yavaş bağımlılığı sınırlayan ve süre dolunca iptal eden bir asyncio çağrısı:

```python
import asyncio

async def fetch_price(client, sku: str) -> float:
    async with asyncio.timeout(0.3):
        resp = await client.get(f"/prices/{sku}")
        return resp.json()["amount"]

async def fetch_all(client, skus: list[str]):
    return await asyncio.gather(
        *(fetch_price(client, s) for s in skus),
        return_exceptions=True,
    )
```

Timeout, beklenen çağrıyı iptal eder; böylece çağıran vazgeçtikten sonra iş çalışmaya devam etmez. Bu olmazsa, yavaş bir bağımlılık cevap işe yaramaz hale geldikten çok sonra bile soketleri ve belleği meşgul tutar.

Yarış durumları hikâyenin öteki yarısıdır. Bakiyesi 100 olan iki istek, her biri 80 çekmeye çalışırsa, ikisi de “kontrol et, sonra yaz” dizisini geçer. Çözüm tek bir atomik işlemdir; örneğin bakiye hâlâ yetiyorsa değiştiren koşullu bir güncelleme. Bir deadlock için dört koşul aynı anda gerekir: karşılıklı dışlama, tut ve bekle, önceliksiz alma ve dairesel bekleme. Bunlardan birini kır, genellikle lock'ları sabit bir sırayla alarak.

## Seçenekler ve ödünler

| Seçim | Bedeli | Ne zaman seçilir |
| --- | --- | --- |
| async I/O ile event loop | Her bloklayıcı çağrı tüm görevleri durdurur | Zamanın çoğu ağ ya da disk beklemesine gidiyorsa |
| Thread pool | Thread başına bellek ve koyman gereken bir sınır | GIL'i bırakan bloklayıcı kütüphane çağrıları ya da eski kod |
| Process pool | Başlatma maliyeti ve verinin serileştirilmesi gerekir | Birkaç çekirdek gerektiren CPU'ya bağlı Python işi |
| Goroutine'ler | Paylaşılan durum channel ya da lock ister, sızıntılara dikkat gerekir | Go'da net sahipliği olan birçok eşzamanlı I/O görevi |
| Sınırlı worker kuyruğu | Taşan iş reddedilmeli ya da düşürülmeli | Yük altında öngörülebilir bir tavana ihtiyacın varsa |

## Nerede bozulur

- **Async bir handler'da bloklayıcı çağrı.** Belirti: CPU düşük görünürken her endpoint'te p99 aynı anda yükselir. Neden: senkron bir istemci ya da `time.sleep` event loop'u tutar. Çözüm: async bir driver kullan ya da çağrıyı `asyncio.to_thread` ile bir thread'e taşı.
- **Sınırsız kuyruk.** Belirti: yük altında bellek artar ve gecikme patlar, sonra süreç öldürülür. Neden: iş sınırı olmayan bir kuyrukta bekler. Çözüm: kuyruğu sınırla, bir timeout koy ve dolduğunda hızlı bir hata dön.
- **Giden çağrıda timeout yok.** Belirti: her worker tek bir yavaş servisi bekler ve tüm servis cevap vermeyi bırakır. Çözüm: her çağrıya bir deadline koy ve bu deadline çağrı zinciri boyunca aşağı iletilsin.
- **Kontrol-et-sonra-yaz yarışı.** Belirti: iki istek de başarılı olur, oysa yalnızca biri olmalıydı. Neden: kontrol ve yazma ayrı adımlar. Çözüm: tek bir atomik güncelleme ya da ikisini kapsayan bir lock.
- **Tutarsız lock sırası.** Belirti: servis hata ya da çökme olmadan takılır. Çözüm: lock'ları tek bir sabit sırayla al ve kütüphane izin veriyorsa zamanlı alma kullan.

## AI burada neyi yanlış yapar

- **CPU'ya bağlı Python için thread önerir.** Standart CPython derlemesinde GIL, aynı anda yalnızca bir thread'in Python bytecode'u çalıştırmasına izin verir. Yakalama yolu: yavaş kodun Python mu çalıştırdığını yoksa I/O mu beklediğini bir profille kontrol et.
- **Bir async fonksiyonun içine `time.sleep` ya da senkron bir istemci koyar.** Yakalama yolu: servisi asyncio debug modunda çalıştır; bu, 100 ms'den uzun süren callback'leri loglar.
- **Her istek için yeni bir HTTP istemcisi oluşturur.** Bağlantılar böylece hiç pool'lanmaz. Yakalama yolu: yük altında açık soketleri say.
- **Tek bir test geçtiği için bir race'in düzeldiğini ilan eder.** Yakalama yolu: çok sayıda eşzamanlı çağrı yapan bir stres testi, ya da Go kodu için `go test -race`.

## Mülakatta

Yaklaşık 75 saniyede cevap ver. Önce işin I/O'ya mı yoksa CPU'ya mı bağlı olduğunu sor, çünkü araç bunu belirler. Sonra kullanacağın modeli ve onu durduran tek şeyi söyle. Bir sınır ver: sınırlı bir pool ya da kuyruk, bir timeout ve sınıra ulaşıldığında ne olacağı. Sonuçta, sonucu nasıl ölçeceğini anlat; örneğin pool'daki bekleme süresi ve öncesi ile sonrası p99.

Mülakatçı GIL ya da goroutine'leri sorarsa, her biri için tek bir net cümle yeter. Derinlik, daha fazla terim sıralayınca değil, ödünü eklediğinde ortaya çıkar.
