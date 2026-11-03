# MyStyleTone

Yapay zekâ destekli kişisel stil asistanı. Kullanıcının renk tipini kısa bir soru-cevapla belirler, gardırobundaki kıyafetleri fotoğraftan tanır ve ortama, havaya ve renk paletine uygun kombin önerir.

> **Staj MVP'si — demo sürümü.** Sadece demo ve test kullanıcıları içindir; herkese açık yayın öncesi hukuki inceleme gerekir.

Canlı demo: https://mystyletone.netlify.app

## Özellikler

- **Hesap:** e-posta + şifre ile kayıt (18+ onayı, aydınlatma metni, yurt dışı aktarım rızası), giriş, çıkış.
- **Başlangıç:** cinsiyet (Kadın / Erkek / Belirtmek istemiyorum) ve şehir seçimi.
- **Renk analizi:** 8 soruluk sohbet → 4 renk tipinden biri (İlkbahar, Yaz, Sonbahar, Kış), 10 yakışan + 3 kaçınılacak renk ve yapay zekânın yazdığı kısa kişisel açıklama. Selfie yok, sadece sorular.
- **Gardırop:** kıyafet fotoğrafı yükle → yapay zekâ kategori, renk, desen ve mevsimi etiketler → kullanıcı düzeltip kaydeder. Kategori filtresi, silme, en fazla 50 parça.
- **Kombin oluştur:** ortam (iş, okul, günlük, davet, spor, randevu), şehrin hava durumu ve isteğe bağlı bir başlangıç parçası (yeni fotoğraf ya da gardıroptan) → kombin kartı ve "Neden?" açıklaması. İki mod:
  - **👕 Gardırobumdan:** önce kendi parçalarından kurulur; eksik kalırsa genel parça önerilir.
  - **🛍️ Alışveriş ilhamı:** gardıroba bakmadan, mağazada bulunabilecek parçalarla yeni fikir; her parça için "🔎 İnternette ara" (Google araması).
- **Renk bilgisi:** öneriler ortamın renk havasını (ör. işte güven veren mavi tonları) ve paletine uyan sezon trend renklerini gözetir.
- **Profil:** cinsiyet/şehir değiştirme, renk paletini görme, **hesabı ve tüm verileri silme**.
- Türkçe, mobil öncelikli arayüz.

## Nasıl çalışıyor?

```
Tarayıcı (React)  ──►  Supabase
                        ├─ Auth            giriş, oturum
                        ├─ Postgres        profiles, wardrobe_items (RLS: herkes sadece kendi satırını görür)
                        ├─ Storage         gardırop fotoğrafları (gizli klasör, süreli link)
                        └─ Edge Functions  ──►  Gemini (yapay zekâ)
                                           ──►  Open-Meteo (hava durumu)
```

Yapay zekâ anahtarı sadece sunucudaki Edge Function'larda durur, tarayıcı onu hiç görmez. Yapay zekâ üç yerde kullanılır; her biri tek istektir:

| Yer | Yapay zekâ ne yapar | Ne gönderilir |
|---|---|---|
| Renk analizi | Sonucu anlatan 2–4 cümle yazar (sonucu **kurallı puanlama** bulur, yapay zekâ değil) | Renk tipi + iki puan |
| Gardıroba ekleme | Fotoğraftaki kıyafeti etiketler | Küçültülmüş, EXIF'siz fotoğraf |
| Kombin önerisi | Gardıroptan parça seçip (ya da alışveriş modunda genel parçalarla) kombini kurar | Renk tipi, cinsiyet seçimi, ortam, hava metni, paletine uyan trend renkler; gardırop modunda gardırobun **yazı** etiketleri |

Yapay zekânın cevabı sunucuda doğrulanır (listede olmayan kategori, gardıropta olmayan parça vb. reddedilir ya da düzeltilir). Arama linklerini yapay zekâ değil sunucu üretir; ürün, mağaza ya da marka linki verilmez.

