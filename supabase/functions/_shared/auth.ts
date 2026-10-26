// Giriş kontrolü TEK yerde: her Edge Function önce bunu çağırır.
import { createClient, type SupabaseClient, type User } from 'npm:@supabase/supabase-js@2'

// İstekteki token geçerliyse, o kullanıcı adına çalışan bir Supabase bağlantısı döndürür
// (bu bağlantıyla yapılan sorgularda RLS geçerlidir). Geçersizse null.
export async function getUserClient(req: Request): Promise<SupabaseClient | null> {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return null
  }

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authHeader } },
  })
  // Token'ı Supabase Auth'a sorarak doğrula
  const { error } = await supabase.auth.getUser()
  if (error) {
    return null
  }
  return supabase
}

// İstekteki token geçerliyse kullanıcının kendisini (id, e-posta) döndürür; geçersizse null.
// Kimin işlem yaptığı HER ZAMAN buradan alınır, istek gövdesinden değil (gövdeyi herkes yazabilir).
export async function getAuthUser(req: Request): Promise<User | null> {
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return null
  }

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authHeader } },
  })
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    return null
  }
  return data.user
}
