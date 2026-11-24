import { useEffect, useState } from 'react'
import AddItemFlow from '../components/AddItemFlow'
import WardrobeItemCard from '../components/WardrobeItemCard'
import WardrobeAnalysisPanel from '../components/WardrobeAnalysisPanel'
import { deleteWardrobeItem, listWardrobeItems } from '../lib/wardrobe'
import { supabase } from '../lib/supabaseClient'
import { WARDROBE_LIMIT, categoryLabels } from '../data/categories'
import { palettes } from '../data/palettes'
import { checkWardrobePalette } from '../logic/paletteCheck'
import type { Season, WardrobeCategory, WardrobeItem } from '../types'
import styles from './WardrobePage.module.css'

// analyze-wardrobe ile aynı: daha az parçayla analiz anlamlı olmaz
const MIN_ITEMS_FOR_ANALYSIS = 3

function WardrobePage() {
  const [items, setItems] = useState<WardrobeItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  // Bu sayı artınca liste yeniden yüklenir (useEffect bağımlılığı)
  const [reloadKey, setReloadKey] = useState(0)

  // Ekleme kutusu açık mı?
  const [isAdding, setIsAdding] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Filtre: 'all' = Tümü
  const [selectedCategory, setSelectedCategory] = useState<WardrobeCategory | 'all'>('all')
  // Cinsiyet "Erkek" ise "Elbise" filtresi gizlenir (DESIGN.md §6)
  const [isMale, setIsMale] = useState(false)
  // Renk tipi: basit palet kontrolü için (renk analizi yapılmadıysa null → kontrol yok)
  const [season, setSeason] = useState<Season | null>(null)

  // Açılışta bir kez: profildeki cinsiyet ve renk tipi
  useEffect(() => {
    let isCancelled = false

    async function loadProfile() {
      const { data: profile, error } = await supabase.from('profiles').select('gender, season').single()
      if (error) {
        // Kritik değil: okunamazsa tüm filtreler görünür
        console.error('Profil okunamadı:', error.code, error.message)
        return
      }
      if (!isCancelled) {
        setIsMale(profile.gender === 'male')
        setSeason(profile.season)
      }
    }

    loadProfile()
    return () => {
      isCancelled = true
    }
  }, [])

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

  // Türetilmiş değerler: her çizimde eldeki listeden hesaplanır, veritabanına tekrar sorulmaz
  const isFull = items.length >= WARDROBE_LIMIT
  const filterOptions = (Object.keys(categoryLabels) as WardrobeCategory[]).filter(
    (category) => !(isMale && category === 'dress'),
  )
  const visibleItems =
    selectedCategory === 'all'
      ? items
      : items.filter((item) => item.category === selectedCategory)
  // Basit palet kontrolü (karar #54a): AI'sız, her çizimde eldeki renk kodlarından hesaplanır
  const paletteCheck =
    season !== null && items.length >= MIN_ITEMS_FOR_ANALYSIS
      ? checkWardrobePalette(
          items.map((item) => item.color_hex),
          palettes[season],
        )
      : null

  function handleSaved() {
    setIsAdding(false)
    setSuccessMessage('Parça gardırobuna eklendi ✓')
    setReloadKey(reloadKey + 1) // listeyi yenile
  }

  // Kart onaylayınca çağırır. Hata olursa fırlatır, kart mesajı kendisi gösterir.
  async function handleDelete(itemToDelete: WardrobeItem) {
    await deleteWardrobeItem(itemToDelete)
    // Veritabanına tekrar sormaya gerek yok: silineni listeden çıkar (yeni dizi!)
    setItems((currentItems) => currentItems.filter((item) => item.id !== itemToDelete.id))
    setSuccessMessage('')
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

      {/* Gardırop analizi (karar #54). key: parça sayısı değişince panel sıfırlanır → eski sonuç kalmaz */}
      {paletteCheck?.isLow && season !== null && !isAdding && (
        <p className={styles.paletteWarning}>
          <span aria-hidden="true">⚠</span> {paletteCheck.total} parçanın sadece {paletteCheck.nearCount} tanesi{' '}
          {palettes[season].name} paletine yakın görünüyor. Aşağıdaki analizle hangi parçaları nasıl kullanacağını ve
          neler ekleyebileceğini öğrenebilirsin.
        </p>
      )}

      {items.length >= MIN_ITEMS_FOR_ANALYSIS && !isAdding && (
        <WardrobeAnalysisPanel key={items.length} items={items} />
      )}

      {items.length === 0 && !isAdding && (
        <p className={styles.empty}>Gardırobun henüz boş. İlk parçanı ekleyerek başla!</p>
      )}

      {/* Kategori filtresi: sadece gardıropta parça varsa */}
      {items.length > 0 && (
        <div className={styles.filters}>
          <button
            type="button"
            className={styles.chip}
            aria-pressed={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
          >
            Tümü
          </button>
          {filterOptions.map((category) => (
            <button
              key={category}
              type="button"
              className={styles.chip}
              aria-pressed={selectedCategory === category}
              onClick={() => setSelectedCategory(category)}
            >
              {categoryLabels[category]}
            </button>
          ))}
        </div>
      )}

      {items.length > 0 && visibleItems.length === 0 && (
        <p className={styles.empty}>Bu kategoride henüz parça yok.</p>
      )}

      <div className={styles.grid}>
        {visibleItems.map((item) => (
          <WardrobeItemCard key={item.id} item={item} onDelete={() => handleDelete(item)} />
        ))}
      </div>
    </section>
  )
}

export default WardrobePage
