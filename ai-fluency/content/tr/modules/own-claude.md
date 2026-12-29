## Bir dakikada fikir

Genel bir asistan genel cevaplar verir. Claude'u senin amacın için çalıştırmak için dört şey kurarsın: gerçeklerin, sesin ve sınırlarının olduğu kalıcı talimatlar; tekrar ettiğin bir iş için skill; yalnızca işin ihtiyaç duyduğunu gören bağlantılar; ve gerçek işten önce kurulumu bozan kontroller. [Skill'ler ve playbook'lar](#/m/skills-and-playbooks) dersi, bir skill'in nasıl yazılacağını anlatır. Bu ders kurulumun geri kalanını ve nasıl test edileceğini anlatır.

## Nasıl çalışır

Kurulumun dört katmanı var. Her biri farklı biçimde yüklenir:

```text
Standing instructions   loaded for every chat or session in one project
Skill                   loaded only when a task matches its description
Connector (MCP)         tools that read or change one outside system
Checks                  cases you run before the setup touches real work
```

Kalıcı talimatlar, tüm iş için geçerli olan kurallardır. Claude uygulamasında bunları bir Proje'ye verirsin. Claude Code'da ise bir CLAUDE.md dosyasında durur ve Claude bunu her oturumun başında okur. İçlerine yalnızca gerçekleri, sesi ve sınırları koy. Asgari bir dosya şöyle görünür:

```text
## Hedef
İşin kimin için olduğu ve ne ürettiği.
## Gerçekler
Yalnızca sahibin doğruladığı gerçekler, doğrulama tarihiyle birlikte.
## Ses
Sahibin yazdığı üç cümle ve kaçınılacak şeyler.
## Sınırlar
Claude göndermeden, ödemeden, yayımlamadan ya da bir şey vaat etmeden önce neyi sorması gerektiği.
## Bilinmeyen
Bir gerçek eksikse “bilmiyorum” yaz ve dur.
```

Bağlayıcı üçüncü katmandır. MCP, yani Model Context Protocol, yapay zekâ uygulamalarını dış sistemlere bağlamak için açık bir standarttır. Bir bağlayıcı araçları sunar ve her araç okuyabilir ya da yazabilir. Claude Code, etkileşimli bir oturumda bir .mcp.json dosyasından gelen proje kapsamlı bir MCP sunucusunu kullanmadan önce onay ister. Özel bağlayıcılar için Claude yardım materyali, dış bir uygulamada yazma işlemi yapabilen her aracı kapatmanı önerir.

## Seçenekler ve ödünler

| Seçenek | İçerdiği | Ne zaman seç |
| --- | --- | --- |
| Proje talimatları | Bir projedeki her sohbet için gerçekler, ses ve sınırlar | Kurallar o projedeki her göreve uygulanıyorsa |
| CLAUDE.md | Bir klasör ya da bir Claude Code oturumu için aynı türden kurallar | İş tek bir depoda ya da klasörde yaşıyorsa |
| Skill | Tekrar eden tek bir prosedür, kontrollerle, eşleştiğinde yüklenir | Aynı çok adımlı iş tekrarlanıyor ve kendi adımlarına ihtiyacı varsa |
| Bağlayıcı (MCP) | Başka bir sisteme canlı okuma ya da yazma erişimi | İş o sistemdeki güncel veriye ihtiyaç duyuyorsa ve başlamak için okuma erişimi yetiyorsa |

Her bağlantı, yanlış bir sonucun gelebileceği bir yer ve birinin gözden geçirmesi gereken bir izin ekler. Her bağlantıyı tek bir iş için ekle ve iş bitince kaldır.

## Nerede bozulur

- **Talimatlar uzun ve cevaplar kayıyor.** Neden: tek sayfalık kurallar on sayfalık bir geçmişe dönüştü ve eski gerçekler yenilerle yarışıyor. Çözüm: gerçekleri ve sınırları tut, geçmişi talimatların dışında tarihli bir nota taşı.
- **Bir bağlayıcı, kimsenin dokunmasını istemediği bir kaydı değiştiriyor.** Neden: yazma araçları varsayılan olarak açıktı. Çözüm: yazma araçlarını kapat, bir kopyada kuru çalıştırmadan sonra birer birer aç ve her yazma için onay iste.
- **Skill geçen ayın rakamlarını bildiriyor.** Neden: bir tarih ya da sayı talimatların içine sabitlenmiş. Çözüm: kaynağı çalışma anında oku ve tarihini çıktıya yaz.
- **Bir gerçek eksikken kurulum özgüvenle cevap veriyor.** Neden: eksik bilgi kuralı yok, bu yüzden model boşluğu dolduruyor. Çözüm: Bilinmeyen bölümünü ekle, sonra talimatların cevaplayamayacağı bir soruyla test et.

## Yapay zekâ burada neyi yanlış yapar

- Gerçekler bölümünü, kimsenin vermediği makul ayrıntılarla doldurur; örneğin açılış saatleri ya da fiyatlar. Kontrol: her gerçeği sahibin kendi kaynağıyla karşılaştır.
- Yazmak daha basit olduğu için geniş erişim ister; örneğin her klasör ya da tüm posta kutusu. Kontrol: en dar kapsamı iste ve görevin kullanmadığı her şeyi kaldır.
- Bir skill açıklamasını iç kelimelerle görevin adını anacak şekilde yazar. Kontrol: açıklamayı, gerçek bir kullanıcının yazacağı üç ifadeyle test et ve doğru skill'in yüklendiğine bak.
- Çıktı doğru göründüğü için bir testi geçti sayar. Kontrol: bir sayıyı kaynakla kendin elle karşılaştır.

## Mülakatta

60 ila 90 saniye konuş. Kararla başla: “Claude'u tek bir amaç için dört katmanla kurdum.” Her katmanı kısaca adlandır: gerçekler ve sınırlar kalıcı talimatlarda, tekrar eden iş bir skill olarak, önce okuma erişimli tek bir bağlantı ve bir dizi kontrol. Sonra nasıl test ettiğini anlat: “Normal bir vaka, eksik gerçeklerin olduğu bir vaka ve doğru cevabın hayır olduğu bir vaka çalıştırıyorum. Örneğin onay olmadan bir ödeme hatırlatması gitmemeli ve skill durup bunu söylemeli.” Önemli noktayla bitir: “Kurulum, yanlış işlemi reddettiğinde ve bilmediğini söylediğinde hazırdır; hızlı cevap verdiğinde değil.”
