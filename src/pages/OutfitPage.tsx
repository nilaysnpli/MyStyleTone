import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { suggestOutfit } from '../lib/api'
import { resizeImage } from '../lib/imageResize'
import AddItemFlow from '../components/AddItemFlow'
import OutfitCard from '../components/OutfitCard'
import { occasionLabels } from '../data/categories'
import type { Occasion, OutfitSuggestion } from '../types'
import styles from './OutfitPage.module.css'

function OutfitPage() {
  const [selectedOccasion, setSelectedOccasion] = useState<Occasion | null>(null)
  const [useWeather, setUseWeather] = useState(true)
  const [cityName, setCityName] = useState<string | null>(null)

  // Tek seferlik başlangıç fotoğrafı: sadece tarayıcı belleğinde durur, hiçbir yere kaydedilmez
  const [startImage, setStartImage] = useState<Blob | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [isPreparingImage, setIsPreparingImage] = useState(false)
  // "＋ Gardıroba ekle": sadece kullanıcı basarsa fotoğraf kaydedilir (KVKK #6)
  const [isAddingToWardrobe, setIsAddingToWardrobe] = useState(false)
  const [isSavedToWardrobe, setIsSavedToWardrobe] = useState(false)

  const [isSuggesting, setIsSuggesting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [suggestion, setSuggestion] = useState<OutfitSuggestion | null>(null)

  // Açılışta şehir adını oku (hava kutusunun yanında göstermek için)
  useEffect(() => {
    let isCancelled = false
    async function loadCity() {
      const { data } = await supabase.from('profiles').select('city_name').single()
      if (!isCancelled) {
        setCityName(data?.city_name ?? null)
      }
    }
    loadCity()
    return () => {
      isCancelled = true
    }
  }, [])

  // Önizleme adresi değişince (ya da sayfadan çıkınca) eskisini bellekten sil
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // aynı dosya tekrar seçilirse de onChange çalışsın
    if (!file) return

    setErrorMessage('')
    setIsPreparingImage(true)
    try {
      // KVKK: ham dosya asla gönderilmez; önce küçült + EXIF'i sil
      const resized = await resizeImage(file)
      setSuggestion(null) // eski kart eski fotoğrafa göreydi
      setIsSavedToWardrobe(false) // yeni fotoğraf henüz gardıropta değil
      setStartImage(resized)
      setPreviewUrl(URL.createObjectURL(resized))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Fotoğraf açılamadı.')
    } finally {
      setIsPreparingImage(false)
    }
  }

  function handleRemoveImage() {
    setSuggestion(null) // kart artık olmayan fotoğrafa göre kurulmuştu
    setIsSavedToWardrobe(false)
    setStartImage(null)
    setPreviewUrl('') // effect'in temizliği eski adresi bellekten siler
  }

  // Seçili chip'e tekrar basınca seçim kalkar (ortam isteğe bağlı)
  function handleOccasionClick(occasion: Occasion) {
    setSelectedOccasion(selectedOccasion === occasion ? null : occasion)
  }

  async function handleSuggest() {
    setIsSuggesting(true)
    setErrorMessage('')
    try {
      const result = await suggestOutfit({ occasion: selectedOccasion, useWeather, startImage })
      setSuggestion(result)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Bir şeyler ters gitti.')
    } finally {
      setIsSuggesting(false)
    }
  }

  // Object.keys → ['work', 'school', ...]; sözlükteki sırayla chip'ler
  const occasions = Object.keys(occasionLabels) as Occasion[]

  return (
    <section>
      <h1>Kombin oluştur</h1>

      <h2 className={styles.label}>Başlangıç parçası (isteğe bağlı)</h2>
      {startImage && previewUrl && isAddingToWardrobe ? (
        // Aynı fotoğrafla gardırop ekleme akışı: seçme adımı atlanır, etiketleme başlar
        <AddItemFlow
          initialImage={startImage}
          onCancel={() => setIsAddingToWardrobe(false)}
          onSaved={() => {
            setIsAddingToWardrobe(false)
            setIsSavedToWardrobe(true)
          }}
        />
      ) : startImage && previewUrl ? (
        <div className={styles.startItem}>
          <img src={previewUrl} alt="Başlangıç parçası" className={styles.preview} />
          <div className={styles.startActions}>
            {isSavedToWardrobe ? (
              <p className={styles.saved}>Gardırobuna eklendi ✓</p>
            ) : (
              <button
                type="button"
                className={styles.removeButton}
                onClick={() => setIsAddingToWardrobe(true)}
                disabled={isSuggesting}
              >
                ＋ Gardıroba ekle
              </button>
            )}
            <button
              type="button"
              className={styles.removeButton}
              onClick={handleRemoveImage}
              disabled={isSuggesting}
            >
              ✕ kaldır
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Gerçek dosya kutusu görünmez; label'a tıklamak onu açar (AddItemFlow ile aynı) */}
          <label className={`${styles.pickButton} ${isPreparingImage ? styles.disabled : ''}`}>
            📷 {isPreparingImage ? 'Hazırlanıyor…' : 'Fotoğraf yükle'}
            <input
              type="file"
              accept="image/*"
              className={styles.fileInput}
              onChange={handleFileChange}
              disabled={isPreparingImage}
            />
          </label>
          <p className={styles.faceWarning}>ⓘ Sadece kıyafeti çek, yüzün görünmesin.</p>
        </>
      )}

      <h2 className={styles.label}>Ortam (isteğe bağlı)</h2>
      <div className={styles.chips}>
        {occasions.map((occasion) => (
          <button
            key={occasion}
            type="button"
            className={styles.chip}
            aria-pressed={selectedOccasion === occasion}
            onClick={() => handleOccasionClick(occasion)}
          >
            {occasionLabels[occasion]}
          </button>
        ))}
      </div>

      <label className={styles.weather}>
        <input
          type="checkbox"
          checked={useWeather}
          onChange={(event) => setUseWeather(event.target.checked)}
        />
        Hava durumunu dikkate al{cityName && ` — ${cityName}`}
      </label>

      <button type="button" className={styles.suggestButton} onClick={handleSuggest} disabled={isSuggesting || isPreparingImage}>
        {isSuggesting ? 'Kombin hazırlanıyor…' : 'Öner'}
      </button>

      {errorMessage && <p className={styles.error}>{errorMessage}</p>}

      {suggestion && (
        <>
          <OutfitCard suggestion={suggestion} startImageUrl={previewUrl || null} />
          <button
            type="button"
            className={styles.retryButton}
            onClick={handleSuggest}
            disabled={isSuggesting || isPreparingImage}
          >
            {isSuggesting ? 'Kombin hazırlanıyor…' : 'Yeni öneri iste'}
          </button>
        </>
      )}
    </section>
  )
}

export default OutfitPage
