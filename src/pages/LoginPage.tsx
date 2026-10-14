import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { supabase } from '../lib/supabaseClient'
import styles from '../styles/AuthForm.module.css'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // Kod içinden başka sayfaya geçmek için
  const navigate = useNavigate()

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

    // Geçici: başlangıç / renk analizi yönlendirme kuralları sonraki adımda
    navigate('/kombin')
  }

  return (
    <section>
      <h1>Giriş yap</h1>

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

      <p>
        Hesabın yok mu? <Link to="/kayit">Kayıt ol</Link>
      </p>
    </section>
  )
}

export default LoginPage
