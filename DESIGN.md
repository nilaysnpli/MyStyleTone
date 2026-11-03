# DESIGN — MyStyleTone

> Kullanıcının **ne gördüğünü** anlatır: ekranlar, akışlar, görsel stil.
> Teknik ayrıntılar `TRD.md` dosyasında.

## Genel ilkeler
- **Mobil öncelikli:** önce telefon genişliği (~375px) tasarlanır, sonra masaüstüne genişletilir.
- **Sade, nötr arayüz:** renkli olan şey kullanıcının paleti ve kıyafetleridir, arayüz geri planda kalır.
- **Türkçe**, samimi ama abartısız bir dil ("sen" hitabı).
- Her AI işleminde **yükleniyor** durumu ve anlaşılır bir **hata mesajı** gösterilir
  (ör. "Şu an çok yoğunuz, bir dakika sonra tekrar dener misin?").

## Görsel stil
| Öğe | Değer |
|---|---|
| Arka plan | Kırık beyaz `#FAF8F5` |
| Metin | Koyu antrasit `#2B2B2B` |
| Vurgu (butonlar) | Yumuşak terrakota `#C8664B` |
| İkincil | Açık bej `#EDE6DD` |
| Yazı tipi | Metin: sistem yazı tipi (`system-ui`). Büyük başlıklar (`h1`, `h2`, site adı): **Playfair Display 600** (`@fontsource`, kendi sitemizden; Google'a istek yok). Form etiketi gibi küçük başlıklar sade yazı |
| Yazı boyutları | `--text-xs` 12 · `--text-sm` 14 · `--text-base` 16 · `--text-lg` 20 · `--text-xl` 26 (h1; geniş ekranda 32) |
| Logo | Askı (antrasit) + altında 3 yuvarlak: lacivert `#34466B`, kamel `#C19A6B`, gri `#9A9590`. `src/components/Logo.tsx` + `public/favicon.svg` (ikisi aynı tutulur). Giriş yapmışken geniş ekranda menüde, telefonda sayfanın üstünde; giriş yapmamışken her ekranda üstte (`SiteHeader`) |
| Köşeler | 12px yuvarlak |
| Boşluklar | 8px katları (8, 16, 24, 32) |

Bu renkler `src/styles/global.css` içinde CSS değişkeni olarak tanımlanır (ör. `--color-accent`).

## Sayfa haritası
```
/giris              Giriş
/kayit              Kayıt (18+ onayı, aydınlatma metni, yurt dışı aktarım rızası)
/gizlilik           Aydınlatma metni (giriş yapmadan da açılır)
/baslangic          Cinsiyet + şehir seçimi (kayıttan hemen sonra, bir kez)
/renk-analizi       Sohbet görünümünde sorular → sonuç
/kombin             Kombin oluştur (ana ekran)
/gardirop           Gardırop listesi + parça ekleme
/profil             Cinsiyet, şehir, renk analizini yenile, hesabı sil, çıkış
```

**Giriş sonrası yönlendirme:**
- Başlangıç bilgileri yoksa → `/baslangic`
- Renk analizi yoksa → `/renk-analizi`
- Diğer durumlarda → `/kombin`

**Alt menü (mobil) / üst menü (masaüstü):** Kombin · Gardırop · Profil

## Ekranlar

### 1. Kayıt
- E-posta, şifre
- ☐ 18 yaşından büyüğüm *(zorunlu)*
- ☐ [Aydınlatma metnini](/gizlilik) okudum *(zorunlu)*
- ☐ Verilerimin yurt dışındaki sunuculara (Supabase — Almanya, Google Gemini — ABD, Netlify — ABD, Open-Meteo — İsviçre) aktarılmasına açık rıza veriyorum *(zorunlu, **ayrı kutu**, başlangıçta işaretsiz)*
- Kutuların üçü de işaretlenmeden "Kayıt ol" butonu pasif kalır.

### 2. Başlangıç
- "Seni biraz tanıyalım"
- Cinsiyet: Kadın / Erkek / Belirtmek istemiyorum (büyük seçim kartları)
- Şehir: yazdıkça öneri gelen arama kutusu (ör. "İzm" → İzmir)
- Küçük not: "Bu bilgiler sadece öneri yapmak için kullanılır. Profilden değiştirebilirsin."

### 3. Renk analizi (sohbet görünümü)
- Soldan gelen "asistan" balonu soruyu sorar; altında seçenek butonları (chip) çıkar.
- Kullanıcı seçince cevabı sağda balon olarak görünür ve sıradaki soru gelir.
- Üstte ilerleme göstergesi: "3 / 8"
- Geri dönüp cevap değiştirme: "← Önceki soru" bağlantısı.
- **Sonuç ekranı:**
  - Büyük başlık: "Sen bir **Sonbahar**sın 🍂"
  - Yakışan renkler: 10–12 renk kutucuğu (renk + Türkçe adı)
  - Kaçınılacak renkler: 3–4 kutucuk (soluk görünümde)
  - AI açıklaması (2–4 cümle) — yüklenirken iskelet (skeleton) gösterilir
  - Buton: "Kombinlemek istediğin bir şey var mı? →" (`/kombin`'e gider)
- **Kayıtlı sonuç:** Daha önce analiz yapıldıysa `/renk-analizi` açılınca sorular yerine doğrudan kayıtlı sonuç (palet) gösterilir; altında "Renk analizini yeniden yap" butonu. Sayfaya Profil'deki "Renk paletim →" bağlantısıyla ulaşılır.

### 4. Kombin oluştur
```
┌──────────────────────────────┐
│ Kombin oluştur               │
│                              │
│ [👕 Gardırobumdan][🛍️ Alışveriş ilhamı]
│ Kombin önce kendi kıyafetlerinden kurulur.
│                              │
│ Başlangıç parçası (isteğe bağlı)
│ [📷 Fotoğraf yükle] [👕 Gardıroptan seç]
│   ⓘ Sadece kıyafeti çek, yüzün görünmesin.
│                              │
│ Ortam (isteğe bağlı)         │
│ (İş)(Okul)(Günlük)(Davet)(Spor)(Randevu)
│                              │
│ ☑ Hava durumunu dikkate al — İzmir, 18°C, yağmurlu
│                              │
│ [        Öner        ]       │
└──────────────────────────────┘
```
- **Mod seçici** (karar #38): "👕 Gardırobumdan" varsayılan. "🛍️ Alışveriş ilhamı" seçilince "Gardıroptan seç" gizlenir, gardıroptan seçilmiş parça ve eski kart temizlenir; fotoğraf kalabilir.
- Fotoğraf yüklenince küçük önizleme ve "✕ kaldır" görünür.
- Tek seferlik yüklenen fotoğrafın altında: **"＋ Gardıroba ekle"** butonu.
  Kullanıcı basmazsa fotoğraf hiçbir yere kaydedilmez.

### 5. Kombin kartı
```
┌─────────────────────────────────┐
│ Ofiste Rahat Şıklık             │  ← başlık (AI)
│ İzmir · 18°C · yağmurlu · İş     │  ← bağlam satırı
├─────────────────────────────────┤
│ [foto] Üst      Mavi gömlek      │  ← başlangıç parçası
│ [foto] Alt      Gri pantolonun   │  ← gardıroptan (kendi fotoğrafı)
│ [■]    Ayakkabı Taba loafer      │  ← genel öneri (renk kutucuğu)
│        Gardırobunda yok          │
│ [■]    Dış giyim Lacivert trençkot│
├─────────────────────────────────┤
│ Neden? Mavi ve taba, Sonbahar    │  ← kısa açıklama (AI)
│ paletinle uyumlu...               │
│ ☂ Yağmur var, su geçirmez ayakkabı│  ← hava notu (varsa)
└─────────────────────────────────┘
[ Yeni öneri iste ]
```
- Parça sırası sabit: Üst → Alt → Ayakkabı → Dış giyim → (Aksesuar).
- Gardıroptan gelen parça → kullanıcının fotoğrafı; genel parça → renk kutucuğu + "Gardırobunda yok" etiketi.
- **Alışveriş ilhamı** kartında genel parça: renk kutucuğu + "Alışveriş fikri" + **"🔎 İnternette ara"** (Google araması, yeni sekme).
- "Neden?": renk tipi + ortam + ortamın renk havası + paletine uyan trend renk (parçada varsa adıyla, yoksa küçük parça ipucu).
- Kart **kaydedilmez**; sayfadan çıkınca kaybolur.

### 6. Gardırop
- Üstte sayaç: "23 / 50 parça"
- Kategori filtresi (chip'ler): Tümü · Üst · Alt · Elbise · Ayakkabı · Dış giyim · Aksesuar
  - "Elbise" kategorisi cinsiyet Erkek ise gizlenir; diğer seçimlerde görünür.
- Izgara (mobilde 2, masaüstünde 4 sütun) fotoğraf kartları; altında kategori + renk.
- **Parça ekleme akışı:**
  1. Fotoğraf seç/çek → yüz uyarısı
  2. "Etiketleniyor…" (AI)
  3. AI'ın bulduğu etiketler düzenlenebilir formda gösterilir (kategori, renk, desen, mevsim)
  4. "Kaydet" → gardıroba eklenir
- Silme: kart üzerinde ⋯ → "Sil" → onay penceresi ("Fotoğraf da kalıcı olarak silinecek").
- Limit dolunca ekleme butonu pasif olur: "Gardırobun dolu (50/50). Yeni parça için birini sil."

### 7. Profil
- Cinsiyet ve şehir değiştirme
- "Renk paletim →" (`/renk-analizi`: kayıtlı sonuç + "Renk analizini yeniden yap")
- "Aydınlatma metni" bağlantısı
- "Çıkış yap"
- **Tehlikeli alan:** "Hesabımı ve tüm verilerimi sil" → onay penceresinde e-postayı yazdırma → kalıcı silme

## Boş durumlar
- Gardırop boş: "Gardırobun henüz boş. İlk parçanı ekleyerek başla!" + buton
- Kombinde başlangıç parçası yok ve gardırop boş: öneri yine çalışır, tüm parçalar genel öneri olur.
