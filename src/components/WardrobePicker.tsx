import { useEffect, useState } from 'react'
import { listWardrobeItems } from '../lib/wardrobe'
import { categoryLabels } from '../data/categories'
import type { WardrobeItem } from '../types'
import styles from './WardrobePicker.module.css'

type WardrobePickerProps = {
  onSelect: (item: WardrobeItem) => void // bir parçaya basılınca
  onCancel: () => void
}

// Kombin ekranında "Gardıroptan seç": parçaları küçük kareler halinde gösterir, birini seçtirir
function WardrobePicker({ onSelect, onCancel }: WardrobePickerProps) {
  const [items, setItems] = useState<WardrobeItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  // Açılınca gardırobu yükle (fotoğraflar 1 saatlik linklerle gelir)
  useEffect(() => {
    let isCancelled = false
    async function loadItems() {
      try {
        const loadedItems = await listWardrobeItems()
        if (!isCancelled) setItems(loadedItems)
      } catch (error) {
        if (!isCancelled) setErrorMessage(error instanceof Error ? error.message : 'Gardırop yüklenemedi.')
      } finally {
        if (!isCancelled) setIsLoading(false)
      }
    }
    loadItems()
    return () => {
      isCancelled = true
    }
  }, [])

  return (
    <div className={styles.picker}>
      <p className={styles.title}>Kombinlemek istediğin parçayı seç:</p>

      {isLoading && <p className={styles.status}>Gardırop yükleniyor…</p>}
      {errorMessage && <p className={styles.error}>{errorMessage}</p>}
      {!isLoading && !errorMessage && items.length === 0 && (
        <p className={styles.status}>Gardırobun boş. Önce Gardırop sekmesinden parça ekle.</p>
      )}

      <div className={styles.grid}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={styles.item}
            onClick={() => onSelect(item)}
            aria-label={`${categoryLabels[item.category]}: ${item.description}`}
          >
            {item.imageUrl ? (
              <img src={item.imageUrl} alt="" className={styles.image} loading="lazy" />
            ) : (
              <div className={styles.image} style={{ backgroundColor: item.color_hex }} />
            )}
            <span className={styles.label}>{categoryLabels[item.category]}</span>
          </button>
        ))}
      </div>

      <button type="button" className={styles.cancelButton} onClick={onCancel}>
        Vazgeç
      </button>
    </div>
  )
}

export default WardrobePicker
