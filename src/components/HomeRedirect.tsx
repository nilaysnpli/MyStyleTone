import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { supabase } from '../lib/supabaseClient'

// Giriş yapmış kullanıcıyı profiline bakarak doğru sayfaya gönderir:
// başlangıç bilgisi yoksa /baslangic, mevsim yoksa /renk-analizi, ikisi de varsa /kombin
function HomeRedirect() {
  // Gidilecek adres; profil okunana kadar null
  const [targetPath, setTargetPath] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    async function decideTarget() {
      // RLS sayesinde sadece kendi satırımız gelir (WHERE id = auth.uid())
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('gender, city_name, season')
        .single()

      if (error) {
        console.error('Profil okunamadı:', error.code, error.message)
        setErrorMessage('Profil bilgilerin okunamadı. Sayfayı yenileyip tekrar dene.')
        return
      }

      if (!profile.gender || !profile.city_name) {
        setTargetPath('/baslangic')
      } else if (!profile.season) {
        setTargetPath('/renk-analizi')
      } else {
        setTargetPath('/kombin')
      }
    }

    decideTarget()
  }, [])

  if (errorMessage) {
    return <p>{errorMessage}</p>
  }

  if (!targetPath) {
    return <p>Yükleniyor…</p>
  }

  return <Navigate to={targetPath} replace />
}

export default HomeRedirect
