---
paths:
  - "supabase/**"
---

# Supabase ve Edge Function kuralları

## Veritabanı
- Şema değişikliği sadece `supabase/migrations/` altında yeni bir SQL dosyasıyla yapılır. Eski migration düzenlenmez.
- Her yeni tabloda: `enable row level security` + açık politika. RLS'siz tablo yok.
- Kullanıcıya bağlı her tablo `auth.users` / `profiles` üzerinden **ON DELETE CASCADE** ile bağlanır (hesap silme için).
- Sabit değer kümeleri (cinsiyet, kategori, mevsim) için `CHECK` kısıtı.
- SQL'i açıklarken geliştiricinin SQL bilgisine bağla.

## Edge Functions
- Dil: TypeScript (Deno).
- Her fonksiyon önce kullanıcı token'ını doğrular. Kullanıcı verisini **kullanıcının token'ıyla** okur, böylece RLS geçerli olur.
- `service_role` sadece `delete-account` içinde kullanılır.
- Gemini çağrısı sadece `_shared/gemini.ts` üzerinden; model adı `GEMINI_MODEL` ortam değişkeninden okunur.
- Gemini'den **yapılandırılmış JSON** iste (JSON şeması ile) ve dönen veriyi kullanmadan önce doğrula (alanlar var mı, enum değerleri geçerli mi).
- Hata biçimi: `{ error: { code, message } }`; `message` Türkçe. Gemini 429 → `RATE_LIMIT`.
- Fotoğraf/base64, e-posta veya tam AI yanıtı **loglanmaz**.
- Tek seferlik fotoğraf hiçbir yere yazılmaz (bkz. `kvkk-privacy.md` #6).
