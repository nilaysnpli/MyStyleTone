import { useEffect, useState } from 'react'
import { resizeImage } from '../lib/imageResize'
import { tagItem } from '../lib/api'
import { saveWardrobeItem } from '../lib/wardrobe'
import { categoryLabels, patternLabels, seasonLabels } from '../data/categories'
import { toggleSeason } from '../logic/seasonToggle'
import type { ClothingPattern, ItemSeason, ItemTags, PaletteNote, WardrobeCategory } from '../types'
import styles from './AddItemFlow.module.css'

// Palet yorumunun simgesi; renk de .fit_good / .fit_neutral / .fit_avoid sınıfından gelir
const fitIcons: Record<PaletteNote['fit'], string> = {
  good: '✓',
  neutral: '◐',
  avoid: '⚠',
}

// Seçenek listeleri: sözlüklerin anahtarları (kodlar), sözlükteki sırayla
const categoryOptions = Object.keys(categoryLabels) as WardrobeCategory[]
const patternOptions = Object.keys(patternLabels) as ClothingPattern[]
const seasonOptions = Object.keys(seasonLabels) as ItemSeason[]

type AddItemFlowProps = {
  onCancel: () => void // kullanıcı vazgeçince (fonksiyon da prop olarak verilebilir)
  onSaved: () => void // parça kaydedilince
  // İsteğe bağlı: zaten küçültülmüş bir fotoğrafla başla (Kombin ekranındaki "＋ Gardıroba ekle")
  initialImage?: Blob
}

