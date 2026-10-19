import { useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabaseClient'
import styles from './ProfilePage.module.css'

function ProfilePage() {
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSignOut() {
    setIsSigningOut(true)
    setErrorMessage('')

    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Çıkış hatası:', error.code, error.message)
      setErrorMessage('Çıkış yapılamadı. Tekrar dene.')
      setIsSigningOut(false)
    }
    // Başarılıysa bir şey yapmaya gerek yok: App oturumun bittiğini duyar,
    // RequireAuth da kullanıcıyı /giris'e gönderir.
  }

  return (
    <section>
      <h1>Profil</h1>
      <p>Cinsiyet, şehir ve hesap silme burada olacak.</p>

      <p>
        <Link to="/renk-analizi">Renk paletim →</Link>
      </p>

      <p>
        <Link to="/gizlilik">Aydınlatma metni</Link>
      </p>

      <button type="button" className={styles.signOutButton} onClick={handleSignOut} disabled={isSigningOut}>
        {isSigningOut ? 'Çıkış yapılıyor…' : 'Çıkış yap'}
      </button>

      {errorMessage && <p className={styles.error}>{errorMessage}</p>}
    </section>
  )
}

export default ProfilePage
