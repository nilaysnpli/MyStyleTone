// Hesabı ve tüm verileri kalıcı olarak siler (TRD §6, KVKK #8 — silme hakkı)
// Girdi: { confirmEmail } (kullanıcı onay için e-postasını yazar) → Çıktı: { ok: true }
// Sıra: önce Storage'daki fotoğraflar, sonra kullanıcı. Kullanıcı silinince profiles ve
// wardrobe_items satırları ON DELETE CASCADE ile kendiliğinden silinir (Storage CASCADE bilmez).
// service_role SADECE bu fonksiyonda kullanılır: kullanıcı silmek yönetici yetkisi ister.
// E-posta loglanmaz (KVKK).

import { createClient } from 'npm:@supabase/supabase-js@2'
import { getAuthUser } from '../_shared/auth.ts'
import { corsHeaders, errorResponse, jsonResponse } from '../_shared/http.ts'

const BUCKET = 'wardrobe'
const DELETE_ERROR = 'Hesabın şu an silinemedi. Biraz sonra tekrar dene.'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // 1) Kim? id token'dan gelir, istek gövdesinden DEĞİL: herkes sadece kendi hesabını silebilir
  const user = await getAuthUser(req)
  if (!user) {
    return errorResponse('UNAUTHORIZED', 'Lütfen tekrar giriş yap.', 401)
  }

  // 2) Onay: yazılan e-posta hesabın e-postasıyla aynı mı? (büyük/küçük harf ve boşluk önemsiz)
  let confirmEmail: unknown
  try {
    confirmEmail = (await req.json())?.confirmEmail
  } catch {
    return errorResponse('BAD_REQUEST', 'İstek okunamadı.', 400)
  }
  if (
    typeof confirmEmail !== 'string' ||
    !user.email ||
    confirmEmail.trim().toLowerCase() !== user.email.toLowerCase()
  ) {
    return errorResponse('EMAIL_MISMATCH', 'Yazdığın e-posta hesabınla eşleşmiyor.', 400)
  }

  // Yönetici bağlantısı: RLS'yi aşar → aşağıda SADECE bu kullanıcının klasörüne ve hesabına dokunuyoruz
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  })

  // 3) Fotoğraflar: wardrobe/{user_id}/ klasöründeki her şey (gardırop en fazla 50 parça)
  const { data: files, error: listError } = await admin.storage.from(BUCKET).list(user.id, { limit: 1000 })
  if (listError) {
    console.error('delete-account: dosyalar listelenemedi:', listError.message)
    return errorResponse('DELETE_ERROR', DELETE_ERROR, 500)
  }
  if (files.length > 0) {
    const paths = files.map((file) => `${user.id}/${file.name}`)
    const { error: removeError } = await admin.storage.from(BUCKET).remove(paths)
    if (removeError) {
      // Kullanıcıyı silmeden dur: tekrar denemek güvenli (yarım kalan fotoğraflar yine silinir)
      console.error('delete-account: dosyalar silinemedi:', removeError.message)
      return errorResponse('DELETE_ERROR', DELETE_ERROR, 500)
    }
  }

  // 4) Kullanıcı → profiles → wardrobe_items (CASCADE zinciri)
  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id)
  if (deleteError) {
    console.error('delete-account: kullanıcı silinemedi:', deleteError.message)
    return errorResponse('DELETE_ERROR', DELETE_ERROR, 500)
  }

  return jsonResponse({ ok: true })
})
