## Bir dakikada fikir

Bir frontend sistem tasarımı turu, bir kullanıcı arayüzünü ve arkasındaki veriyi yaklaşık bir saat boyunca sesli olarak tasarlamanı ister. Mülakatçı en güzel düzeni değil, belirsiz bir ürün isteğini gereksinimlere, bir veri sözleşmesine, bir component ağacına, bir durum planına ve neyin bozulabileceği listesine çevirdiğini görmek ister. İyi cevaplar sıralıdır: çizmeden önce sorarlar, pahalı kısımları adlandırırlar ve her kararı bir sonrakinin başladığı yerde bırakırlar.

## Nasıl çalışır

Bu sırayla çalış ve sırayı yüksek sesle söyle. Önce gereksinimler: kim kullanır, hangi cihazlarda, veri ne kadar taze olmalı ve ağ koptuğunda ne olur. Sonra API ve veri biçimi, çünkü arayüz veriyi izler. Sonra component sınırları ve her durum parçasının nerede yaşadığı. Ardından performans, erişilebilirlik ve hata durumları. Bir otomatik tamamlama alanı üzerinden örneği izle.

```text
Input (combobox)
  |-- debounce keystrokes, abort the previous request
  |-- cache: query -> results, least recently used, bounded size
  v
GET /api/suggest?q=...&limit=8  ->  [{ id, label, group }]
  |
Listbox (role=listbox)
  |-- options with stable ids, aria-activedescendant for focus
  |-- keyboard: arrow keys, Enter selects, Escape closes
  v
onSelect(id) -> parent owns the chosen value
```

İki ayrıntı güçlü bir cevabı ayırır. Eski bir sorguya ait yanıt, daha yeni bir sorgunun listesinin yerini asla almamalıdır; bu yüzden daha yeni bir istek başladığında her istek iptal edilir ya da yok sayılır. Liste güncellenirken input odağı korur ve liste sayısını bir live region ile duyurur; böylece klavye ve ekran okuyucu kullanıcıları yerini kaybetmez.

## Seçenekler ve ödünler

| Tasarım seçimi | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| İsteği debounce et | Sonuçlar yazıdan biraz geride kalır | Sunucu pahalıysa ya da her tuş vuruşunda sonuçlar az değişiyorsa |
| Sonuçların istemci tarafı cache'i | Bellek ve süre dolana kadar eski sonuçlar | Kullanıcılar aynı sorguyu tekrar eder, örneğin bir karakteri silip yeniden yazar |
| Sunucu tarafı sıralama | Her sorgu için bir gidiş-dönüş | Sıralama istemcinin sahip olmadığı veriyi kullanıyorsa |
| Sanallaştırılmış liste | Odak ve sayfa içi arama zorlaşır | Sonuç kümesi çok büyük olabilir; limit bunu genelde önler |
| İyimser seçim | Bir geri alma yolu gerekir | Seçim gösterilmeden önce sunucuda kontrol edilmiyorsa |

## Nerede bozulur

- **Eski bir yanıt yeni listenin yerini alır.** "ca" için yavaş istek, "cat"ten sonra gelir. Eski isteği iptal et ve state'i ayarlamadan önce sorguyu karşılaştır.
- **Liste her tuş vuruşunda titrer.** Her sorgu, yenisi gelmeden listeyi temizler. Yeni sonuçlar gelene kadar önceki sonuçları görünür tut ve küçük bir bekleme işareti göster.
- **Composition girişi bozulur.** Giriş yöntemi kullanan diller ara metin gönderir. Composition olaylarına uy ve her kısmi dize için istek gönderme.
- **Odak alandan çıkar.** Liste bir portal içinde render edilir ve mount olunca odağı alır. Odağı input'ta tut, yalnızca sanal imleci taşı.
- **Cache sınırsız büyür.** Uzun bir oturum belleği doldurur. Cache'i boyutla sınırla.

## AI burada neyi yanlış yapar

- Önce component ağacını çizer ve gereksinimler hakkında hiç sormaz. Herhangi bir tasarımdan önce üç açıklayıcı soru iste.
- Gerekçesiz sabit bir debounce koyar. Sunucu maliyetinin ne olduğunu ve kullanıcının beklerken ne gördüğünü sor.
- Yanıtlar arasındaki yarışı unutur. Tarayıcıda throttling açıkken hızlı yazarak yakala.
- Erişilebilirliği sonda bir kontrol listesi gibi ele alır. Her tuş basımından sonra odağın nerede olduğunu sor ve cevabı erişilebilirlik ağacında kontrol et.

## Mülakatta

Sırayı kullan: gereksinimler, veri, component'ler, durum, performans, erişilebilirlik, hata. İlk beş dakikayı sorulara ayır ve neyi varsaydığını söyle. Kutulardan önce veri sözleşmesini çiz. Durumun yaşadığı bir yeri ve yaşamadığı bir yeri adlandır. Sonra iki derin inceleme seç: yarış koşulu ve klavye modeli; her birini hatası ve düzeltmesiyle açıkla. Ölçekte yeniden bakacağın ödünle bitir.

İyi bir kapanış cümlesi: "Cache'i sınırlı ve yarışı çözülmüş olarak çıkarırım, sunucu sıralamasını eklemeden önce istek hızını ölçerim."
