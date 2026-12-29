## Bir dakikada fikir

Bir test, kullanıcının fark edeceği bir davranış hakkında bir iddiadır. En iyi frontend testleri, bir kişinin ekranda neyi görebildiğini ve neler yapabildiğini anlatır ve bu değiştiğinde başarısız olur. İç durumu ya da bir fonksiyon çağrısını kontrol eden bir test, kod refactor edildiğinde başarısız olur, ekran bozuk olduğunda ise geçer. Bu yüzden ilk beceri seviyeyi seçmektir: korktuğun hatayı gösterebilecek en küçük test. İkincisi, paketi ekibin kırmızı bir sonuca güvenecek kadar hızlı ve dürüst tutmaktır.

## Nasıl çalışır

Alışılmış ayrım şöyledir: saf mantık için unit testleri, gerçek alt öğeleriyle render edilmiş bir birim için component testleri ve gerçek bir tarayıcıda tam bir akış için uçtan uca testler. Frontend'in değerinin çoğu component seviyesindedir. Ekranı bir kullanıcının yapacağı gibi, role ve adlar üzerinden sorgula.

```ts
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CartButton } from "./CartButton";

test("adds the item and announces the new count", async () => {
  const user = userEvent.setup();
  render(<CartButton productId="p-1" />);

  await user.click(screen.getByRole("button", { name: "Add to cart" }));

  expect(await screen.findByRole("status")).toHaveTextContent("1 item in cart");
});
```

Ağ, Mock Service Worker gibi bir araçla sınırda mock'lanır, böylece component'in gerçek fetch kodu yine çalışır. Playwright, sayfalar arasında geçen akışları kapsar ve koşul sağlanana kadar yeniden deneyen web öncelikli assertion'ları bekler.

## Seçenekler ve ödünler

| Seviye | Maliyeti | Ne zaman seçilir |
| --- | --- | --- |
| Saf bir fonksiyonun unit testi | Ucuz ve hızlı, ama render'a kör | Mantığın kuralları var, örneğin fiyat yuvarlaması ya da tarih aralıkları |
| DOM ile component testi | Daha yavaş, mock'lanmış ağın dikkat istemesi | Bir component'in durumları, formları ya da klavye davranışı var |
| Tarayıcıda uçtan uca test | Yavaş ve bazen kararsız, gerçek altyapıya bağlı | Bir akış sayfalar, oturumlar ya da gerçek backend arasında geçiyor |
| Görsel regresyon | Amaçlanan her değişikliğin incelenmesi gerekir | Görünümünün kaymaması gereken paylaşılan component'ler |

## Nerede bozulur

- **Test geçer ama özellik bozuktur.** Düğmeyi bir test id'si ile bulur, ama artık bir modal o düğmenin üstünü kapatmıştır. Test yine de tıklar ve geçer. Kullanıcının kontrole ulaşamadığı durumlarda başarısız olan role ve name sorgularını tercih et.
- **Kararsız bir uçtan uca test.** Sabit bir bekleme zamanlamayı tahmin eder. Bunu görünür sonucu bekleyen bir assertion ile değiştir ve başarısız olduğunda trace'i kaydet.
- **Mock'lar backend'den sapar.** Mock, sunucunun artık göndermediği bir biçim döndürür ve iki taraf da yeşil kalır. Şemaya karşı contract testleri kullan ya da gerçek yanıtları kaydedip yenile.
- **Bir snapshot okunmadan kabul edilir.** Diff büyüktür ve incelemeci onaylar. Snapshot'ları küçük tut ya da önemli kısımlar için assertion'larla değiştir.
- **Testler durumu paylaşır.** Bir test giriş yapar, sonraki test buna bağlıdır. Her test kendi verisini kurmalı ve işi bitince temizlemelidir.

## AI burada neyi yanlış yapar

- Bir hook'u çağırmak ya da state güncellemelerini saymak gibi uygulama ayrıntılarını test eder. Davranışı değiştirmeden markup'ı değiştirip testi yeniden çalıştırarak yakala.
- Her şey için `data-testid` ile sorgular. Kullanıcının hangi role ve ada göre arayacağını sorarak yakala.
- Test edilen component'i mock'lar, bu yüzden test yalnızca mock'u kanıtlar. Testin hangi import'ları değiştirdiğine bakarak yakala.
- Testi, az önce yazdığı koddan yazar, bu yüzden hatayı onaylar. Beklenen davranışı önce gereksinimden yaz.

## Mülakatta

Riskle başla: bozulursa kullanıcıya ne zarar verir? Sonra o risk için seviyeyi seç ve diğer seviyelerin neden çok yavaş ya da çok kör olduğunu söyle. Kullanacağın araçları ve neyi mock'layacağını adlandır. Paketi nasıl güvenilir tuttuğunu anlat: sabit bekleme yok, izole veri ve kararsız bir testin aynı hafta düzeltilmesi ya da silinmesi kuralı. Son olarak AI'ın yazdığı kodu nasıl test ettiğini anlat: önce davranışı yazarsın, sonra mantık yanlışken testlerin başarısız olup olmadığını görmek için bir mutation kontrolü çalıştırırsın.

İyi bir kapanış cümlesi: "Testi gereksinimden yazar, eski kodda çalıştırıp başarısız olduğunu görür, ancak ondan sonra üretilen implementasyonu kabul ederim."
