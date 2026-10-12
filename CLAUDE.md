# CLAUDE.md — MyStyleTone

Yapay zeka destekli kişisel stil asistanı (staj MVP'si). Bu dosya Claude için çalışma talimatıdır.

## Önce oku
- @MEMORY.md — kararlar, ilerleme, öğrenilen kavramlar (her oturumda)
- `INTENT.md` — neden ve kapsam (VAR / YOK listesi)
- `DESIGN.md` — ekranlar ve görsel stil
- `TRD.md` — mimari, veri modeli, Edge Function sözleşmeleri
- `ROADMAP.md` — haftalık plan; şu anki haftanın görevleri
- `.claude/rules/` — ayrıntılı kurallar (öğretme, KVKK, kapsam, kod stili)

## Geliştirici hakkında
- React ve backend'e **yeni başlıyor**; HTML/CSS, SQL, R ve biraz C biliyor.
- Kodu **birlikte** yazıyoruz. Öğretme kuralları: `.claude/rules/teaching.md`.
- İletişim dili: **Türkçe**.

## Yığın (özet)
React + Vite + TypeScript · React Router · CSS Modules · Supabase (Postgres, Auth, Storage, Edge Functions — Frankfurt) · Gemini (ücretsiz katman) · Open-Meteo · Vitest · Netlify

## Komutlar
> Proje iskeleti kurulunca doğrulanıp güncellenecek.
- `npm run dev` — geliştirme sunucusu
- `npm run build` — derleme (TypeScript hatalarını da yakalar)
- `npm test` — Vitest

## Değişmez kurallar
1. **Ücretli hiçbir servis, paket veya plan önerme.**
2. **Kapsam dışı özellik ekleme** (`INTENT.md` → YOK listesi). Fikir gelirse kullanıcıya sor, kendiliğinden yapma.
3. **Gizli anahtarlar** (Gemini, service_role) asla `src/` içine, tarayıcı koduna veya git'e girmez.
4. **KVKK kuralları** her özellikte geçerlidir: `.claude/rules/kvkk-privacy.md`.
5. Gemini çağrısı sadece `supabase/functions/_shared/gemini.ts` üzerinden yapılır.
6. Git: commit ve push **sadece kullanıcı isteyince**. Komutları açıklayarak çalıştır.
7. Bir karar değişirse `MEMORY.md` karar kaydını güncelle; ROADMAP görevi bitince işaretle.
