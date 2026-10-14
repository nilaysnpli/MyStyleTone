import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router'
import styles from './SignupPage.module.css'

function SignupPage() {
  // Formun hafızası: her alan için bir state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isAdult, setIsAdult] = useState(false)
  const [hasReadNotice, setHasReadNotice] = useState(false)
  const [hasTransferConsent, setHasTransferConsent] = useState(false)
  const [message, setMessage] = useState('')

  // Üç kutu da işaretli değilse buton pasif kalır
  const canSubmit = isAdult && hasReadNotice && hasTransferConsent

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault() // tarayıcının sayfayı yenilemesini engeller
    // Geçici: Supabase bağlantısını bir sonraki adımda ekleyeceğiz
    setMessage(`Form hazır: ${email} adresiyle kayıt denenecek.`)
  }

  return (
    <section>
      <h1>Kayıt ol</h1>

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
          Şifre (en az 6 karakter)
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>

        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={isAdult}
            onChange={(event) => setIsAdult(event.target.checked)}
          />
          18 yaşından büyüğüm.
        </label>

        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={hasReadNotice}
            onChange={(event) => setHasReadNotice(event.target.checked)}
          />
          <span>
            <Link to="/gizlilik" target="_blank">Aydınlatma metnini</Link> okudum.
          </span>
        </label>

        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={hasTransferConsent}
            onChange={(event) => setHasTransferConsent(event.target.checked)}
          />
          Verilerimin yurt dışındaki sunuculara (Supabase — Almanya, Google Gemini — ABD)
          aktarılmasına açık rıza veriyorum.
        </label>

        <button type="submit" className={styles.button} disabled={!canSubmit}>
          Kayıt ol
        </button>

        {message && <p className={styles.message}>{message}</p>}
      </form>

      <p>
        Hesabın var mı? <Link to="/giris">Giriş yap</Link>
      </p>
    </section>
  )
}

export default SignupPage
