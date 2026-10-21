import { useState } from 'react'
import { resizeImage } from '../lib/imageResize'
import { tagItem } from '../lib/api'
import { categoryLabels, patternLabels, seasonLabels } from '../data/categories'
import type { ItemTags } from '../types'

function WardrobePage() {
  // GEÇİCİ: imageResize + tag-item denemesi — gardırop ekleme akışı yazılınca kaldırılacak
  const [originalSize, setOriginalSize] = useState(0)
  const [resizedImage, setResizedImage] = useState<Blob | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const [tags, setTags] = useState<ItemTags | null>(null)
  const [isTagging, setIsTagging] = useState(false)

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setErrorMessage('')
    setTags(null)
    try {
      const resized = await resizeImage(file)
      setOriginalSize(file.size)
      setResizedImage(resized)
      // Blob'u tarayıcıda gösterilebilen geçici bir adrese çevir
      setPreviewUrl(URL.createObjectURL(resized))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Fotoğraf hazırlanamadı.')
    }
  }

  async function handleTag() {
    if (!resizedImage) return
    setIsTagging(true)
    setErrorMessage('')
    try {
      setTags(await tagItem(resizedImage))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Fotoğraf etiketlenemedi.')
    } finally {
      setIsTagging(false)
    }
  }

  return (
    <section>
      <h1>Gardırobum</h1>
      <p>Kıyafetlerin burada listelenecek.</p>

      <h2>Deneme: fotoğraf küçültme + etiketleme</h2>
      <input type="file" accept="image/*" onChange={handleFileChange} />
      {errorMessage && <p>{errorMessage}</p>}
      {previewUrl && resizedImage && (
        <div>
          <p>
            Önce: {Math.round(originalSize / 1024)} KB → Sonra: {Math.round(resizedImage.size / 1024)} KB
          </p>
          <img src={previewUrl} alt="Küçültülmüş fotoğraf" style={{ maxWidth: 300 }} />
          <p>
            <button type="button" onClick={handleTag} disabled={isTagging}>
              {isTagging ? 'Etiketleniyor…' : 'Etiketle'}
            </button>
          </p>
        </div>
      )}
      {tags && (
        <ul>
          <li>Kategori: {categoryLabels[tags.category]}</li>
          <li>
            Renk: {tags.color_name} ({tags.color_hex}){' '}
            <span
              style={{
                display: 'inline-block',
                width: 16,
                height: 16,
                background: tags.color_hex,
                border: '1px solid #ccc',
                verticalAlign: 'middle',
              }}
            />
          </li>
          <li>Desen: {patternLabels[tags.pattern]}</li>
          <li>Mevsim: {tags.seasons.map((season) => seasonLabels[season]).join(', ')}</li>
          <li>Açıklama: {tags.description}</li>
        </ul>
      )}
    </section>
  )
}

export default WardrobePage
