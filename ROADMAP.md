# ROADMAP — MyStyleTone

> Haftalık plan. Her hafta sonunda **çalışan bir şey** olmalı.
> ☐ = yapılacak · ☑ = bitti. Bir görev bitince işaretle ve `MEMORY.md` ilerleme bölümünü güncelle.

**Başlangıç:** 12 Ekim 2026 (Pzt) · **Özellikler bitiş:** 13 Kasım · **Teslim:** 16–18 Kasım (kesin)

---

## Hafta 1 — 12–18 Ekim · Kurulum ve React temelleri
Hedef: Boş sayfalar arasında gezilebilen, internette yayında olan bir site.
- ☐ VS Code kur (yoksa), Git'e isim/e-posta tanıt
- ☑ Vite + React + TypeScript projesini oluştur, `npm run dev` ile aç
- ☑ **React kavramları:** component, JSX, props — basit bir `ColorSwatch` component'i yaz
- ☑ React Router ile sayfa iskeletleri: Giriş, Kayıt, Gizlilik, Başlangıç, Renk analizi, Kombin, Gardırop, Profil
- ☑ `global.css`: renk değişkenleri, temel yazı ve boşluklar; mobil alt menü
- ☑ İlk git commit'i (birlikte, adım adım)
- ☑ GitHub'a yükle (birlikte) — private depo
- ☑ Netlify'a bağla → canlı link: https://mystyletone.netlify.app
- ☑ Supabase hesabı aç, **Frankfurt** bölgesinde proje oluştur (`.env.local` + `.env.example`)
- ☑ Google AI Studio'dan Gemini API anahtarı al (sadece Supabase secrets'a koyulacak!)

## Hafta 2 — 19–25 Ekim · Hesap, profil, renk analizi soruları
Hedef: Kayıt olup soruları cevaplayabilen ve mevsimini gören kullanıcı.
- ☑ SQL migration: `profiles` tablosu + RLS
- ☑ **React kavramları:** state (`useState`), olaylar (onClick/onChange), form kontrolü
- ☑ Kayıt sayfası: e-posta, şifre, 3 onay kutusu (18+, aydınlatma, yurt dışı aktarım)
- ☑ Giriş / çıkış, oturum kontrolü, giriş sonrası yönlendirme kuralları
- ☑ Aydınlatma metni sayfası (taslak — `kvkk-privacy` kuralındaki başlıklarla)
- ☑ Başlangıç sayfası: cinsiyet + şehir arama (Open-Meteo geocoding) → `profiles`'a kaydet
- ☑ `colorQuestions.ts`, `palettes.ts`, `colorScoring.ts` + **Vitest testleri**
- ☑ Renk analizi sohbet ekranı (sorular, ilerleme, geri dönme) → sonuç ekranı (palet)

## Hafta 3 — 26 Ekim – 1 Kasım · İlk AI + Gardırop
Hedef: AI'ın yazdığı renk açıklaması + fotoğraf yüklenip etiketlenen gardırop.
- ☑ **React kavramları:** `useEffect`, veri çekme, yükleniyor/hata durumları
- ☑ İlk Edge Function: `_shared/gemini.ts` + `color-explanation` → sonuç ekranında göster
- ☑ SQL migration: `wardrobe_items` + RLS + 50 parça trigger'ı; `wardrobe` bucket + politikalar
- ☑ `imageResize.ts` (küçült + EXIF temizle) — EXIF'in silindiğini bir GPS'li fotoğrafla doğrula
- ☑ `tag-item` fonksiyonu
- ☑ Gardırop: parça ekleme akışı (yüz uyarısı → etiketleme → düzenle → kaydet)
- ☑ Gardırop listesi (signed URL), kategori filtresi, sayaç, silme (fotoğrafla birlikte)