Renk uyumu ve sezon trendleri için ilham kaynağı: [Oggusto](https://www.oggusto.com/moda/stil/kiyafetlerde-renk-secimi). Trend listesi `supabase/functions/_shared/trends.ts` dosyasındadır; sezon değişince güncellenir.

## Teknolojiler

Hepsi ücretsiz katmanda kullanılır.

| Teknoloji | Kullanım |
|---|---|
| React 19 + TypeScript + Vite | Arayüz ve derleme |
| React Router | Sayfalar arası geçiş |
| CSS Modules | Component'e özel stiller; renk ve boyutlar `src/styles/global.css` değişkenlerinden |
| Supabase (Frankfurt) | Auth, Postgres, Storage, Edge Functions (Deno) |
| Gemini (`gemini-3.5-flash-lite`) | Görsel tanıma ve Türkçe metin |
| Open-Meteo | Şehir arama ve hava durumu (anahtarsız) |
| Vitest | Saf fonksiyonların testleri |
| Netlify | Yayın |
| Playfair Display (`@fontsource`) | Başlık yazı tipi; dosyalar sitenin kendisinden yüklenir |

## Gizlilik (KVKK) önlemleri

- Aydınlatma metni (`/gizlilik`) ve yurt dışı aktarım için ayrı, işaretsiz açık rıza kutusu.
- Veri minimizasyonu: selfie yok, kesin konum yok (sadece şehir), kombin geçmişi tutulmaz.
- Her fotoğraf tarayıcıda yeniden çizilerek küçültülür; EXIF (GPS, tarih, cihaz) silinir. Yükleme noktalarında "yüzün görünmesin" uyarısı.
- Kombin için yüklenen tek seferlik fotoğraf hiçbir yere kaydedilmez.
- Tüm tablolarda RLS, gizli Storage klasörü (klasör = kullanıcı id'si), 1 saatlik imzalı linkler.
- Parça silinince fotoğrafı da silinir; "Hesabımı sil" tüm dosyaları ve kayıtları siler.
- Gizli anahtarlar sadece Edge Function secrets'ta; `.env*` dosyaları git'e girmez.

Ayrıntılar: [`.claude/rules/kvkk-privacy.md`](.claude/rules/kvkk-privacy.md)

## Kurulum

### Gerekenler

- Node.js 24
- Ücretsiz bir [Supabase](https://supabase.com) projesi
- Ücretsiz bir Gemini API anahtarı ([Google AI Studio](https://aistudio.google.com))

### 1. Projeyi indir ve paketleri kur

```bash
git clone <depo-adresi>
cd MyStyleTone
npm install
```

### 2. Ortam değişkenleri

`.env.example` dosyasını `.env.local` adıyla kopyala ve Supabase paneli → **Project Settings → API Keys**'teki değerlerle doldur:

```
VITE_SUPABASE_URL=https://PROJE-ID.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

> `secret` / `service_role` anahtarı ve Gemini anahtarı bu dosyaya **yazılmaz**.

### 3. Veritabanı

Supabase paneli → **SQL Editor**'de şu dosyaları sırayla çalıştır:

1. `supabase/migrations/20261014000000_create_profiles.sql` — `profiles` tablosu, RLS, yeni kullanıcı trigger'ı
2. `supabase/migrations/20261019000000_create_wardrobe.sql` — `wardrobe_items` tablosu, RLS, 50 parça limiti, `wardrobe` Storage bucket'ı ve politikaları

### 4. Auth ayarları

Supabase paneli → **Authentication**:

- E-posta ile giriş açık, e-posta doğrulama zorunlu.
- **URL Configuration:** Site URL = sitenin adresi; Redirect URLs'e `http://localhost:5173/**` ve sitenin adresi + `/**` eklenir.

### 5. Edge Function'lar

```bash
npx supabase login
npx supabase link --project-ref PROJE-ID
npx supabase secrets set GEMINI_API_KEY=... GEMINI_MODEL=gemini-3.5-flash-lite
npx supabase functions deploy color-explanation tag-item suggest-outfit delete-account --use-api
```

`--use-api` fonksiyonları Docker olmadan, Supabase sunucusunda paketler.

### 6. Çalıştır

```bash
npm run dev
```

Site http://localhost:5173 adresinde açılır.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | TypeScript kontrolü + derleme (`dist/`) |
| `npm run lint` | Kod kontrolü (oxlint) |
| `npm test` | Vitest testleri |
| `npm run preview` | Derlenmiş siteyi yerelde açar |

## Klasör yapısı

```
src/
  pages/        sayfalar (Kombin, Gardırop, Profil, Renk analizi, Giriş…)
  components/   tekrar kullanılan parçalar (OutfitCard, AddItemFlow, Logo…)
  lib/          dış dünya: Supabase istemcisi, Edge Function çağrıları (api.ts), fotoğraf küçültme
  logic/        saf fonksiyonlar + testleri (renk puanlama, metin, mevsim seçimi)
  data/         sabit listeler (renk soruları, paletler, kategori adları)
  styles/       global.css (renk, boşluk, yazı boyutu değişkenleri)
supabase/
  migrations/   veritabanı tabloları ve güvenlik kuralları
  functions/    Edge Function'lar; _shared/ içinde Gemini, hava durumu, yetki yardımcıları
```

## Yayın (Netlify)

- Derleme ayarları `netlify.toml`'da.
- Ücretsiz plan kredisini korumak için **sadece son commit mesajında `[deploy]` geçen push'lar yayınlanır**; diğerleri atlanır.
- Netlify'da ortam değişkeni olarak `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY` tanımlanır.

## Demo notları

- Supabase'in yerleşik e-posta servisi sadece proje ekibine e-posta gönderir. Test kullanıcıları kayıttan sonra SQL Editor'de elle onaylanır:
  ```sql
  update auth.users set email_confirmed_at = now() where email = '...';
  ```
- Gemini ücretsiz katmanının günlük bir istek limiti vardır; yoğun denemede "Şu an çok yoğunuz" mesajı görülebilir.
- Ücretsiz Supabase projesi 1 hafta kullanılmazsa duraklatılır; panelden "Restore" ile açılır.

## Proje dokümanları

| Dosya | İçerik |
|---|---|
| [`INTENT.md`](INTENT.md) | Neden ve kapsam (var / yok listesi) |
| [`DESIGN.md`](DESIGN.md) | Ekranlar ve görsel stil |
| [`TRD.md`](TRD.md) | Mimari, veri modeli, Edge Function sözleşmeleri |
| [`ROADMAP.md`](ROADMAP.md) | Haftalık plan |
| [`MEMORY.md`](MEMORY.md) | Karar kaydı ve ilerleme günlüğü |

---

Geliştirici: Nilay · 2026 staj projesi