// Gardıroba parça ekleme: fotoğraf seç → küçült → AI etiketlesin → düzenle → kaydet
function AddItemFlow({ onCancel, onSaved, initialImage }: AddItemFlowProps) {
  const [resizedImage, setResizedImage] = useState<Blob | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [tags, setTags] = useState<ItemTags | null>(null)
  const [paletteNote, setPaletteNote] = useState<PaletteNote | null>(null)
  const [isTagging, setIsTagging] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  // Türetilmiş değerler: ayrı state değil, her çizimde yeniden hesaplanır
  const isBusy = isTagging || isSaving
  const isFormValid =
    tags !== null &&
    tags.seasons.length > 0 &&
    tags.color_name.trim() !== '' &&
    tags.description.trim() !== ''

  async function handleSave() {
    if (!resizedImage || !tags) return
    setIsSaving(true)
    setErrorMessage('')
    try {
      await saveWardrobeItem(resizedImage, tags)
      onSaved() // sayfaya haber ver: kutuyu kapatsın
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Parça kaydedilemedi.')
      setIsSaving(false) // sadece hata olursa: başarıda component zaten kapanıyor
    }
  }

  // Önizleme adresi değişince (ya da component kapanınca) eskisini bellekten sil
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  // Küçültülmüş fotoğrafı göster ve AI'a etiketlet (yeni seçilen ya da dışarıdan gelen)
  async function tagImage(resized: Blob) {
    setErrorMessage('')
    setTags(null)
    setPaletteNote(null)
    setIsTagging(true)
    setResizedImage(resized)
    setPreviewUrl(URL.createObjectURL(resized))
    try {
      const result = await tagItem(resized)
      setTags(result.tags)
      setPaletteNote(result.paletteNote)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Fotoğraf etiketlenemedi.')
    } finally {
      setIsTagging(false)
    }
  }

  // Dışarıdan fotoğraf geldiyse etiketlemeyi kendiliğinden başlat.
  // setTimeout + clearTimeout: geliştirme modunda effect iki kez çalışır; ilkinin
  // zamanlayıcısı temizlikte iptal olur → Gemini'ye tek istek gider.
  useEffect(() => {
    if (!initialImage) return
    const timer = setTimeout(() => tagImage(initialImage), 0)
    return () => clearTimeout(timer)
  }, [initialImage]) // fotoğraf değişmedikçe tekrar çalışmaz

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // aynı dosya tekrar seçilirse de onChange çalışsın
    if (!file) return

    setErrorMessage('')
    setIsTagging(true)
    let resized: Blob
    try {
      // KVKK: ham dosya asla gönderilmez; önce küçült + EXIF'i sil
      resized = await resizeImage(file)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Fotoğraf açılamadı.')
      setIsTagging(false)
      return
    }
    await tagImage(resized)
  }

  return (
    <div className={styles.flow}>
      <h2 className={styles.title}>Yeni parça ekle</h2>

      <p className={styles.faceWarning}>ⓘ Sadece kıyafeti çek, yüzün görünmesin.</p>

      {/* Gerçek dosya kutusu görünmez; label'a tıklamak onu açar. Telefonda kamera da seçilebilir. */}
      {/* Fotoğraf seçildiyse bu buton ikincil görünür; asıl buton aşağıdaki "Kaydet" */}
      <label
        className={`${styles.pickButton} ${resizedImage ? styles.secondary : ''} ${isBusy ? styles.disabled : ''}`}
      >
        📷 {resizedImage ? 'Başka fotoğraf seç' : 'Fotoğraf seç veya çek'}
        <input
          type="file"
          accept="image/*"
          className={styles.fileInput}
          onChange={handleFileChange}
          disabled={isBusy}
        />
      </label>

      {previewUrl && resizedImage && (
        <img src={previewUrl} alt="Seçilen kıyafet" className={styles.preview} />
      )}

      {isTagging && <p className={styles.status}>Etiketleniyor…</p>}
      {errorMessage && <p className={styles.error}>{errorMessage}</p>}

      {/* AI'ın palet yorumu: renk tipine uyuyor mu? (sadece gösterilir, kaydedilmez) */}
      {paletteNote && (
        <p className={`${styles.paletteNote} ${styles[`fit_${paletteNote.fit}`]}`}>
          <span aria-hidden="true">{fitIcons[paletteNote.fit]}</span> {paletteNote.comment}
        </p>
      )}

      {/* AI'ın bulduğu etiketler: yanlışsa kullanıcı düzeltir. Her alan kontrollü input. */}
      {tags && (
        <div className={styles.form}>
          <p className={styles.status}>Etiketleri kontrol et, yanlış olanı düzelt:</p>

          <label className={styles.field}>
            Kategori
            <select
              value={tags.category}
              onChange={(event) =>
                setTags({ ...tags, category: event.target.value as WardrobeCategory })
              }
            >
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {categoryLabels[category]}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.field}>
            <label htmlFor="color-name">Renk</label>
            <div className={styles.colorRow}>
              <input
                type="color"
                aria-label="Renk seçici"
                value={tags.color_hex}
                onChange={(event) => setTags({ ...tags, color_hex: event.target.value })}
              />
              <input
                id="color-name"
                type="text"
                maxLength={30}
                value={tags.color_name}
                onChange={(event) => setTags({ ...tags, color_name: event.target.value })}
              />
            </div>
          </div>

          <label className={styles.field}>
            Desen
            <select
              value={tags.pattern}
              onChange={(event) =>
                setTags({ ...tags, pattern: event.target.value as ClothingPattern })
              }
            >
              {patternOptions.map((pattern) => (
                <option key={pattern} value={pattern}>
                  {patternLabels[pattern]}
                </option>
              ))}
            </select>
          </label>

          {/* fieldset + legend: bir grup onay kutusunun ortak başlığı */}
          <fieldset className={styles.seasons}>
            <legend>Mevsim</legend>
            {seasonOptions.map((season) => (
              <label key={season} className={styles.checkbox}>
                <input
                  type="checkbox"
                  checked={tags.seasons.includes(season)}
                  onChange={() => setTags({ ...tags, seasons: toggleSeason(tags.seasons, season) })}
                />
                {seasonLabels[season]}
              </label>
            ))}
            {tags.seasons.length === 0 && (
              <p className={styles.error}>En az bir mevsim seç.</p>
            )}
          </fieldset>

          <label className={styles.field}>
            Açıklama
            <input
              type="text"
              maxLength={60}
              value={tags.description}
              onChange={(event) => setTags({ ...tags, description: event.target.value })}
            />
          </label>
        </div>
      )}

      {tags && (
        <button
          type="button"
          className={styles.saveButton}
          onClick={handleSave}
          disabled={!isFormValid || isBusy}
        >
          {isSaving ? 'Kaydediliyor…' : 'Gardıroba kaydet'}
        </button>
      )}

      <button type="button" className={styles.cancelButton} onClick={onCancel} disabled={isBusy}>
        Vazgeç
      </button>
    </div>
  )
}

export default AddItemFlow
