import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabaseClient'
import styles from '../styles/AuthForm.module.css'

function SignupPage() {
  // Formun hafızası: her alan için bir state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isAdult, setIsAdult] = useState(false)
  const [hasReadNotice, setHasReadNotice] = useState(false)
  const [hasTransferConsent, setHasTransferConsent] = useState(false)

  // İsteğin üç durumu: yükleniyor / hata / başarılı
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isDone, setIsDone] = useState(false)

  // Üç kutu işaretli değilse veya istek sürüyorsa buton pasif kalır
  const canSubmit = isAdult && hasReadNotice && hasTransferConsent && !isLoading

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault() // tarayıcının sayfayı yenilemesini engeller
    setIsLoading(true)
    setErrorMessage('')

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // Doğrulama e-postasındaki link bu adrese döner
        emailRedirectTo: `${window.location.origin}/giris`,
        // Onaylar trigger'a gider → profiles tablosuna zaman damgası yazılır
        data: {
          adult_confirmed: isAdult,
          privacy_notice_ack: hasReadNotice,
          transfer_consent: hasTransferConsent,
        },
      },
    })

    setIsLoading(false)

    if (error) {
      console.error('Kayıt hatası:', error.code, error.message)
      if (error.code === 'over_email_send_rate_limit') {
        setErrorMessage('Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.')
      } else if (error.code === 'weak_password') {
        setErrorMessage('Şifre çok zayıf. Daha uzun bir şifre dene.')
      } else {
        setErrorMessage('Kayıt yapılamadı. Bilgileri kontrol edip tekrar dene.')
      }
      return
    }

    setIsDone(true)
  }

  // Kayıt başarılıysa formun yerine bu mesaj görünür
  if (isDone) {
    return (
      <section className={styles.page}>
        <div className={styles.panel}>
          <h1>E-postanı kontrol et 📬</h1>
          <p>
            <strong>{email}</strong> adresine bir doğrulama linki gönderdik. Linke tıkladıktan sonra
            giriş yapabilirsin.
          </p>
          <p>E-posta birkaç dakika içinde gelmezse spam klasörüne bak.</p>
        </div>
      </section>
    )
  }

  return (
    <section className={styles.page}>
      <div className={styles.panel}>
        <h1>Kayıt ol</h1>
        <p className={styles.subtitle}>
          Birkaç soruyla renk tipini bul, kombinlerini ona göre kuralım.
        </p>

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
            Verilerimin yurt dışındaki sunuculara (Supabase — Almanya, Google Gemini — ABD,
            Google Gmail — ABD, Netlify — ABD, Open-Meteo — İsviçre) aktarılmasına açık rıza veriyorum.
          </label>

          <button type="submit" className={styles.button} disabled={!canSubmit}>
            {isLoading ? 'Kaydediliyor…' : 'Kayıt ol'}
          </button>

          {errorMessage && <p className={styles.error}>{errorMessage}</p>}
        </form>

        <p className={styles.switch}>
          Hesabın var mı? <Link to="/giris">Giriş yap</Link>
        </p>
      </div>
    </section>
  )
}

export default SignupPage
