# MEMORY — Proje Hafızası

> Kararlar, gerekçeleri, ilerleme ve öğrenilenler. Yeni oturuma başlarken buraya bakılır.
> **Kural:** Bir karar değişirse eski satırı silme; üstünü çiz (~~...~~) ve yeni satır ekle.

## Karar kaydı

| # | Tarih | Karar | Neden |
|---|---|---|---|
| 1 | 2026-10-12 | **Sıfır maliyet:** tüm servisler ücretsiz | Staj bütçesi yok |
| 2 | 2026-10-12 | React + Vite + **TypeScript** | React öğrenmek istiyor; Next.js'in ek kavramları yerine sade SPA; TS isteği geliştiriciden |
| 3 | 2026-10-12 | Supabase (Frankfurt): Postgres + Auth + Storage + Edge Functions | SQL bilgisi doğrudan kullanılır; tek panel; ücretsiz |
| 4 | 2026-10-12 | AI: **Gemini ücretsiz katmanı** (Claude/OpenAI ücretli olduğu için elendi) | Görsel anlama + Türkçe + ücretsiz. Tüm çağrılar `_shared/gemini.ts`'te, sağlayıcı değişebilir |
| 5 | 2026-10-12 | Hava: Open-Meteo | Anahtarsız, ücretsiz |
| 6 | 2026-10-12 | Renk analizi **sadece sorularla**, selfie yok | KVKK: yüz verisi işlememek |
| 7 | 2026-10-12 | Renk analizi **karma**: sabit sorular + kurallı puanlama (4 mevsim) + 1 AI açıklaması | Tutarlı sonuç, AI limitini korur |
| 8 | 2026-10-12 | Giriş: e-posta + şifre; Google girişi "zaman kalırsa" | Tek akış, öğrenmesi kolay |
| 9 | 2026-10-12 | Sadece 18+ (kayıtta onay kutusu) | Reşit olmayan verisi ek yükümlülük getirir |
| 10 | 2026-10-12 | Cinsiyet: Kadın / Erkek / Belirtmek istemiyorum | Veri minimizasyonu; 3. seçenek → unisex öneri |
| 11 | 2026-10-12 | Cinsiyet sadece AI önerisi + gardırop kategorilerini etkiler; renk soruları herkese aynı | Basit kod |
| 12 | 2026-10-12 | Kombin önerisi **karma**: önce gardırop, yoksa genel parça. Önce genel, sonra eşleştirme yapılacak | Kişisel ama boş gardıropta da çalışır |
| 13 | 2026-10-12 | Gardırop parçası yüklenirken **1 kez** AI etiketler; kombinde sadece metin etiket gider | AI limitini ve veri aktarımını azaltır |
| 14 | 2026-10-12 | Ortam + hava + fotoğraf **tek "Kombin oluştur" ekranı** | Tek ekran, tek AI çağrısı, tek kart |
| 15 | 2026-10-12 | Konum: profilde **şehir seçimi**, tarayıcı konumu yok | KVKK: kesin konum toplamamak |
| 16 | 2026-10-12 | Kombin kartları **kaydedilmez** | En basit, en az veri |
| 17 | 2026-10-12 | MVP sadece **demo** kullanıcıları için | Herkese açık yayın hukuki inceleme gerektirir |
| 18 | 2026-10-12 | 10 maddelik KVKK paketi kabul edildi | Bkz. `.claude/rules/kvkk-privacy.md` |
| 19 | 2026-10-12 | Gardırop limiti **50** (tek sabit) | 40 istendi, depolama rahat; asıl sınır Gemini günlük limiti |
| 20 | 2026-10-12 | Sadece Türkçe, mobil öncelikli web sitesi | Hedef kullanıcı + fotoğraf telefondan çekilir |
| 21 | 2026-10-12 | Yayın: Netlify | Ücretsiz; Vercel Hobby ticari olmayan kullanım içindir |
| 22 | 2026-10-12 | Geliştirme doğrudan bulut Supabase'e karşı | Windows'ta Docker kurulumundan kaçınmak |
| 23 | 2026-10-13 | GitHub deposu **private** | Daha güvenli başlangıç; istenirse sonra public yapılır |
| 24 | 2026-10-19 | Renk beraberliği: derinlik 0 ve saç **kızıl** → açık (TRD §5) | Kural kızılı kapsamıyordu; kızıl saç çoğunlukla açık tenle gelir |
| 25 | 2026-10-19 | Kontrast sorusu: cevaplara örnek eklendi; "birbirine yakın" → **0** (eskiden açık +1) | Koyu saç + esmer ten de "yakın"dır; açık puanı vermek yanlış sonuç veriyordu |
| 26 | 2026-10-19 | Aydınlatma metni: veri sorumlusu **Nilay** (bireysel geliştirici), iletişim = **mystyletone.destek@gmail.com** (proje için açılan ücretsiz Gmail) | Kişisel adres herkese açık sitede görünmesin; KVKK başvuruları ayrı kutuda toplansın |
| 27 | 2026-10-19 | Yurt dışı rıza kutusuna **Netlify (ABD)** ve **Open-Meteo (İsviçre)** eklendi | İkisi de IP (+ şehir metni) görüyor; açık rıza eksiksiz olsun |
| 28 | 2026-10-19 | `/renk-analizi` kayıtlı sonuç varsa paleti gösterir + "Renk analizini yeniden yap"; Profil'de "Renk paletim →" linki | Sonuç kaydediliyordu ama bir daha görülemiyordu (Nilay fark etti). Menü 3 sekme kalır |
| 29 | 2026-10-19 | Gemini modeli: **`gemini-3.5-flash-lite`** (`GEMINI_MODEL` secret'ı); yedek `gemini-3.8-flash` | AI Studio limitleri: Flash-Lite 15/dk, 500/gün; 3.8 Flash 5/dk, sadece 20/gün — tek anahtar tüm kullanıcılarca paylaşılıyor, demo + gardırop etiketleme 20'yi aşar. Kalite yetmezse secret değişir, kod değişmez |
| 30 | 2026-10-19 | ~~Netlify otomatik derleme durduruldu (Stopped builds), canlıya elle yayın~~ → #31 | Ücretsiz plan kredisinin %75'i 19 Ekim'de bitmişti (her push = 1 deploy); kredi 13 Kasım'da yenileniyor. Kredi biterse site durabilir. Testler zaten localhost'ta |
| 31 | 2026-10-19 | Netlify derlemesi `netlify.toml` → `ignore` ile: son commit mesajında **`[deploy]`** yoksa derleme atlanır. Commit + push her zamanki gibi (GitHub yedeği); canlıyı güncellemek için mesaja `[deploy]` eklenir | Panelde Build status ayarı bulunamadı; dosyada olması daha iyi: git'te kayıtlı, varsayılan "yayınlama" olduğu için unutmak kredi harcatmaz |
| 32 | 2026-10-19 | **Push yok, sadece yerel commit.** Geliştirme `localhost`'ta; en sonda (demo öncesi) tek push + `[deploy]` ile canlıya alınır. `ignore` kuralı (#31) dosyada kalır | Nilay Netlify panelinde doğrulama yapamadı ve krediyi riske atmak istemiyor. Risk: GitHub yedeği güncel değil → disk alanına dikkat |

## Açık sorular
- Teslim tarihi kesin değil: 16 mi 23 Kasım haftası mı? (Plan ikisine de uyuyor.)
- ~~Gemini'nin güncel ücretsiz modeli ve limitleri → Hafta 3 başında kontrol edilecek.~~ 2026-10-19 kontrol: ücretsiz katmanda `gemini-3.8-flash` (önerilen Flash) ve `gemini-3.5-flash-lite` (önerilen Flash-Lite) var; 2.0 modelleri kapandı, 2.5 sadece eski kullanıcılara. Ücretsiz katmanda içerik Google ürün geliştirmede **kullanılır** (aydınlatma metninde yazıyor). Nilay AI Studio'da baktı → karar #29.
- ~~Gemini anahtarı `AQ...` ile başlıyor (beklenen `AIza...` değil — Google biçimi değiştirmiş olabilir). AI Studio otomatik oluşturdu. İlk gerçek çağrıda (Hafta 3, `color-explanation`) çalıştığı doğrulanacak; çalışmazsa AI Studio → API keys tablosundan doğru anahtar alınıp Supabase secret güncellenecek.~~ 2026-10-19: `color-explanation` ilk gerçek çağrıda çalıştı (anahtar + `SUPABASE_ANON_KEY` sorunsuz).
- ~~Supabase CLI ile Edge Function'ları Docker olmadan deploy etme → Hafta 3'te doğrulanacak.~~ 2026-10-19: `supabase functions deploy --use-api` → "Bundle functions server-side without using Docker" (resmi CLI belgesi). İlk deploy'da denenecek.
- Supabase'in yerleşik e-posta servisi sadece proje ekibindeki adreslere ve saatte birkaç e-posta gönderiyor → demo/test kullanıcıları (Hafta 6) için ücretsiz bir SMTP gerekebilir. Hafta 5'te karar verilecek. Aday: `mystyletone.destek@gmail.com` (Gmail SMTP, uygulama şifresi).

## İlerleme
- **2026-10-12:** Planlama bitti. Doküman dosyaları ve `.claude/rules` oluşturuldu, yerel git deposu başlatıldı. Sıradaki adım: Hafta 1 kurulumu.
- **2026-10-12:** Git kimliği ayarlandı (Nilay). İlk commit `d57447f` — planlama dokümanları. Henüz GitHub'a yüklenmedi.
- **2026-10-13:** Vite 8 + React 19 + TypeScript iskeleti kuruldu (`npm install` tamam, `npm run dev` → http://localhost:5173 çalıştı). Vite örnek sayfası hâlâ duruyor. **Commit edilmedi.** Sıradaki adım: örnek içeriği temizle (App.css, assets, logolar) → `global.css` renk değişkenleri → ilk component `ColorSwatch` (component + props anlatımı).
- **2026-10-13:** Vite örnek içeriği temizlendi (App.css, index.css, assets/, public/icons.svg silindi). `src/styles/global.css` DESIGN.md renk/boşluk değişkenleriyle yazıldı; `App.tsx` sade karşılama sayfası. `npm run build` hatasız. Commit `9c53e9a` — Nilay komutları kendisi yazdı (status → add → commit). Sıradaki: `ColorSwatch` component'i (props).
- **2026-10-13:** `src/components/ColorSwatch.tsx` + `.module.css` yazıldı; `App.tsx`'te deneme kutucukları (geçici; Nilay 4. kutucuğu kendisi ekledi). Build hatasız. Commit `a3f6d32`. Sıradaki: React Router ile sayfa iskeletleri.
- **2026-10-13:** `react-router` 8.4 kuruldu (import'lar `'react-router'`'dan; v7 ile aynı BrowserRouter/Routes/Route/NavLink/Navigate API'si). `src/pages/` altında 8 sayfa + 404 iskeleti; `App.tsx` route tablosu + geçici menü; deneme paleti ColorAnalysisPage'e taşındı. Build hatasız. Nilay 5 maddelik tarayıcı kontrolünü yaptı, hepsi çalıştı. Commit `de43b65`. Sıradaki: mobil alt menü stili.
- **2026-10-13:** `src/components/NavBar.tsx` + `.module.css`: telefonda altta sabit, ≥768px'te üstte; aktif sayfa vurgusu. Menüde sadece Kombin/Gardırop/Profil (DESIGN.md). `global.css`'e mobil alt boşluk. Build hatasız. Commit `88fda63`. Sıradaki: GitHub'a yükleme.
- **2026-10-13:** GitHub'a yüklendi: private depo `github.com/nilaysnpli/MyStyleTone`, `origin` → `main` takipte. Artık commit sonrası `git push` yeterli. Sıradaki: Netlify (SPA yönlendirmesi için `public/_redirects` gerekecek).
- **2026-10-13:** `_redirects` yerine `netlify.toml` (build komutu, `dist`, NODE_VERSION 24, SPA redirect) — commit `46c55ab`, push edildi. Nilay Netlify'a GitHub ile kaydoluyordu (isim/takım adı ekranında ara verdi). Sıradaki: Netlify'da Import from GitHub (sadece MyStyleTone deposu, Free plan) → Deploy → canlı linki test et (/kombin doğrudan açılıyor mu?).
- **2026-10-13:** Netlify yayında: **https://mystyletone.netlify.app** (GitHub'dan otomatik deploy, sadece MyStyleTone deposuna izin). Netlify projeleri "Private" başlıyor (401) → "Make public" yapıldı. `/`, `/kombin`, `/gardirop`, `/abc` hepsi 200 + index.html; JS/CSS yükleniyor. Artık her `git push` siteyi otomatik günceller. Sıradaki: Supabase projesi (Frankfurt) + Gemini API anahtarı.
- **2026-10-13:** Supabase projesi açıldı (ref `ngkevnuilodxcnwsqmfo`, bölge Frankfurt — Nilay teyit etti). Yeni anahtar sistemi: tarayıcıda `sb_publishable_...` → değişken adı `VITE_SUPABASE_PUBLISHABLE_KEY` (TRD güncellendi). `.env.local` (git dışı, doğrulandı) + `.env.example` (git'e girer). Auth ayarları: e-posta girişi açık, e-posta doğrulama zorunlu (autoconfirm kapalı). Netlify'a env değişkenleri 2. haftada Supabase kodu yazılınca eklenecek. Sıradaki: Gemini API anahtarı (sadece Supabase secrets'a).
- **2026-10-13:** Gemini anahtarı Supabase → Edge Functions → Secrets'a `GEMINI_API_KEY` olarak kaydedildi (değer Claude'a hiç gösterilmedi). **Hafta 1 tamamlandı.** Sıradaki: Hafta 2 — `profiles` tablosu + RLS, kayıt/giriş.
- **2026-10-14:** `supabase/migrations/20261014000000_create_profiles.sql` yazıldı (tablo + CHECK + RLS select/update + `on_auth_user_created` trigger'ı onayları `raw_user_meta_data`'dan alır + `updated_at` trigger'ı). TRD §4 RLS satırı güncellendi. Nilay SQL Editor'de çalıştırdı → "Success"; Table Editor'de `profiles` sütunlarıyla görünüyor (boş — beklenen), RLS politikaları var. Commit `ad642e9`, push edildi.
- **2026-10-14:** Kayıt formu UI'ı (`SignupPage.tsx` + `.module.css`): 6 state, kontrollü input'lar, 3 işaretsiz onay kutusu, kutular işaretlenmeden buton pasif; submit şimdilik sadece geçici mesaj gösteriyor. Nilay 7 maddelik testi yaptı, hepsi geçti. Commit `469453a`, push edildi. 
- **2026-10-14:** `@supabase/supabase-js` 2.117 kuruldu; `src/lib/supabaseClient.ts`; `SignupPage` gerçek `signUp` yapıyor (onaylar `options.data`, `emailRedirectTo` = origin + `/giris`, yükleniyor/hata/başarılı durumları; React 19 tiplerinde `FormEvent` yerine `SubmitEvent`). Supabase URL Configuration: Site URL = Netlify, Redirect URLs = localhost:5173/** + netlify/**. Nilay kendi e-postasıyla kayıt oldu → `profiles`'ta trigger satırı oluştu, bilgisayarda doğrulama linki `/giris`'e döndü. Netlify'a `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` eklendi. Commit `ae4a5b7`, push edildi; canlı pakette Supabase adresi doğrulandı. 
- **2026-10-14:** `LoginPage` (signInWithPassword, Türkçe hata mesajları, başarıda geçici olarak `/kombin`'e `navigate`, "Kayıt ol" linki). Form stili `src/styles/AuthForm.module.css`'e taşındı (iki sayfa ortak). Nilay 3 testi yaptı, geçti. Commit `4fad449`, push edildi.
- **2026-10-14:** Oturum kontrolü: `App.tsx` `session` state + `useEffect`/`onAuthStateChange`, `isCheckingSession` ile "Yükleniyor…"; `RequireAuth` (children) korunan 5 sayfayı sarar; giriş yapmışsa /giris ve /kayit → /kombin; NavBar sadece oturum varken. Nilay 5 testi yaptı (gizli pencere dahil), geçti. Commit `c3a602f`, push edildi.
- **2026-10-14:** Profil sayfasına "Çıkış yap" (signOut; yönlendirmeyi App + RequireAuth zinciri yapıyor) + aydınlatma metni linki. Nilay 3 testi yaptı, geçti. Commit `1b1da9d`, push edildi. Sıradaki: profiles'tan okuma → giriş sonrası yönlendirme kuralları (gender/city yoksa /baslangic, season yoksa /renk-analizi, yoksa /kombin).
- **2026-10-19:** `src/components/HomeRedirect.tsx`: `profiles`'tan `gender, city_name, season` okur → /baslangic, /renk-analizi veya /kombin. `/` (oturum varsa) bu component'i gösterir; /giris ve /kayit oturum varsa `/`'e gider; `LoginPage` artık kendisi `navigate` etmiyor. Build hatasız. Nilay testleri yaptı, geçti. Commit `901f147`, push edildi. Sıradaki: aydınlatma metni sayfası (`/gizlilik`) veya başlangıç sayfası.
- **2026-10-19:** Başlangıç sayfası 1/3: `src/types.ts` (`Gender`), `OnboardingPage` cinsiyet kartları (`selectedGender` state, `.map` ile 3 buton, `aria-pressed`) + `.module.css`. Build hatasız. Nilay testleri yaptı, geçti (commit edilmedi).
- **2026-10-19:** Başlangıç 2/3: `src/lib/geocoding.ts` (`searchCities`, Open-Meteo, en fazla 5 sonuç), `types.ts`'e `City`. `OnboardingPage`: yazdıkça arama (`useEffect` + 400 ms `setTimeout`, temizlikte `clearTimeout` + `isCancelled`), en az 2 harf, `searchedQuery` ile 'Sonuç bulunamadı' yanıp sönmez; seçilince 'Seçilen: …'. Build hatasız. Nilay testleri yaptı, geçti (commit edilmedi).
- **2026-10-19:** Başlangıç 3/3: 'Devam et' butonu (cinsiyet + şehir seçilmeden pasif) → `getSession` ile kullanıcı id'si → `profiles` `.update({ gender, city_name, city_lat, city_lon }).eq('id', userId)` → `/renk-analizi`. Kaydediliyor/hata durumları. Build hatasız. Nilay testleri yaptı, geçti. 3 adım tek commit: `03291a9`, push edildi. Sıradaki: renk analizi mantığı (`colorQuestions.ts`, `palettes.ts`, `colorScoring.ts` + Vitest).
- **2026-10-19:** Renk analizi 1/3: `types.ts`'e `Season`, `ColorAnswerOption`, `ColorQuestion`, `ColorAnswers`; `src/data/colorQuestions.ts` (TRD §5'teki 8 soru, her cevapta `warmth` / `depth` puanı). Tip kontrolü hatasız. Commit edilmedi.
- **2026-10-19:** Renk analizi 2/3: kontrast sorusu güncellendi (#25). `vitest` 5.0.5 kuruldu (dev), `npm test` = `vitest run`. `src/logic/colorScoring.ts` (`scoreColorAnswers` → `{ season, warmth, depth }`, beraberlik kuralları) + `colorScoring.test.ts` (8 test, hepsi geçti). Build + lint hatasız. Nilay testleri çalıştırdı, geçti.
- **2026-10-19:** Renk analizi 3/3: `types.ts`'e `PaletteColor`, `SeasonPalette`; `src/data/palettes.ts` (`Record<Season, SeasonPalette>`: ad, emoji 🌸🌊🍂❄️, 10 renk + 3 kaçın; adlar TRD §5, hex'ler yaklaşık). `ColorAnalysisPage`'de geçici önizleme: 4 paletin hepsi (sohbet ekranı gelince kaldırılacak). Build + 8 test + lint hatasız. Nilay renkleri kontrol etti, tamam. 3 adım tek commit: `df40586`, push edildi. Sıradaki: renk analizi sohbet ekranı (sorular, ilerleme, geri dönme) → sonuç ekranı (palet) → `profiles`'a season + color_answers kaydet.
- **2026-10-19:** Sohbet ekranı 1/3: `ColorAnalysisPage` geçici palet önizlemesi kaldırıldı; `answers` (ColorAnswers) + `currentIndex` state, cevaplanmışlar balon (solda soru, sağda cevap), şu anki soru chip'lerle, 'Soru N / 8', '← Önceki soru'. `ColorAnalysisPage.module.css`. Build + lint hatasız. Nilay testleri yaptı, geçti.
- **2026-10-19:** Sohbet ekranı 2/3: `src/components/ColorResult.tsx` + `.module.css` (props `season`; 'Sen bir **X**sın 🍂', 10 renk, soluk 3 kaçın, `/kombin` butonu-link). `ColorAnalysisPage`: bitince erken `return` ile `scoreColorAnswers(answers)` → `<ColorResult>` (sonuç state'te değil, türetiliyor). Build + lint hatasız. Nilay testleri yaptı, geçti.
- **2026-10-19:** Sohbet ekranı 3/3: son cevapta `saveResult(newAnswers)` → `profiles` update `season`, `color_answers` (jsonb), `color_explanation: null`; sonuç ekranında 'Sonucun kaydediliyor…' ve hata + 'Tekrar dene'. Fonksiyonlar erken `return`'ün üstüne taşındı. Build + lint + 8 test hatasız. Nilay testleri yaptı, geçti (Supabase'de 8 anahtar, tekrar girişte /kombin). 3 adım tek commit: `a1e41b6`, push edildi. Sıradaki: Hafta 2'nin son maddesi — aydınlatma metni (`/gizlilik`).
- **2026-10-19:** Aydınlatma metni: `PrivacyPage.tsx` + `.module.css` (demo uyarısı; 8 bölüm: veri sorumlusu, veriler, amaç, hukuki sebep md.5/2-c + md.9, aktarım: Supabase/Gemini/Netlify/Open-Meteo, saklama, md.11 hakları, 18+). Sorumlu adı / e-posta / tarih dosyanın üstünde sabit. Kayıt formu rıza kutusu + DESIGN.md + kvkk kuralı güncellendi (#26, #27). Build + lint hatasız. İletişim adresi mystyletone.destek@gmail.com yapıldı. Nilay deneme maili gönderdi, ulaştı. Commit `61c012a`, push edildi. **Hafta 2 tamamlandı.** Sıradaki: Hafta 3 — önce Gemini güncel ücretsiz model/limit kontrolü + Supabase CLI (Docker'sız deploy), sonra `_shared/gemini.ts` + `color-explanation`. Not: mailto linki Nilay'ın Chrome'unda Gmail işleyicisi ayarlı olmadığı için boş açılıyor — kod hatası değil.
- **2026-10-19:** ROADMAP Hafta 6'ya 'Görsel bütünlük turu' eklendi. Karar #28: `ColorAnalysisPage` açılışta `useEffect` ile `profiles.season` okur (Yükleniyor/hata); kayıtlı sonuç varsa `ColorResult` + 'Renk analizini yeniden yap' (`handleRetake` → sıfırla); yeni test kaydedilince `setSavedSeason` ile aynı görünüme geçer. Profil'e 'Renk paletim →' linki. DESIGN.md güncellendi. Build + lint + 8 test hatasız. Nilay testleri yaptı, geçti. Commit `32eae60`, push edildi. Sıradaki: Hafta 3 (Gemini limit kontrolü + Supabase CLI → `color-explanation`).
- **2026-10-19:** Hafta 3 başladı. Model kararı #29 (Flash-Lite), TRD güncellendi. `supabase` CLI 2.121.0 dev bağımlılığı olarak kuruldu (`npx supabase ...`). `supabase login` `!` ile çalışmaz (non-TTY) → Nilay kendi terminalinde giriş yaptı; `projects list` MyStyleTone'u gösteriyor (ACTIVE_HEALTHY, eu-central-1, `linked: false`). Commit edilmedi (package.json, TRD, MEMORY). Sıradaki: `npx supabase link --project-ref ngkevnuilodxcnwsqmfo` → `GEMINI_MODEL` secret → `_shared/gemini.ts` + `color-explanation` (deploy `--use-api`).
- **2026-10-19:** `supabase link` tamam (şifre sormadı). `GEMINI_MODEL=gemini-3.5-flash-lite` secret'ı eklendi. Yazıldı: `supabase/functions/_shared/gemini.ts` (`askGeminiJson(prompt, responseSchema)` → `unknown`, `GeminiError` RATE_LIMIT/AI_ERROR, anahtar `x-goog-api-key` başlığında, sadece durum kodu loglanır), `_shared/http.ts` (CORS, `jsonResponse`, `errorResponse`), `color-explanation/index.ts` (OPTIONS → token `getUser` → girdi doğrulama → istem → cevap doğrulama). `--use-api` ile deploy edildi (Docker'sız çalıştı). Token'sız istek → 401. Commit edilmedi. Sıradaki: sonuç ekranından çağır (`src/lib/api.ts`), iskelet + `profiles.color_explanation`'a kaydet; `AQ...` anahtarı ve `SUPABASE_ANON_KEY` ilk gerçek çağrıda doğrulanacak.
- **2026-10-19:** Sonuç ekranına bağlandı: `src/lib/api.ts` (`getColorExplanation(ColorScoreResult)` → `supabase.functions.invoke`; hata gövdesinden Türkçe mesaj `readErrorMessage`). `ColorResult`'a `children` (başlığın altı). `ColorAnalysisPage`: açılışta `season, color_answers, color_explanation` okunur; sonuç var + açıklama yoksa `loadExplanation` (effect'te `isCancelled` → geliştirme modunda çift Gemini isteği yok); yeni test kaydedilince de çağrılır; gelen metin `profiles.color_explanation`'a yazılır (sonraki açılışta AI'a gidilmez). Yüklenirken 3 çizgili iskelet, hata + 'Tekrar dene', açıklama yüklenirken 'yeniden yap' pasif. Build + lint + 8 test hatasız. Nilay 4 testi yaptı, hata yok (açıklama geldi, yenileyince DB'den, tabloda dolu, yeniden yapınca yeni açıklama). Commit `af6109b`, push edildi. Sıradaki: `wardrobe_items` migration + RLS + 50 parça trigger'ı + `wardrobe` bucket.
- **2026-10-19:** `supabase/migrations/20261019000000_create_wardrobe.sql` yazıldı: tablo (CHECK'ler: kategori, desen, `color_hex` regex, `seasons <@ array[...]`, `image_path` ilk klasör = `user_id`; `user_id default auth.uid()`, indeks), RLS 4 politika, `check_wardrobe_limit` BEFORE INSERT trigger'ı (`WARDROBE_LIMIT`), `wardrobe` bucket (gizli, sadece JPEG, 2 MB) + `storage.objects` select/insert/delete politikaları (`storage.foldername(name)[1] = auth.uid()`). TRD §4 güncellendi. SQL Editor'de elle çalıştırıldı (db push değil: ilk migration da elle çalıştırıldı, geçmiş tablosu boş) → Success; tablo görünüyor, `storage.buckets` sorgusu `public = false`, `storage.objects`'te 3 politika. Commit `58d95d7` (yerel, push yok).
- **2026-10-19:** `src/lib/imageResize.ts`: `resizeImage(file) → Blob` (tür + 15 MB kontrolü, `createImageBitmap` + `imageOrientation: 'from-image'`, uzun kenar ≤1024, beyaz arka plan, canvas → `toBlob('image/jpeg', 0.8)` Promise ile sarıldı; açılamayan biçim (HEIC) → Türkçe hata). `WardrobePage`'de **GEÇİCİ** deneme alanı (dosya seç → önce/sonra KB, önizleme, indir) — ekleme akışı yazılınca kaldırılacak. Build + lint hatasız. 2026-10-21: Nilay test etti — Claude'un ürettiği sahte GPS'li `gps-test.jpg` (Windows duvar kâğıdı + elle EXIF, 3840×2400) küçültülünce GPS silinmiş, boyut 1024×640. `accept="image/*"` seçim penceresinde zaten sadece fotoğraf gösteriyor (ilk savunma); tür kontrolü ikinci kilit.
- **2026-10-19:** Netlify kredisi %75 → `netlify.toml` `ignore` kuralı (#31), commit `5e8368c` push edildi. Netlify bu commit'i yayınladı — çünkü commit mesajının kendisi `[deploy]` içeriyordu (kural doğru çalıştı, Claude'un hatası). Karar #32: push yok, en sonda tek yayın. 

## Öğrenilen React / TS kavramları
> Bir kavram ilk kez kullanıldığında buraya 1 satırlık tanımıyla eklenir. Tekrar sormadan önce buraya bak.

| Kavram | Kısaca | İlk kullanıldığı yer |
|---|---|---|
| Component | Kendi HTML etiketini yazmak gibi; büyük harfle başlayan, ekrana ne çizileceğini döndüren fonksiyon | `src/App.tsx` |
| JSX | JavaScript içinde HTML'e benzeyen yazım; `class` yerine `className` | `src/App.tsx` |
| Props | Component'e dışarıdan verilen ayarlar (HTML'deki `src`, `alt` gibi) | `src/components/ColorSwatch.tsx` |
| `type` (TS) | Bir nesnenin hangi alanları ve türleri olacağını tanımlar; yanlış kullanımı derlemede yakalar | `ColorSwatchProps` |
| CSS Modules | `X.module.css` içindeki sınıflar sadece o component'e özel; `styles.sinifAdi` ile kullanılır | `ColorSwatch.module.css` |
| Routing (React Router 8) | Adres → sayfa tablosu: `<Routes>` içinde `<Route path element>`; `<BrowserRouter>` main.tsx'te sarar | `src/App.tsx` |
| `NavLink` / `Link` | `<a>` yerine; sayfayı yeniden yüklemeden adres değiştirir. NavLink aktif sayfayı bilir | `src/App.tsx` |
| Mobil öncelikli CSS | Önce telefon stili, sonra `@media (min-width: 768px)` içinde sadece değişenler | `NavBar.module.css` |
| Fonksiyonla `className` | NavLink `className`'e fonksiyon verilir; `{ isActive }` ile aktif sayfa sınıfı seçilir | `NavBar.tsx` → `linkClass` |
| Template literal | Ters tırnakla metin birleştirme: `` `${a} ${b}` `` | `NavBar.tsx` |
| State (`useState`) | Component'in hafızası: `const [x, setX] = useState(baslangic)`; `setX` çağrılınca ekran yenilenir | `SignupPage.tsx` |
| Olay (`onChange`, `onSubmit`) | Kullanıcı bir şey yapınca çalışan fonksiyon; `event.target.value` / `.checked` ile değer okunur | `SignupPage.tsx` |
| Kontrollü input | `value={x}` + `onChange={... setX(...)}`: kutunun içeriği state'te durur | `SignupPage.tsx` |
| `event.preventDefault()` | Formun sayfayı yenileme davranışını durdurur | `SignupPage.tsx` |
| `{koşul && <p>…</p>}` | Koşul doğruysa göster, değilse hiçbir şey çizme | `SignupPage.tsx` |
| `async` / `await` | İnternet isteği zaman alır; `await` "cevap gelene kadar bekle" der. `await` kullanan fonksiyon `async` olur | `SignupPage.tsx` → `handleSubmit` |
| Üç durum (yükleniyor/hata/başarılı) | Her istek için `isLoading`, `errorMessage`, sonuç state'i; buton istek sürerken pasif | `SignupPage.tsx` |
| Erken `return` | Component'te `if (isDone) return (...)` → koşula göre tamamen farklı ekran | `SignupPage.tsx` |
| `import.meta.env` | `.env.local`'deki `VITE_` ile başlayan değişkenleri okur | `supabaseClient.ts` |
| `useNavigate` | Kod içinden sayfa değiştirmek: `const navigate = useNavigate()` → `navigate('/kombin')`. Link'in tıklamasız hali | `LoginPage.tsx` |
| `useEffect` | "Component ekrana çıkınca şunu yap"; `[]` = sadece bir kez. Döndürülen fonksiyon = temizlik (dinlemeyi bırak) | `App.tsx` |
| `children` prop | Etiketlerin arasına yazılan içerik: `<RequireAuth><Sayfa /></RequireAuth>` | `RequireAuth.tsx` |
| Oturum (session) | Giriş sonrası tarayıcıda saklanan "ziyaretçi kartı"; `onAuthStateChange` değişince haber verir | `App.tsx` |
| `useState<Tip>` | State'in türünü belirtmek: `useState<Session \| null>(null)` | `App.tsx` |
| Ternary `a ? b : c` | Kısa if/else: koşul doğruysa b, değilse c | `App.tsx` routes |
| `onClick` | Butona tıklanınca çalışan olay; form dışı butonlarda `type="button"` | `ProfilePage.tsx` |
| RLS (SQL) | Her sorguya veritabanının eklediği `WHERE id = auth.uid()`; `using` = hangi satırlar, `with check` = değişiklik sonrası kontrol | `create_profiles.sql` |
| Trigger (SQL) | "Bu olay olunca şu fonksiyonu çalıştır"; yeni kullanıcı → profil satırı | `create_profiles.sql` |
| Supabase'den okuma | `supabase.from('tablo').select('sütunlar').single()` = SQL'deki `SELECT sütunlar FROM tablo` (+ RLS'nin WHERE'i); `.single()` tek satır bekler | `HomeRedirect.tsx` |
| Birleşim tipi (TS) | `type Gender = 'female' \| 'male' \| 'unspecified'`: sadece bu değerlerden biri olabilir (SQL'deki CHECK gibi) | `src/types.ts` |
| Listeyi `.map` ile çizmek | Diziden JSX üretmek (R'deki `lapply` gibi); her öğeye benzersiz `key` verilir | `OnboardingPage.tsx` |
| `fetch` | Tarayıcıdan bir adrese istek atıp cevabı almak; `await response.json()` ile veriye çevrilir | `src/lib/geocoding.ts` |
| Bekletme (debounce) | `useEffect` içinde `setTimeout`; metin tekrar değişirse temizlik fonksiyonu `clearTimeout` ile eski aramayı iptal eder. Her harfte değil, yazma bitince 1 istek | `OnboardingPage.tsx` |
| `try / catch / finally` | `try` dene, hata çıkarsa `catch` yakala, her durumda `finally` çalışır | `OnboardingPage.tsx` |
| Supabase'e yazma | `.from('profiles').update({ sütun: değer }).eq('id', userId)` = `UPDATE profiles SET ... WHERE id = ...`; RLS yine de sadece kendi satırına izin verir | `OnboardingPage.tsx` |
| `Record<Anahtar, Değer>` (TS) | Anahtar → değer sözlüğü; R'deki isimli liste gibi: `{ veins: 'green' }` | `src/types.ts` → `ColorAnswers` |
| Saf fonksiyon | Aynı girdiye hep aynı çıktı; internete, ekrana, veritabanına dokunmaz → test etmesi kolay | `colorScoring.ts` |
| Vitest testi | `it('ne test ediliyor', () => { expect(gerçek).toBe(beklenen) })`; `npm test` hepsini çalıştırır. `toEqual` nesneleri alan alan karşılaştırır | `colorScoring.test.ts` |
| `.find` | Dizide koşula uyan ilk elemanı bulur, yoksa `undefined` | `colorScoring.ts` |
| Yayma (spread) `{ ...nesne, [anahtar]: değer }` | Nesneyi kopyalayıp bir alanı ekler/değiştirir. State asla doğrudan değiştirilmez, kopyası verilir; React değişikliği ancak yeni nesneyle fark eder | `ColorAnalysisPage.tsx` → `handleAnswer` |
| `?.` (optional chaining) | Soldaki değer `undefined` ise hata vermeden `undefined` döner: `selectedOption?.label` | `ColorAnalysisPage.tsx` |
| `.slice(baş, son)` | Dizinin bir parçasını kopyalar (son hariç): ilk N soru | `ColorAnalysisPage.tsx` |
| Türetilmiş değer | Başka state'ten hesaplanabilen şeyi ayrı state yapma; her çizimde yeniden hesapla (`result = scoreColorAnswers(answers)`) | `ColorAnalysisPage.tsx` |
| `setX` hemen değiştirmez | `setAnswers(yeni)` sonrası aynı fonksiyonda `answers` hâlâ eski değerdir; yeni değeri bir değişkende tut (`newAnswers`) ve onu kullan | `ColorAnalysisPage.tsx` → `handleAnswer` |
| Edge Function | Supabase sunucusunda çalışan küçük fonksiyon (Deno + TS); "garson": gizli anahtarla Gemini'ye o gider, tarayıcı anahtarı hiç görmez | `supabase/functions/color-explanation` |
| Secret | Sadece Edge Function'ların okuyabildiği ayar: `Deno.env.get('GEMINI_API_KEY')`; listede bile sadece özeti görünür | `_shared/gemini.ts` |
| CORS | Tarayıcı başka adresteki sunucuya istek atmadan önce `OPTIONS` ile izin sorar; sunucu `Access-Control-Allow-*` başlıklarıyla izin verir | `_shared/http.ts` |
| `unknown` (TS) | "Ne geldiği belli değil": kullanmadan önce `typeof` ile kontrol etmek zorunlu. Dışarıdan (AI, tarayıcı) gelen veri için | `askGeminiJson` |
| Storage politikası (SQL) | Yüklenen dosyalar da `storage.objects` tablosunda satırdır; RLS aynı mantıkla çalışır. `storage.foldername(name)[1]` = yolun ilk klasörü → kullanıcının id'si olmalı | `create_wardrobe.sql` |
| Canvas | Tarayıcıdaki çizim tuvali; fotoğrafı üzerine çizip yeniden kaydetmek sadece pikselleri alır, EXIF (GPS, tarih, telefon modeli) kopyalanmaz — fotokopi gibi | `imageResize.ts` |
| Blob / `URL.createObjectURL` | Blob = tarayıcı belleğindeki dosya. `createObjectURL` ona geçici bir adres verir → `<img src>` veya indirme linkinde kullanılır | `WardrobePage.tsx` (geçici) |
| `new Promise(...)` ile sarmak | Eski usul "bitince şu fonksiyonu çağır" (callback) API'lerini `await` edilebilir yapmak: `resolve(sonuç)` / `reject(hata)` | `imageResize.ts` → `toBlob` |
| İskelet (skeleton) | Veri gelene kadar, gelecek içeriğin yerinde yanıp sönen gri kutular; sayfa zıplamaz, "bir şey geliyor" hissi verir | `ColorAnalysisPage.module.css` → `.skeleton` |
| Effect iki kez çalışır (geliştirme) | React geliştirme modunda (StrictMode) effect'i bilerek iki kez çalıştırır; `isCancelled` ile ilkinin sonucu yok sayılır, yoksa AI'a çift istek gider | `ColorAnalysisPage.tsx` |
| `{ }` JSX içinde | JavaScript değeri yazmak için kapı: `{name}`, `style={{ ... }}` | `ColorSwatch.tsx` |

## Dikkat / öğrenilen dersler
- 2026-10-19: Netlify ücretsiz planı kredi tabanlı; her deploy kredi harcar. Kredi bitince site durabilir → sadece `[deploy]` mesajlı commit'ler yayınlanır (#31). **Commit mesajında `[deploy]` yazısı, yayın istenmiyorsa hiçbir şekilde geçmemeli** (kuralı anlatırken bile — 5e8368c bu yüzden yayınlandı). Demo öncesi kalan krediyi kontrol et.
- Supabase ücretsiz projesi 1 hafta kullanılmazsa duraklar → demo öncesi kontrol.
- Netlify'da AI agent, "Upgrade to protect" (Pro) gibi ücretli/gereksiz özellikler var → kullanmıyoruz.
- `localhost` = "bu bilgisayar". Localhost'tan yapılan kaydın doğrulama linki telefonda açılmaz; bilgisayarda tıkla (canlı sitede sorun yok).
- 2026-10-14: C: diski tamamen doldu (0 MB, yazma hatası). npm önbelleği + Temp silindi → ~1 GB boşaldı. Disk dolarsa npm/git bozulabilir; boş alanı kontrol et.
- 2026-10-19: Disk yine doldu (`npm install` sırasında 0 MB). npm önbelleği temizlendi; Vitest sonrası ~240 MB boş. Disk dolu iken npm yanıltıcı "ERESOLVE / vite@undefined" hatası verdi — sürüm sorunu değildi. Nilay'ın bilgisayarda yer açması gerekiyor.
- `!` ile çalışan komutlar etkileşimli değil (non-TTY): tarayıcı/onay isteyen komutlar (ör. `supabase login`) Nilay'ın kendi terminalinde çalıştırılmalı.
- `!` ile komut çalıştırırken `!` mesajın en başında olmalı (önünde boş satır olursa komut çalışmaz).
