# TRD — Teknik Gereksinimler (MyStyleTone)

> Bu dosya sistemin **nasıl** çalışacağını anlatır: teknoloji, mimari, veri modeli, API'ler, güvenlik.
> Ürün kararları için `INTENT.md`, ekranlar için `DESIGN.md`.

## 1. Teknoloji yığını (hepsi ücretsiz)

| Katman | Seçim | Not |
|---|---|---|
| Frontend | **React + Vite + TypeScript** | Tek sayfalık uygulama (SPA) |
| Yönlendirme | **React Router** | Sayfalar arası geçiş |
| Stil | **CSS Modules** + `global.css` | Ek CSS kütüphanesi yok |
| Veritabanı | **Supabase Postgres** (Frankfurt / AB bölgesi) | Ücretsiz plan |
| Kimlik doğrulama | **Supabase Auth** (e-posta + şifre) | |
| Dosya depolama | **Supabase Storage** (gizli bucket) | |
| Sunucu kodu | **Supabase Edge Functions** (Deno + TypeScript) | AI anahtarını gizlemek için |
| AI | **Google Gemini API** — ücretsiz katman, `gemini-3.5-flash-lite` (görsel destekli) | Model adı ortam değişkeninde (`GEMINI_MODEL`). 2026-10-19 limitleri: Flash-Lite 15 istek/dk, **500 istek/gün**; 3.8 Flash 5/dk, **20/gün** (yedek, kalite gerekirse) |
| Hava durumu | **Open-Meteo** (forecast + geocoding) | Anahtar gerekmez |
| Test | **Vitest** | Sadece saf mantık fonksiyonları (ör. renk puanlama) |
| Yayınlama | **Netlify** (ücretsiz plan) | Vercel Hobby planı ticari olmayan kullanım içindir; staj projesi olduğu için Netlify seçildi |
| Sürüm kontrolü | **Git** (+ ileride GitHub) | |

**Ücretsiz plan dikkat noktaları**
- Supabase projesi **1 hafta kullanılmazsa duraklatılır** → panelden "Restore". Demo öncesi kontrol et!
- Gemini ücretsiz katmanında dakikalık/günlük istek sınırı var → AI çağrıları minimumda tutulur (aşağıya bak).
- Gemini ücretsiz katmanında gönderilen içerik Google tarafından ürün geliştirmede kullanılabilir → yüz/kimlik bilgisi **asla** gönderilmez.

## 2. Mimari

```
 Tarayıcı (React)
   │
   ├── Supabase JS istemcisi ──► Auth / Postgres (RLS) / Storage
   │       (kullanıcı kendi verisini doğrudan okur/yazar; RLS korur)
   │
   ├── Open-Meteo Geocoding ──► şehir arama (sadece kayıt/profilde)
   │
   └── Edge Functions (kullanıcının oturum token'ı ile çağrılır)
          ├── tag-item           → Gemini (1 fotoğraf → etiketler)
          ├── color-explanation  → Gemini (sonuç → açıklama metni)
          ├── suggest-outfit     → Open-Meteo + Gemini (→ kombin kartı JSON)
          └── delete-account     → Storage + Auth admin (hepsini sil)
```

**Kural:** Gemini anahtarı ve Supabase `service_role` anahtarı **sadece** Edge Function ortam değişkenlerinde (secrets) bulunur. Tarayıcıda sadece `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`, eski adıyla anon key) olur (bunlar herkese açık olabilir, güvenliği RLS sağlar).

## 3. Klasör yapısı

```
MyStyleTone/
├── src/
│   ├── main.tsx                 # uygulamanın giriş noktası
│   ├── App.tsx                  # sayfa yönlendirmeleri (routes)
│   ├── pages/                   # her sayfa bir dosya: LoginPage.tsx, WardrobePage.tsx ...
│   ├── components/              # tekrar kullanılan parçalar: OutfitCard.tsx, ColorSwatch.tsx ...
│   ├── lib/
│   │   ├── supabaseClient.ts    # Supabase bağlantısı (tek yerde)
│   │   ├── api.ts               # Edge Function çağrıları (tek yerde)
│   │   └── imageResize.ts       # fotoğraf küçültme + EXIF temizleme
│   ├── logic/
│   │   ├── colorScoring.ts      # renk analizi puanlama (saf fonksiyon)
│   │   └── colorScoring.test.ts
│   ├── data/
│   │   ├── colorQuestions.ts    # renk analizi soruları
│   │   ├── palettes.ts          # 4 mevsim paletleri
│   │   ├── occasions.ts         # ortam listesi
│   │   └── categories.ts        # gardırop kategorileri
│   ├── types.ts                 # ortak TypeScript tipleri
│   └── styles/global.css
├── supabase/
│   ├── migrations/              # SQL dosyaları (tablolar, RLS, trigger)
│   └── functions/
│       ├── _shared/gemini.ts    # Gemini çağrısı TEK yerde (sağlayıcı değişirse sadece burası)
│       ├── _shared/weather.ts
│       ├── tag-item/index.ts
│       ├── color-explanation/index.ts
│       ├── suggest-outfit/index.ts
│       └── delete-account/index.ts
├── .env.local                   # gizli değil ama git'e girmez (VITE_ değişkenleri)
└── (INTENT, DESIGN, TRD, ROADMAP, MEMORY, CLAUDE).md
```

