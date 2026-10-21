// Giriş kontrolü TEK yerde: her Edge Function önce bunu çağırır.
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2'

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
