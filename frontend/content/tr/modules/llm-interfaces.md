## Bir dakikada fikir

Arayüzdeki bir AI özelliği, yavaş yavaş gelen, yarıda durabilen, bir araç çağırabilen ya da reddedebilen güvenilmeyen bir metin akışıdır. Frontend'in işi bunu görünür ve güvenli kılmaktır. Kullanıcı birkaç an içinde ilerlemeyi görmeli, durdurabilmeli ve asla onaylamadığı bir işaretlemeyi ya da eylemi almamalıdır. Mühendisliğin çoğu "henüz hiçbir şey yok" ile "bitti" arasındaki durumlardadır: kısmi metin, bekleyen bir araç çağrısı, kesilmiş bir cevap ve yeniden denemenin düzeltebileceği ya da düzeltemeyeceği bir hata.

## Nasıl çalışır

Çoğu model API'si cevabı tek bir HTTP yanıtı üzerinden server-sent events olarak ya da parçalı JSON olarak stream eder. Tarayıcının `EventSource`'u yalnızca GET isteği gönderir, bu yüzden prompt'unu POST eden bir sohbet bunun yerine okunabilir bir stream ile `fetch` kullanmalıdır.

```ts
const controller = new AbortController();

const res = await fetch("/api/chat", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ messages }),
  signal: controller.signal,
});

const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
let buffer = "";
for (;;) {
  const { value, done } = await reader.read();
  if (done) break;
  buffer += value;
  // split on blank lines, parse each event, append its text to the message
}
```

Stream durumunu tek bir yerde tut: boşta, akıyor, araç bekliyor, tamamlandı, kesildi, başarısız. Her durumun kendi arayüzü vardır. `abort()` çağırmak yerel okuyucuyu durdurur, ama sunucunun üretmeyi durdurduğunu kanıtlamaz; bu yüzden backend bunu da ele almalıdır.

## Seçenekler ve ödünler

| Seçenek | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Düz metin stream'i | Basit, ama eksik Markdown titrer | Cevap kısa bir düz yazıysa |
| Artımlı Markdown parser'ı | Daha fazla kod, açık çitleri tolere etmeli | Cevaplar kod, liste ya da tablo içeriyorsa |
| Yalnızca tamamlanınca render | Kullanıcı geri bildirim olmadan bekler | Çıktı, bir kişinin gelirken okuyacağı metin değil, yapılandırılmış veri ise |
| Araç çağrıları adım olarak gösterilir | Tasarlanacak daha fazla arayüz durumu | Kullanıcının her eylemi görmesi ya da onaylaması gerekiyorsa |

## Nerede bozulur

- **Token'lar sonda bir patlama halinde gelir.** Bir proxy yanıtı tamponlar. O route için buffering'i kapat ya da stream'i proxy'nin belgelediği header'larla gönder.
- **Yeniden deneme bir araç çağrısını iki kez gönderir.** Model bir sipariş oluşturmak istedi, bağlantı koptu ve yeniden deneme ikinci bir sipariş oluşturdu. Her eyleme bir idempotency key ver ve sunucuda kontrol et.
- **Yarım bir kod çiti sayfayı yutar.** Parser açılış çitini gördü ama kapanışını görmedi. Açık bloğu, çit kapanana kadar düz kod olarak render et.
- **Model çıktısı işaretlemeye dönüşür.** Zengin metin renderer'ı cevaptan gelen ham HTML'i kabul eder. Çıktıyı güvenilmez say, sanitize et ve asla `innerHTML`'e verme.
- **Kullanıcı sayfadan ayrılır, stream yazmaya devam eder.** Component unmount olur, reader açık kalır ve ölü bir durumu günceller. Unmount'ta abort et.

## AI burada neyi yanlış yapar

- Bir POST isteği için `EventSource` kullanır, bu da çalışmaz. İlk çağrıdaki HTTP metodunu kontrol ederek yakala.
- Yirmi saniye boyunca hiç metin olmadan spinner gösterir. İlk token durumunu ve görünür bir iptal kontrolünü iste.
- Reddetmeler ve geçersiz istekler dahil her hatayı yeniden dener. Kodun hangi hata sınıflarını ve neden yeniden denediğini listeleyerek yakala.
- Bir atfı kanıt sayar. Atıf yapılan pasajı açıp iddianın orada geçtiğini kontrol ederek yakala.

## Mülakatta

Kullanıcının deneyimiyle başla: ilk saniyede ne görür ve cevap yanlış ya da yarım kaldığında ne olur. Sonra stream'i anlat: token'lar nasıl gelir, durumu açık tutmak için ne yaparsın ve iptal uçtan uca nasıl çalışır. Bir güvenlik kontrolünü adlandır, örneğin çıktıyı sanitize etmek ya da bir yazmadan önce onay istemek. Kabul ettiğin ödünle bitir; örneğin cevap akarken biraz daha az biçimlendirme karşılığında daha az titreyen daha basit bir renderer.

İyi bir kapanış cümlesi: "İlk token'ı hızla gösteririm, kullanıcının istediği anda durdurabilmesine izin veririm ve asistan herhangi bir veriyi değiştirmeden önce onay isterim."
