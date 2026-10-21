import { useEffect, useState } from 'react'
import AddItemFlow from '../components/AddItemFlow'
import WardrobeItemCard from '../components/WardrobeItemCard'
import { listWardrobeItems } from '../lib/wardrobe'
import { WARDROBE_LIMIT } from '../data/categories'
import type { WardrobeItem } from '../types'
import styles from './WardrobePage.module.css'

function WardrobePage() {
  const [items, setItems] = useState<WardrobeItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  // Bu sayı artınca liste yeniden yüklenir (useEffect bağımlılığı)
  const [reloadKey, setReloadKey] = useState(0)

  // Ekleme kutusu açık mı?
  const [isAdding, setIsAdding] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Açılışta ve reloadKey her değiştiğinde parçaları yükle
  useEffect(() => {
    let isCancelled = false

    async function loadItems() {
      try {
        const loadedItems = await listWardrobeItems()
        if (!isCancelled) {
          setItems(loadedItems)
          setLoadError('')
        }
      } catch (error) {
        if (!isCancelled) {
          setLoadError(error instanceof Error ? error.message : 'Gardırobun yüklenemedi.')
        }
      } finally {
        if (!isCancelled) setIsLoading(false)
      }
    }

    loadItems()
    return () => {
      isCancelled = true
    }
  }, [reloadKey])

  const isFull = items.length >= WARDROBE_LIMIT // türetilmiş değer

  function handleSaved() {
    setIsAdding(false)
    setSuccessMessage('Parça gardırobuna eklendi ✓')
    setReloadKey(reloadKey + 1) // listeyi yenile
  }

  function handleStartAdding() {
    setSuccessMessage('')
    setIsAdding(true)
  }

  if (isLoading) {
    return <p>Yükleniyor…</p>
  }

  if (loadError) {
    return <p className={styles.error}>{loadError}</p>
  }

  return (
    <section>
      <h1>Gardırobum</h1>
      <p className={styles.counter}>
        {items.length} / {WARDROBE_LIMIT} parça
      </p>

      {successMessage && <p className={styles.success}>{successMessage}</p>}

      {isAdding ? (
        <AddItemFlow onCancel={() => setIsAdding(false)} onSaved={handleSaved} />
      ) : (
        <>
          <button
            type="button"
            className={styles.addButton}
            onClick={handleStartAdding}
            disabled={isFull}
          >
            ＋ Parça ekle
          </button>
          {isFull && (
            <p className={styles.hint}>Gardırobun dolu (50/50). Yeni parça için birini sil.</p>
          )}
        </>
      )}

      {items.length === 0 && !isAdding && (
        <p className={styles.empty}>Gardırobun henüz boş. İlk parçanı ekleyerek başla!</p>
      )}

      <div className={styles.grid}>
        {items.map((item) => (
          <WardrobeItemCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  )
}

export default WardrobePage
