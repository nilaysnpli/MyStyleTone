import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { suggestOutfit, type SuggestOutfitOptions } from '../lib/api'
import { resizeImage } from '../lib/imageResize'
import AddItemFlow from '../components/AddItemFlow'
import OutfitCard from '../components/OutfitCard'
import RefineBox from '../components/RefineBox'
import WardrobePicker from '../components/WardrobePicker'
import { categoryLabels, occasionLabels, outfitModeHints, outfitModeLabels } from '../data/categories'
import type { Occasion, OutfitMode, OutfitSuggestion, WardrobeItem } from '../types'
import styles from './OutfitPage.module.css'

// Serbest cümle sınırı (suggest-outfit'teki MAX_REQUEST_LENGTH ile aynı)
const MAX_REQUEST_LENGTH = 200

function OutfitPage() {
  const [mode, setMode] = useState<OutfitMode>('wardrobe')
  const [requestText, setRequestText] = useState('')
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
  // Ya da gardıroptan seçilen başlangıç parçası (fotoğrafla aynı anda olmaz)
  const [startWardrobeItem, setStartWardrobeItem] = useState<WardrobeItem | null>(null)
  const [isPickingFromWardrobe, setIsPickingFromWardrobe] = useState(false)

  const [isSuggesting, setIsSuggesting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [suggestion, setSuggestion] = useState<OutfitSuggestion | null>(null)
  // Kartı hangi ayarlarla aldık? İnce ayar AYNI ayarlarla gider (kullanıcı sonradan chip değiştirse de)
  const [lastOptions, setLastOptions] = useState<SuggestOutfitOptions | null>(null)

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

  function handleSelectWardrobeItem(item: WardrobeItem) {
    setSuggestion(null) // eski kart başka başlangıç parçasına göreydi
    setStartWardrobeItem(item)
    setIsPickingFromWardrobe(false)
  }

  // "✕ kaldır": fotoğraf da gardırop seçimi de temizlenir
  function handleRemoveStart() {
    setSuggestion(null) // kart artık olmayan parçaya göre kurulmuştu
    setIsSavedToWardrobe(false)
    setStartImage(null)
    setPreviewUrl('') // effect'in temizliği eski adresi bellekten siler
    setStartWardrobeItem(null)
  }

  // Mod değişince: eski kart diğer moda göreydi. Alışveriş modunda gardıroba bakılmadığı için
  // gardıroptan seçilmiş başlangıç parçası da kalkar (fotoğraf iki modda da kalabilir).
  function handleModeChange(newMode: OutfitMode) {
    if (newMode === mode) return
    setMode(newMode)
    setSuggestion(null)
    setErrorMessage('')
    if (newMode === 'shopping') {
      setStartWardrobeItem(null)
      setIsPickingFromWardrobe(false)
    }
  }

  // Seçili chip'e tekrar basınca seçim kalkar (ortam isteğe bağlı)
  function handleOccasionClick(occasion: Occasion) {
    setSelectedOccasion(selectedOccasion === occasion ? null : occasion)
  }

  async function handleSuggest() {
    setIsSuggesting(true)
    setErrorMessage('')
    const options: SuggestOutfitOptions = {
      mode,
      request: requestText,
      occasion: selectedOccasion,
      useWeather,
      startImage,
      startWardrobeItemId: startWardrobeItem?.id ?? null,
    }
    try {
      const result = await suggestOutfit(options)
      setSuggestion(result)
      setLastOptions(options)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Bir şeyler ters gitti.')
    } finally {
      setIsSuggesting(false)
    }
  }

  // İnce ayar: son ayarlar + şu anki kartın parçaları + istek. Hata olursa RefineBox gösterir (fırlatırız).
  async function handleRefine(instruction: string) {
    if (!suggestion || !lastOptions) return
    setIsSuggesting(true) // "Öner" / "Yeni öneri iste" de pasif olsun (çift istek olmasın)
    try {
      const result = await suggestOutfit({
        ...lastOptions,
        refine: { instruction, previous: suggestion.pieces },
      })
      setSuggestion(result)
    } finally {
      setIsSuggesting(false)
    }
  }

  // Object.keys → ['work', 'school', ...]; sözlükteki sırayla chip'ler
  const occasions = Object.keys(occasionLabels) as Occasion[]

  // "Başlangıç parçası" bölümü: duruma göre tamamen farklı içerik (her durum kendi return'ü ile)
  function renderStartItem() {
    // 1) Yüklenen fotoğraf gardıroba ekleniyor: seçme adımı atlanır, etiketleme başlar
    if (startImage && isAddingToWardrobe) {
      return (
        <AddItemFlow
          initialImage={startImage}
          onCancel={() => setIsAddingToWardrobe(false)}
          onSaved={() => {
            setIsAddingToWardrobe(false)
            setIsSavedToWardrobe(true)
          }}
        />
      )
    }

    // 2) Gardıroptan parça seçiliyor
    if (isPickingFromWardrobe) {
      return (
        <WardrobePicker onSelect={handleSelectWardrobeItem} onCancel={() => setIsPickingFromWardrobe(false)} />
      )
    }

    // 3) Tek seferlik fotoğraf seçildi
    if (startImage && previewUrl) {
      return (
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
            <button type="button" className={styles.removeButton} onClick={handleRemoveStart} disabled={isSuggesting}>
              ✕ kaldır
            </button>
          </div>
        </div>
      )
    }

    // 4) Gardıroptan parça seçildi (zaten kayıtlı, "Gardıroba ekle" gerekmez)
    if (startWardrobeItem) {
      return (
        <div className={styles.startItem}>
          {startWardrobeItem.imageUrl ? (
            <img src={startWardrobeItem.imageUrl} alt={startWardrobeItem.description} className={styles.preview} />
          ) : (
            <div className={styles.preview} style={{ backgroundColor: startWardrobeItem.color_hex }} />
          )}
          <div className={styles.startActions}>
            <p className={styles.saved}>
              {categoryLabels[startWardrobeItem.category]}: {startWardrobeItem.description}
            </p>
            <button type="button" className={styles.removeButton} onClick={handleRemoveStart} disabled={isSuggesting}>
              ✕ kaldır
            </button>
          </div>
        </div>
      )
    }

    // 5) Henüz başlangıç parçası yok: iki seçenek yan yana
    return (
      <>
        <div className={styles.startButtons}>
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
          {/* Alışveriş modunda gardıroba bakılmaz → gardıroptan seçme yok */}
          {mode === 'wardrobe' && (
            <button
              type="button"
              className={styles.pickButton}
              onClick={() => setIsPickingFromWardrobe(true)}
              disabled={isPreparingImage}
            >
              👕 Gardıroptan seç
            </button>
          )}
        </div>
        <p className={styles.faceWarning}>ⓘ Sadece kıyafeti çek, yüzün görünmesin.</p>
      </>
    )
  }

  return (
    <section>
      <h1>Kombin oluştur</h1>

      {/* Geniş ekranda iki sütun: solda ayarlar, sağda sonuç. Telefonda alt alta. */}
      <div className={styles.layout}>
        <div className={styles.controls}>
          {/* Mod seçici: iki büyük buton yan yana; seçili olan aria-pressed ile vurgulanır */}
          <div className={styles.modeSwitch}>
            {(Object.keys(outfitModeLabels) as OutfitMode[]).map((option) => (
              <button
                key={option}
                type="button"
                className={styles.modeButton}
                aria-pressed={mode === option}
                onClick={() => handleModeChange(option)}
                disabled={isSuggesting}
              >
                {outfitModeLabels[option]}
              </button>
            ))}
          </div>
          <p className={styles.modeHint}>{outfitModeHints[mode]}</p>

          <h2 className={styles.label}>Başlangıç parçası (isteğe bağlı)</h2>
          {renderStartItem()}

          {/* Kendi cümlesiyle istek: AI anlar (karar #40). Aynı "Öner" isteğinde gider, ek çağrı yok. */}
          <label className={styles.requestField}>
            <span className={styles.label}>Ne için giyiniyorsun? (isteğe bağlı)</span>
            <textarea
              value={requestText}
              onChange={(event) => setRequestText(event.target.value)}
              maxLength={MAX_REQUEST_LENGTH}
              rows={2}
              placeholder="Ör. Cumartesi akşam sahilde doğum günü var, rahat ama şık olsun"
            />
            <span className={styles.requestMeta}>
              <span>ⓘ İsim, adres gibi kişisel bilgi yazma.</span>
              <span>
                {requestText.length}/{MAX_REQUEST_LENGTH}
              </span>
            </span>
          </label>

          <h2 className={styles.label}>Ya da ortam seç (isteğe bağlı)</h2>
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
        </div>

        {/* Sağ sütun: kombin kartı; henüz yoksa yer tutucu (sadece geniş ekranda görünür) */}
        <div className={styles.result}>
          {suggestion ? (
            <>
              <OutfitCard suggestion={suggestion} startImageUrl={previewUrl || null} />
              <RefineBox onRefine={handleRefine} disabled={isSuggesting || isPreparingImage} />
              <button
                type="button"
                className={styles.retryButton}
                onClick={handleSuggest}
                disabled={isSuggesting || isPreparingImage}
              >
                {isSuggesting ? 'Kombin hazırlanıyor…' : 'Yeni öneri iste'}
              </button>
            </>
          ) : (
            <div className={styles.placeholder}>
              <span aria-hidden="true">✨</span>
              <p>{isSuggesting ? 'Kombin hazırlanıyor…' : 'Kombinin burada görünecek.'}</p>
              {!isSuggesting && <p className={styles.placeholderHint}>Soldan ayarlarını seç ve “Öner”e bas.</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default OutfitPage
