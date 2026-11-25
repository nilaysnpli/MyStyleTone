import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabaseClient'
import styles from '../styles/AuthForm.module.css'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsLoading(true)
    setErrorMessage('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    setIsLoading(false)

    if (error) {
      console.error('Giriş hatası:', error.code, error.message)
      if (error.code === 'invalid_credentials') {
        setErrorMessage('E-posta veya şifre hatalı.')
      } else if (error.code === 'email_not_confirmed') {
        setErrorMessage('Önce e-postana gelen doğrulama linkine tıklamalısın.')
      } else {
        setErrorMessage('Giriş yapılamadı. Biraz sonra tekrar dene.')
      }
      return
    }

    // Başarılı: burada yönlendirme yok. Oturum açılınca App, /giris yerine
    // ana adrese (/) gönderir; HomeRedirect profile bakıp doğru sayfayı seçer.
  }

  return (
    <section className={styles.page}>
      <div className={styles.panel}>
        <h1>Giriş yap</h1>
        <p className={styles.subtitle}>Tekrar hoş geldin! Bugün ne giyeceğine birlikte bakalım.</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.field}>
            E-posta
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label className={styles.field}>
            Şifre
            <input
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          <button type="submit" className={styles.button} disabled={isLoading}>
            {isLoading ? 'Giriş yapılıyor…' : 'Giriş yap'}
          </button>

          {errorMessage && <p className={styles.error}>{errorMessage}</p>}
        </form>

        <p className={styles.switch}>
          Hesabın yok mu? <Link to="/kayit">Kayıt ol</Link>
        </p>
      </div>
    </section>
  )
}

export default LoginPage