## Hafta 4 — 2–8 Kasım · Kombin önerisi (genel)
Hedef: Fotoğraf + ortam + hava → kombin kartı.
- ☑ `_shared/weather.ts` (Open-Meteo + hava kodu → Türkçe)
- ☑ `suggest-outfit` — **önce sadece genel öneri** (gardırop eşleştirmesi yok)
- ☑ Kombin oluştur ekranı: fotoğraf yükle / ortam chip'leri / hava kutusu
- ☑ `OutfitCard` component'i (renk kutucukları, bağlam satırı, neden, hava notu)
- ☑ Tek seferlik fotoğrafın **kaydedilmediğini** doğrula (Storage + tablo boş kalmalı)
- ☑ "＋ Gardıroba ekle" butonu (tek seferlik fotoğrafı ekleme akışına sokar)

## Hafta 5 — 9–13 Kasım · Gardırop eşleştirme + KVKK tamamlama
Hedef: Tüm MVP özellikleri bitmiş.
- ☑ `suggest-outfit`: gardırop etiketlerini ekle, `wardrobe_item_id` doğrulaması, kartta kendi fotoğrafı
- ☑ "Gardıroptan seç" ile başlangıç parçası
- ☑ Profil sayfası: cinsiyet/şehir değiştir, renk analizini yenile
- ☑ `delete-account` fonksiyonu + "Hesabımı sil" akışı — silindikten sonra Storage ve tabloları kontrol et
- ☑ `kvkk-privacy` kuralındaki kontrol listesinin tamamını tek tek doğrula
- ◐ Mobil görünüm turu (gerçek telefonda) — 2026-10-26 Chrome telefon görünümünde (iPhone SE + büyük ekran) sorun yok; **gerçek telefonda kamera testi kaldı** (ev Wi-Fi veya hotspot)

## Hafta 6 — 27 Ekim – 13 Kasım · Cila, test, demo (teslim 16 Kasım haftası olduğu için öne çekildi)
- ☑ Hata ve boş durum mesajlarını gözden geçir
- ☑ Görsel bütünlük turu: logo / site başlığı, tutarlı başlık boyutları ve boşluklar, gerekirse ücretsiz bir Google yazı tipi
- ☑ ~~SMTP~~ → SMTP yok (karar #36): test kullanıcıları kayıttan sonra SQL Editor'de elle onaylanır: `update auth.users set email_confirmed_at = now() where email = '...';` — onlara önceden "mail gelmeyecek" denir
- ☑ ~~Kombin modları (karar #38): "👕 Gardırobumdan" (varsayılan) / "🛍️ Alışveriş ilhamı" (gardıroba bakmaz, genel parçalar + "🔎 İnternette ara" linki)~~ → 1 Aralık: Alışveriş ilhamı kaldırıldı (karar #60)
- ☑ AI'ı öne çıkarma (karar #40): (3) parça eklerken palet yorumu · (1) kombini kendi cümlenle iste · (2) kartla sohbet: ince ayar
- ☐ Canlıya alma: `git push` + `[deploy]` commit'i (test kullanıcıları localhost'u açamaz, canlı site gerekir)
- ☐ 2–3 test kullanıcısıyla deneme; geri bildirimleri düzelt
- ☑ Demo hesabı + örnek gardırop hazırla (kendi kıyafet fotoğrafların, yüzsüz) — 2026-11-23: Nilay'ın hesabı (Kış), 16 parça
- ☑ Gardırop analizi (karar #54): AI'sız palet uyarısı + "Gardırobumu analiz et" (1 AI isteği) — 2026-11-24
- ☐ Demo'dan 1 gün önce: Supabase projesi aktif mi? Gemini limiti dolmuş mu? Netlify kredisi yetiyor mu, son sürüm yayında mı?
- ☐ Kısa sunum: problem → akış → mimari → KVKK önlemleri → öğrendiklerim
- ☑ README.md (kurulum adımları)

## Hafta 7 — 16–18 Kasım · Teslim
- ☐ Demo öncesi kontrol listesi (Hafta 6'daki madde) → sunum 🎉

## Zaman kalırsa
- ☐ Google ile giriş

## Kapsam dışı (bu MVP'de yapılmayacak)
`INTENT.md` → "MVP kapsamı — YOK" listesine bak. Yeni bir fikir gelirse önce oraya bakılır.
