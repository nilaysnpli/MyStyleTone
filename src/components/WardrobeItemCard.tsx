import { useState } from 'react'
import { categoryLabels } from '../data/categories'
import { capitalizeFirst } from '../logic/text'
import type { WardrobeItem } from '../types'
import styles from './WardrobeItemCard.module.css'

type WardrobeItemCardProps = {
  item: WardrobeItem
  onDelete: () => Promise<void> // asıl silme işini sayfa yapar; hata olursa fırlatır
}

// Gardırop ızgarasındaki tek parça: fotoğraf + kategori + renk + (⋯ → sil)
function WardrobeItemCard({ item, onDelete }: WardrobeItemCardProps) {
  // Bu bilgiler sadece bu kartı ilgilendirir → kartın kendi state'i
  const [isConfirming, setIsConfirming] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleConfirmDelete() {
    setIsDeleting(true)
    setErrorMessage('')
    try {
      await onDelete() // başarılıysa sayfa kartı listeden kaldırır, bu component kapanır
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Parça silinemedi.')
      setIsDeleting(false)
    }
  }

  function handleCancel() {
    setIsConfirming(false)
    setErrorMessage('')
  }

  return (
    <article className={styles.card}>
      {item.imageUrl ? (
        <img src={item.imageUrl} alt={capitalizeFirst(item.description)} className={styles.image} loading="lazy" />
      ) : (
        // Fotoğraf linki alınamadıysa renk kutusu yer tutar
        <div className={styles.image} style={{ background: item.color_hex }} />
      )}

      <button
        type="button"
        className={styles.menuButton}
        aria-label={`${item.description} — seçenekler`}
        onClick={() => setIsConfirming(true)}
      >
        ⋯
      </button>

      <div className={styles.info}>
        <span className={styles.category}>{categoryLabels[item.category]}</span>
        <span className={styles.color}>
          <span className={styles.colorDot} style={{ background: item.color_hex }} />
          {capitalizeFirst(item.color_name)}
        </span>
      </div>

      {/* Onay katmanı: kartın üstünü kaplar */}
      {isConfirming && (
        <div className={styles.overlay} role="alertdialog" aria-label="Parçayı sil">
          <p className={styles.question}>Bu parça silinsin mi?</p>
          <p className={styles.note}>Fotoğraf da kalıcı olarak silinecek.</p>
          {errorMessage && <p className={styles.error}>{errorMessage}</p>}
          <button
            type="button"
            className={styles.deleteButton}
            onClick={handleConfirmDelete}
            disabled={isDeleting}
          >
            {isDeleting ? 'Siliniyor…' : 'Sil'}
          </button>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={handleCancel}
            disabled={isDeleting}
          >
            Vazgeç
          </button>
        </div>
      )}
    </article>
  )
}

export default WardrobeItemCard