## 4. Veri modeli

### `profiles` (her kullanıcı için 1 satır)
| Sütun | Tip | Not |
|---|---|---|
| `id` | uuid PK | `auth.users.id` → **ON DELETE CASCADE** |
| `gender` | text | `'female' \| 'male' \| 'unspecified'`, CHECK kısıtı |
| `city_name` | text | ör. "İzmir" |
| `city_lat`, `city_lon` | double precision | Open-Meteo için |
| `season` | text null | `'spring' \| 'summer' \| 'autumn' \| 'winter'` |
| `color_answers` | jsonb null | soru id → seçilen cevap id |
| `color_explanation` | text null | AI açıklaması |
| `adult_confirmed_at` | timestamptz | 18+ onay zamanı |
| `privacy_notice_ack_at` | timestamptz | aydınlatma metni okundu |
| `transfer_consent_at` | timestamptz | yurt dışı aktarım açık rızası |
| `created_at`, `updated_at` | timestamptz | |

### `wardrobe_items`
| Sütun | Tip | Not |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid | `profiles.id` → ON DELETE CASCADE |
| `image_path` | text | Storage yolu: `{user_id}/{id}.jpg` |
| `category` | text | `'top' \| 'bottom' \| 'dress' \| 'shoes' \| 'outerwear' \| 'accessory'` |
| `color_name` | text | Türkçe, ör. "lacivert" |
| `color_hex` | text | ör. `#1F2A44` |
| `pattern` | text | `'plain' \| 'striped' \| 'checked' \| 'floral' \| 'printed' \| 'other'` |
| `seasons` | text[] | `{'all'}` veya `{'summer','spring'}` gibi |
| `description` | text | kısa, ör. "uzun kollu keten gömlek" |
| `created_at` | timestamptz | |

**Ek kısıtlar** (migration `20261019000000_create_wardrobe.sql`): `user_id` varsayılanı `auth.uid()`; `image_path`'in ilk klasörü `user_id` olmalı; `color_hex` `#RRGGBB` biçiminde; `seasons` en az 1 değer ve sadece `all/spring/summer/autumn/winter`; `user_id` indeksli.

**Limit:** `BEFORE INSERT` trigger'ı kullanıcının parça sayısı **50** veya üstündeyse `WARDROBE_LIMIT` hatası fırlatır.
Aynı sayı frontend'de `WARDROBE_LIMIT = 50` sabiti olarak da kullanılır (`src/data/categories.ts`).

### Storage
- Bucket: `wardrobe`, **public değil**; sadece `image/jpeg`, en fazla 2 MB.
- Yol: `{user_id}/{item_id}.jpg`
- Politika: kullanıcı sadece ilk klasörü kendi `auth.uid()` değeri olan dosyaları okuyabilir/yazabilir/silebilir
  (`(storage.foldername(name))[1] = auth.uid()::text`).
- Görüntüleme: kısa ömürlü **signed URL** ile (ör. 1 saat).

### RLS (Satır Bazlı Güvenlik)
- Her iki tabloda RLS **açık**.
- `profiles`: `id = auth.uid()` olan satırı select/update. **Insert politikası yok:** satırı `auth.users` üzerindeki `on_auth_user_created` trigger'ı oluşturur. Onaylar `signUp` → `options.data` (`adult_confirmed`, `privacy_notice_ack`, `transfer_consent`) ile gelir; üç onay sütunu NOT NULL olduğu için onaysız kayıt veritabanında reddedilir.
- `wardrobe_items`: `user_id = auth.uid()` olan satırlarda select/insert/delete (update: etiket düzeltme için).

