import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { deleteAccount } from '../lib/api'
import styles from './DeleteAccountSection.module.css'

// Profil → "Tehlikeli alan": hesabı ve tüm verileri kalıcı olarak silme (KVKK #8)
// Kazara silmeyi önlemek için kullanıcı e-postasını aynen yazar; sunucu da ayrıca kontrol eder.
function DeleteAccountSection() {
  const [accountEmail, setAccountEmail] = useState('')
  const [isConfirming, setIsConfirming] = useState(false)
  const [typedEmail, setTypedEmail] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // E-posta tarayıcıdaki oturumdan gelir (internet isteği yok)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setAccountEmail(data.session?.user.email ?? '')
    })
  }, [])

  // Türetilmiş değer: yazılan e-posta doğru mu? (büyük/küçük harf ve boşluk önemsiz)
  const isEmailMatching =
    accountEmail !== '' && typedEmail.trim().toLowerCase() === accountEmail.toLowerCase()

  async function handleDelete() {
    setIsDeleting(true)
    setErrorMessage('')
    try {
      await deleteAccount(typedEmail)
      // Başarılı: oturum kapandı → App bunu duyar, RequireAuth kullanıcıyı /giris'e gönderir.
      // Bu component ekrandan kalkacağı için burada state değiştirmiyoruz.
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Hesabın silinemedi.')
      setIsDeleting(false)
    }
  }

  function handleCancel() {
    setIsConfirming(false)
    setTypedEmail('')
    setErrorMessage('')
  }

  return (
    <div className={styles.dangerZone}>
      <h2 className={styles.title}>Tehlikeli alan</h2>

      {!isConfirming ? (
        <button type="button" className={styles.openButton} onClick={() => setIsConfirming(true)}>
          Hesabımı ve tüm verilerimi sil
        </button>
      ) : (
        <div className={styles.confirm}>
          <p>
            <strong>Bu işlem geri alınamaz.</strong> Hesabın, profilin, renk analizin, gardırobundaki tüm
            parçalar ve fotoğrafları kalıcı olarak silinir.
          </p>

          <label className={styles.field}>
            Onaylamak için e-postanı yaz: <strong>{accountEmail}</strong>
            <input
              type="email"
              autoComplete="off"
              value={typedEmail}
              onChange={(event) => setTypedEmail(event.target.value)}
              disabled={isDeleting}
            />
          </label>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.deleteButton}
              onClick={handleDelete}
              disabled={!isEmailMatching || isDeleting}
            >
              {isDeleting ? 'Siliniyor…' : 'Kalıcı olarak sil'}
            </button>
            <button type="button" className={styles.cancelButton} onClick={handleCancel} disabled={isDeleting}>
              Vazgeç
            </button>
          </div>

          {errorMessage && <p className={styles.error}>{errorMessage}</p>}
        </div>
      )}
    </div>
  )
}

export default DeleteAccountSection
