## Bir dakikada fikir

Bir veri modeli bir söz kümesidir. Bir foreign key, referans verilen satırın var olduğunu söyler. Bir unique constraint, iki satırın aynı değeri sahiplenmeyeceğini söyler. Bir check constraint, bir tutarın asla negatif olmayacağını söyler. Uygulama bu sözlerin bazılarını zamanla bir hata, bir script ya da ikinci bir servis yüzünden bozacak; bu yüzden veritabanı en çok önem taşıyanları tutmalıdır.

Tasarımı iki turda yap. Önce, az değişen gerçekleri, anahtarları ve constraint'leri modelle. Sonra modeli, karşılaması gereken sorgulara göre kontrol et; çünkü normalize bir şemanın mı, denormalize bir şemanın mı yoksa başka bir store'un mu doğru olduğunu erişim deseni belirler. Turları bu sırayla yap; erken sorgulara göre şekillenmiş bir şema sonradan değiştirmesi zordur.

## Nasıl çalışır

Normalizasyon her gerçeği bir kez saklar. Üçüncü normal form, güncelleme anomalilerinin çoğunu ortadan kaldırır: bir müşterinin adresi tek bir satırda yaşar, bu yüzden onu değiştirmek birbiriyle çelişen iki adres bırakamaz. Constraint'ler kuralları açıkça yazar:

```sql
CREATE TABLE transfers (
  id           uuid PRIMARY KEY,
  from_acct    uuid NOT NULL REFERENCES accounts (id),
  to_acct      uuid NOT NULL REFERENCES accounts (id),
  amount_minor bigint NOT NULL CHECK (amount_minor > 0),
  currency     char(3) NOT NULL,
  client_ref   text NOT NULL,
  UNIQUE (from_acct, client_ref),
  CHECK (from_acct <> to_acct)
);
```

`UNIQUE (from_acct, client_ref)` satırı, idempotent bir API'nin bağlı olduğu kuralı veritabanının zorunlu kılmasıdır. Uygulama kodu eşzamanlılık altında bir kontrolü atlayabilir; constraint atlanamaz.

Denormalizasyon bilinçli bir kopyadır. Bir okumayı ucuzlatmak için sipariş toplamı ya da takipçi sayısı gibi türetilmiş bir değer saklarsın. Kopya, kaynağını değiştiren aynı transaction tarafından ya da yeniden hesaplayan bir iş tarafından korunmalıdır.

Migration'lar, eski ve yeni kod yan yana çalışırken canlı bir şemayı değiştirir. Martin Fowler'ın paralel değişiklik dediği expand ve contract deseni her adımı güvenli tutar:

```text
1. Expand     add the new column, nullable; deploy code that writes both columns
2. Backfill   fill old rows in batches, with a pause between batches
3. Switch     read the new column behind a flag; compare results for a week
4. Enforce    add the NOT NULL or CHECK as NOT VALID, then VALIDATE it
5. Contract   stop writing the old column; drop it after the rollback window
```

## Seçenekler ve ödünler

| Store | Güçlü olduğu yer | Ne zaman seçilir |
| --- | --- | --- |
| PostgreSQL (ilişkisel) | Join'ler, constraint'ler, transaction'lar, esnek sorgular | Gerçekler birbiriyle ilişkiliyse ve tutarlı kalmaları gerekiyorsa |
| Doküman store'u | Her zaman tamamı çekilen tek bir aggregate'i okumak | Erişim deseni istek başına bir doküman ise |
| Key-value | Tek bir anahtarla çok hızlı arama | Hem okuma hem yazma bilinen tek bir anahtar kullanıyorsa |
| Geniş kolonlu | Bilinen partition key'lerle çok yüksek yazma hacmi | Sorgular önceden sabitse ve ölçek büyükse |
| Arama index'i | Tam metin alaka düzeyi, facet'ler, bulanık eşleşme | Kullanıcılar metin arıyorsa ve doğruluk kaynağı başka yerdeyse |

Belirli bir erişim deseni PostgreSQL'i elemedikçe onunla başla. Çoğu ekip, ilişkisel constraint'lerin ve transaction'ların kendilerine ne kadar tasarruf sağladığını hafife alır.

## Nerede bozulur

- **Bir kolon tek adımda NOT NULL olur.** Belirti: migration başarısız olur ya da yayın sırasında eski instance'lar null yazar. Neden: eski kod hâlâ çalışıyor. Çözüm: expand yap, backfill et, sonra bir CHECK'i NOT VALID olarak ekleyip doğrula.
- **Bir sayaç sapar.** Belirti: gösterilen toplam, satırlarının toplamından farklıdır. Neden: bir kod yolu sayacı artırır, silme gibi başka bir yol ise bunu unutur. Çözüm: sayacı aynı transaction içinde güncelle ve farkı raporlayan bir yeniden hesaplama işi çalıştır.
- **Eksik foreign key'ler.** Belirti: silinmiş üst kayıtları gösteren yetim satırlar, aylar sonra bir raporda bulunur. Çözüm: constraint'i ekle, önce yetimleri temizle ve bunları sayan günlük bir kontrol ekle.
- **Geri alma olmadan yıkıcı migration.** Belirti: geri alma, zaten düşürülmüş bir kolonu gerektirir. Çözüm: düşürmeyi yalnızca contract adımında, geri alma penceresi kapandıktan sonra yap.
- **İlişkisel sorular için doküman store'u.** Belirti: sorguların çoğu uygulama kodunda join yapar ve saniyeler sürer. Neden: şema seçildikten sonra erişim deseni değişti. Çözüm: ilişkisel bir store'a geçişi planla ya da sorgunun okuma modelini ekle.

## AI burada neyi yanlış yapar

- **Her şeyi en yüksek normal forma indirger.** Yakalama yolu: en sık üç sorguyu ve gecikme hedeflerini listele, sonra modeli bunlara karşı kontrol et.
- **Tüm doğrulamayı uygulama koduna koyar.** Yakalama yolu: düz SQL ile geçersiz bir satır ekle. Ekleme başarılıysa kural zorunlu kılınmamıştır.
- **Bir kolonu yeniden adlandıran tek bir migration yazar.** Yakalama yolu: migration'ı, önceki uygulama sürümü hâlâ istek sunarken bir kopya üzerinde çalıştır.
- **JSON API'ye benzediği için doküman store'unu seçer.** Yakalama yolu: önce erişim desenlerini yaz, sonra store'u seç.
- **Üzerinde index olmayan foreign key'leri adlandırır.** Yakalama yolu: silmeler ya da join'ler kullandığında her referans eden kolonun bir index'i olup olmadığını kontrol et.

## Mülakatta

Yaklaşık 75 saniyede cevap ver. Önce varlıkları ve anahtarları adlandır. Sonra iş kurallarını koruyan iki ya da üç constraint'i belirt. Store seçmeden önce en önemli erişim desenlerini iste. Migration ile bitir: canlı bir sisteme, dondurmadan yeni alanı nasıl ekleyeceğini anlat.

Güçlü bir kapanış cümlesi: “Invariant'ı veritabanında zorunlu kılardım ve şema değişikliğini expand ve contract adımlarıyla yayınlardım; böylece kodun iki sürümü de her an çalışabilir.”