## 5. Renk analizi

**Model:** İki eksen → 4 mevsim.
- **Alt ton:** sıcak (+) / soğuk (−)
- **Derinlik:** açık (+) / koyu (−)

| | Açık | Koyu |
|---|---|---|
| **Sıcak** | İlkbahar | Sonbahar |
| **Soğuk** | Yaz | Kış |

**Soru taslağı** (`src/data/colorQuestions.ts`; puanlar uygulamada ince ayarlanabilir):
1. Bileğindeki damarlar ne renk görünüyor? — yeşilimsi (sıcak +1) / mavi-mor (soğuk +1) / emin değilim (0)
2. Hangi takı tenine daha çok yakışıyor? — altın (sıcak +1) / gümüş (soğuk +1) / ikisi de (0)
3. Güneşte ne olur? — kolay bronzlaşırım (sıcak +1) / önce yanarım, zor bronzlaşırım (soğuk +1)
4. Hangisi yüzünü daha canlı gösteriyor? — kar beyazı (soğuk +1) / krem, kırık beyaz (sıcak +1)
5. Doğal saç rengin? — sarı / açık kumral (açık +1) · orta kumral (0) · koyu kahve / siyah (koyu +1) · kızıl (sıcak +1)
6. Göz rengin? — açık mavi / yeşil / açık ela (açık +1) · koyu ela / kahve (0) · çok koyu kahve / siyah (koyu +1)
7. Ten rengin? — çok açık / açık (açık +1) · buğday (0) · esmer / koyu (koyu +1)
8. Saçınla tenin arasında belirgin bir fark var mı? — evet, keskin fark, ör. siyah saç + açık ten (koyu +1) / hayır, birbirine yakın, ör. sarı saç + açık ten, koyu saç + esmer ten (0)

**Beraberlik kuralı:** Alt ton 0 ise → 4. sorunun cevabı belirler. Derinlik 0 ise → 5. sorunun cevabı belirler (orta kumral ve kızıl → açık).
**Saf fonksiyon:** `scoreColorAnswers(answers) → { season, warmth, depth }` — Vitest ile test edilir.

**Paletler** (`src/data/palettes.ts`, her biri `{ name, hex }`):
- **İlkbahar:** mercan, şeftali, sıcak sarı, açık turkuaz, çimen yeşili, krem, açık camel, somon, altın sarısı, sıcak gri — *kaçın:* siyah, gümüş gri, buz mavisi
- **Yaz:** pudra pembe, lavanta, buz mavisi, adaçayı yeşili, gri-mavi, gülkurusu, kırık beyaz, gümüş gri, açık lacivert, mürdüm — *kaçın:* turuncu, hardal, saf siyah
- **Sonbahar:** hardal, kiremit, zeytin yeşili, camel, taba, bordo, petrol mavisi, krem, kahve, altın — *kaçın:* buz pembesi, neon renkler, saf beyaz
- **Kış:** saf beyaz, siyah, kraliyet mavisi, zümrüt yeşili, fuşya, kırmızı, lacivert, buz grisi, mor, gümüş — *kaçın:* bej, turuncu, hardal

Sonuç kaydedilince **tek** Gemini çağrısı (`color-explanation`) 2–4 cümlelik kişisel açıklama yazar ve `profiles.color_explanation` içine kaydedilir.

## 6. Edge Function sözleşmeleri

Tüm fonksiyonlar:
- Kullanıcının oturum token'ını (`Authorization` başlığı) doğrular; yoksa `401`.
- Hataları `{ error: { code, message } }` biçiminde döner. `message` Türkçe ve kullanıcıya gösterilebilir olur.
- Gemini `429` (limit) → `code: "RATE_LIMIT"`, mesaj: "Şu an çok yoğunuz. Birkaç dakika sonra tekrar dener misin?" (dakikalık ve günlük limit ayırt edilmediği için "bir dakika" denmez)
- **Görsel içeriği veya kişisel veriyi loglamaz.**

