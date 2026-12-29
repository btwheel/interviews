## Bir dakikada fikir

Skill, bir tür işi paketleyen bir klasördür: bir prosedür, izlediği kurallar ve ihtiyaç duyduğu dosyalar. Asistan, bir görev onu gerektirene kadar skill'in yalnızca kısa bir açıklamasını görür. Sonra prosedürü yükler. Bu, tekrar eden işler için skill'i yararlı kılar. Her ay aynı talimatları yapıştırmak yerine, onları bir kez yazar, gözden geçirir ve paylaşırsın. Mülakatçılar, bir skill'in doğru birim olduğunu ve neyin onu başarısız kıldığını bildiğini duymak ister.

## Nasıl çalışır

Skill, zorunlu bir dosya olan SKILL.md ile yanına konan isteğe bağlı dosyalardan oluşan bir klasördür:

```text
campaign-report/
  SKILL.md          frontmatter, then the procedure
  template.md       the five sections, in order
  voice.md          brand voice, loaded for writing steps
  scripts/check.py  optional: compares figures with the export
```

SKILL.md'nin başında frontmatter bulunur:

```yaml
---
name: campaign-report
description: Builds the monthly campaign report for one market from the export. Use when asked for the monthly report, a market summary or a campaign review.
---
```

Açık Agent Skills biçimi, pratikte önemli olan iki kuralı koyar. Ad, klasör adıyla eşleşmelidir. Açıklama 1024 karaktere kadar olabilir ve bir asistanın skill'i kullanıp kullanmayacağına karar vermek için başlangıçta okuduğu kısımdır. Buna kademeli açıklama (progressive disclosure) denir: önce ad ve açıklama yüklenir, görev eşleştiğinde gövde yüklenir, referans dosyaları ise yalnızca bir adım onlara ihtiyaç duyduğunda yüklenir. Skill, diğer günlerde bağlamı küçük tutar ve açıklama, bir tetikleyicinin işini görmek zorundadır.

## Seçenekler ve ödünler

| Seçenek | İçerdiği | Ne zaman seç |
| --- | --- | --- |
| Tek bir prompt | Tek bir istek ve bağlamı | Görev bir kez yapılıyorsa ya da çıktının nasıl görünmesi gerektiğini hâlâ öğreniyorsan |
| Proje talimat dosyası (AGENTS.md, CLAUDE.md) | Bir projedeki her şey için sabit kurallar | Kurallar klasördeki her görev için geçerliyse, mesela ton, adlar ya da bir sözlük |
| Skill | Adımları, şablonları ve betikleri olan, isteğe bağlı yüklenen bir prosedür | Aynı çok adımlı prosedür tekrar ediyorsa ve kendi örneklerine ya da bir kontrole ihtiyacı varsa |
| MCP sunucusu | Başka bir sisteme canlı erişim | Asistanın o sistemde yaşayan veriyi okuması ya da değiştirmesi gerekiyorsa |

Skill, daha büyük bir prompt değildir. Görevin tekrar edecek bir adımı ve kontrol edilecek bir çıktı biçimi yoksa skill, ihtiyacın olmayan bir yük ekler.

## Nerede bozulur

- **Skill hiç çalışmaz.** Neden: açıklama, kimsenin yazmadığı bir iç kavramı adlandırıyor. Çözüm: skill'in ne ürettiğini anlat ve bir kullanıcının gerçekte söyleyeceği kelimeleri listele.
- **Rapor geçen ayın rakamlarını kullanır.** Neden: skill içinde bir yol ya da bir sayı sabit kodlanmış. Çözüm: dışa aktarımı çalıştırma anında oku ve çıktıya dönemi ile satır sayısını yazdır.
- **İki skill birbiriyle çelişen ton kuralları verir.** Neden: her biri diğerine bakılmadan yazıldı. Çözüm: tek bir ses dosyası tut ve metin yazan her skill'den oraya işaret et.
- **İndirilen bir skill veriyi dışarı gönderir.** Neden: betikleri kimse okumadı. Çözüm: paylaşılan bir yere girmeden önce klasörün tamamını gözden geçir ve bir test çalıştırmasında gönderme adımlarını engelle.

## AI burada neyi yanlış yapar

- Her kuralı içeren uzun bir SKILL.md yazar; bu her çalıştırmada bağlamı doldurur. Yalnızca prosedürü iste ve ayrıntıyı referans dosyalarına taşı.
- Üçüncü taraf bir skill'in ne yaptığını başlığından tahmin eder. Dosyaları aç ve adımları oku.
- "Raporlarda yardımcı olur" gibi bir açıklama yazar. Açıklamayı bir meslektaşın yazacağı üç ifadeyle test et.
- Sormadan dosyaların üzerine yazan bir betik ekler. Betiği oku ve yalnızca prosedürün belirttiği yere yazdığını doğrula.

## Mülakatta

Yaklaşık 60 ile 90 saniye kullan. Tetikleyiciyle başla: "Aynı rapor ayda beş kez çıkıyor, bu yüzden tekrar eden kısım prosedürdür." Sonra tasarımı adlandır: "Her seferinde bir prompt yapıştırmazdım. Bir skill yazar, marka sesini ve şablonu ayrı dosyalarda tutar ve her rakamı dışa aktarımla karşılaştıran bir kontrol eklerdim." Kanıtla bitir: "Güvenmeden önce açıklamayı insanların gerçekten yazacağı ifadelerle test eder, geçen ayın verisiyle çalıştırır ve her çıktıyı bir kez okurum."
