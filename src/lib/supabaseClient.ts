import { createClient } from '@supabase/supabase-js'

// Değerler .env.local dosyasından gelir (git'e girmez).
// Vite sadece VITE_ ile başlayan değişkenleri tarayıcı koduna verir.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Supabase ayarları eksik: .env.local dosyasını kontrol et.')
}

// Uygulamanın her yerinde bu tek bağlantı kullanılır
export const supabase = createClient(supabaseUrl, supabaseKey)