### `tag-item`
- **Girdi:** `{ imageBase64: string }` (tarayıcıda küçültülmüş JPEG)
- **İş:** Profilden renk tipini oku (RLS) → Gemini'ye fotoğraf + palet + JSON şeması gönder (tek istek).
- **Çıktı:** `{ category, color_name, color_hex, pattern, seasons, description, palette_note?: { fit: 'good' | 'neutral' | 'avoid', comment } }`
  `palette_note` (karar #40) sadece ekranda gösterilir, **kaydedilmez**; renk tipi yoksa ya da geçersiz gelirse gönderilmez.
- **Hiçbir şey kaydetmez.** Kayıt, kullanıcı etiketleri onayladıktan sonra tarayıcıdan yapılır (Storage'a yükle + `wardrobe_items` insert).

### `color-explanation`
- **Girdi:** `{ season, warmth, depth }`
- **Çıktı:** `{ explanation: string }`

### `suggest-outfit`
- **Girdi:**
  ```ts
  {
    mode?: 'wardrobe' | 'shopping';      // yoksa 'wardrobe' (karar #38)
    request?: string;                    // kullanıcının kendi cümlesi, ≤200 karakter (karar #40); kaydedilmez, loglanmaz
    startItem?: { imageBase64: string } | { wardrobeItemId: string };  // shopping'de wardrobeItemId → 400
    occasion?: 'work' | 'school' | 'casual' | 'event' | 'sport' | 'date';
    useWeather: boolean;
    refine?: {                           // ince ayar (karar #40): 1 ek Gemini isteği
      instruction: string;               // "Daha rahat olsun" ya da kullanıcının cümlesi, ≤200; kaydedilmez, loglanmaz
      previous: { slot, source, wardrobe_item_id?, name, color_name }[];  // mevcut kartın parçaları (2–6), doğrulanır
    };
  }
  ```
  İnce ayarda sunucu yeni rastgele renk planı seçmez; Gemini'ye önceki kart (gardırop parçaları P numarasıyla) + istek gider, "sadece gerekeni değiştir" denir. Tarayıcı, kartı aldığı ayarların aynısını (mod, ortam, hava, başlangıç parçası) tekrar gönderir.
- **İş:**
  1. Profili oku (cinsiyet, mevsim, şehir koordinatı) — kullanıcının token'ı ile, RLS altında.
  2. Gardırop parçalarını **sadece metin etiketleri** olarak oku (fotoğraf gönderilmez). `shopping` modunda gardırop **hiç okunmaz**.
  3. `useWeather` ise Open-Meteo'dan anlık durumu + günün min/max değerlerini al, kısa metne çevir.
  4. Başlangıç parçası fotoğrafsa: fotoğraf Gemini'ye gider ama **hiçbir yere kaydedilmez**.
  5. Gemini'ye yapılandırılmış JSON şeması ile tek istek.
  6. Dönen `wardrobe_item_id` değerlerini doğrula: gerçekten bu kullanıcının listesinde yoksa o parçayı genel öneriye çevir.
     `shopping` modunda her `generic` parçaya `search_query` eklenir (ad + cinsiyet kelimesi; tarayıcı Google arama linki yapar).
     Uygulama: Gemini'ye gerçek id değil isteğe özel kısa numara (`P1`, `P2`…) gider; sunucu numarayı gerçek parçaya çevirir, listede olmayan numara → genel öneri. Gardırop parçasının ad/renk/kategorisi veritabanından alınır.
- **Çıktı:**
  ```ts
  {
    harmony?: 'neutral_accent' | 'tone_on_tone' | 'analogous' | 'complementary';  // karar #41; geçersizse yok
    title: string;                       // "Ofiste Rahat Şıklık"
    context: { city?: string; tempC?: number; condition?: string; occasion?: string };
    pieces: Array<{
      slot: 'top' | 'bottom' | 'dress' | 'shoes' | 'outerwear' | 'accessory';
      source: 'start' | 'wardrobe' | 'generic';
      wardrobe_item_id?: string;
      image_url?: string;                // gardırop parçası: 1 saatlik signed URL (sunucu üretir)
      search_query?: string;             // shopping modu, genel parça: "Kamel trençkot kadın"
      name: string;                      // "Taba loafer"
      color_name: string;
      color_hex: string;
    }>;
    reason: string;                      // 1–3 cümle, paletle bağlantı
    weather_note?: string;
  }
  ```
- **İstem (prompt) kuralları:** Türkçe yanıt; cinsiyet `unspecified` ise unisex öneri; paletteki renkleri tercih et, kaçınılacak renkleri önerme; gardıropta uygun parça varsa önce onu kullan (`shopping`: gardırop yok, mağazada kolay bulunan parçalar, ad = renk + parça türü); marka/ürün/link önerme (arama linkini sunucu üretir, Gemini değil).

### `analyze-wardrobe` (karar #54)
- **Girdi:** `{}` (kim olduğu token'dan)
- **İş:** Profil (renk tipi, cinsiyet) + gardırop **metin etiketleri** RLS ile okunur (en az 3 parça, renk tipi yoksa 400). Gemini'ye parçalar `P1`, `P2`… numarasıyla, palet + kaçınılacaklar + trend renkler ile tek istek. Her parçanın uyumunu (`good` / `neutral` / `avoid`) sunucu son kez düzeltir (palet adı geçiyorsa good, kaçınılacak renk ailesiyse avoid) ve uyan sayısını **sunucu** hesaplar. **Hiçbir şey kaydetmez**, istem/cevap loglanmaz.
- **Çıktı:** `{ season_name, total, matching, summary, strengths: { wardrobe_item_id, name, color_name, comment }[], reconsider: (aynı)[], gaps: { category, name, color_name, reason, search_query }[] }` — listeler en fazla 3'er; `gaps` renkleri sadece paletten.
- Tarayıcıda ayrıca AI'sız basit kontrol: `src/logic/paletteCheck.ts` (renk kodu ↔ palet renk kodu uzaklığı); paletine yakın parça yarıdan azsa uyarı kutusu.

### `delete-account`
- **İş:** `service_role` ile → kullanıcının `wardrobe/{user_id}/` klasöründeki tüm dosyaları sil → `auth.admin.deleteUser(id)` (tablolar CASCADE ile silinir).
- **Çıktı:** `{ ok: true }` → tarayıcı oturumu kapatır, giriş sayfasına yönlendirir.

## 7. Fotoğraf işleme (tarayıcıda)
`src/lib/imageResize.ts`:
- Uzun kenar en fazla **1024px**, JPEG kalite **0.8** → hedef ~200 KB.
- Canvas'a çizip yeniden kodlamak **EXIF meta verisini (GPS dahil) siler**. Bu, KVKK önlemlerinden biridir.
- Kabul edilen türler: JPEG, PNG, WebP, HEIC desteklenmezse anlaşılır bir hata.
- Maksimum orijinal dosya boyutu: 15 MB.

## 8. Hava durumu
- Şehir arama: `https://geocoding-api.open-meteo.com/v1/search?name={q}&count=5&language=tr`
- Tahmin: `https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&current=temperature_2m,precipitation,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1`
- `weather_code` → Türkçe metin eşlemesi (`_shared/weather.ts`): açık, parçalı bulutlu, yağmurlu, karlı...

## 9. AI çağrı bütçesi (ücretsiz limit için)
| Olay | Gemini isteği |
|---|---|
| Renk analizi tamamlandı | 1 |
| Gardıroba parça eklendi | 1 |
| "Öner" butonuna basıldı | 1 (serbest metin isteği de aynı istekte — karar #40) |
| Kombin kartında ince ayar ("Daha rahat olsun") | 1 (karar #40) |
| "Gardırobumu analiz et" butonu | 1 (karar #54; otomatik değil, sadece butonla) |
| Diğer her şey | 0 (parça eklerken palet yorumu etiketleme isteğinin içinde) |

- "Öner", ince ayar ve analiz butonları istek sürerken pasif olur (çift tıklama = çift istek olmasın).
- Sohbet tarzı renk analizi soruları AI kullanmaz (sabit sorular).

## 10. Ortam değişkenleri
| Ad | Nerede | Gizli mi? |
|---|---|---|
| `VITE_SUPABASE_URL` | `.env.local` + Netlify | Hayır |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `.env.local` + Netlify | Hayır (RLS korur) |
| `GEMINI_API_KEY` | Supabase secrets | **EVET** |
| `GEMINI_MODEL` | Supabase secrets | Hayır |
| `SUPABASE_SERVICE_ROLE_KEY` | Edge Functions'a otomatik gelir | **EVET** |

`.env*` dosyaları `.gitignore` içindedir; asla commit edilmez.

## 11. Geliştirme ortamı
- Node.js 24 (kurulu), npm, Git (kurulu), VS Code önerilir.
- Geliştirme **doğrudan bulut Supabase projesine** karşı yapılır (yerel Supabase için gereken Docker kurulumundan kaçınmak için).
- Edge Function'lar Supabase CLI ile Docker'sız deploy edilir: `npx supabase functions deploy <ad> --use-api` (proje `supabase link` ile bağlı).
- Komutlar (proje oluşturulduktan sonra güncellenecek):
  - `npm run dev` — geliştirme sunucusu
  - `npm run build` — üretim derlemesi
  - `npm test` — Vitest
