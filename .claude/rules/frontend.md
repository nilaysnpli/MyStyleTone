---
paths:
  - "src/**"
---

# Frontend kuralları (React + TypeScript)

- **Fonksiyon component'leri** ve hook'lar (`useState`, `useEffect`). Class component yok.
- Dosya düzeni `TRD.md` §3'teki gibi: `pages/` sayfalar, `components/` tekrar kullanılanlar, `lib/` dış dünya bağlantıları, `logic/` saf fonksiyonlar, `data/` sabit listeler.
- **Supabase istemcisi** sadece `src/lib/supabaseClient.ts` içinde oluşturulur.
- **Edge Function çağrıları** sadece `src/lib/api.ts` üzerinden yapılır. Component içinde doğrudan `fetch` yapılmaz.
- TypeScript: `any` kullanma; ortak tipler `src/types.ts` içinde. Tipler `TRD.md`'deki sözleşmelerle aynı adları kullanır.
- Stil: her component'in yanında `Bilesen.module.css`; renkler ve boşluklar `global.css`'teki CSS değişkenlerinden gelir. Sabit renk kodu yazma (palet renkleri hariç).
- **Mobil öncelikli** CSS: önce dar ekran, sonra `@media (min-width: 768px)`.
- Kullanıcıya görünen tüm metinler **Türkçe**.
- Her asenkron işlemde üç durum: yükleniyor, hata (Türkçe mesaj), başarılı.
- AI isteği sürerken tetikleyen buton pasif olur.
- Saf mantık (`logic/`) için Vitest testi yaz. UI testi bu MVP'de zorunlu değil.
- Erişilebilirlik temel düzeyde: `<button>` kullan (tıklanan `<div>` değil), görsellerde `alt`, form alanlarında `<label>`.
