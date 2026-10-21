import { useState } from 'react'
import { resizeImage } from '../lib/imageResize'

function WardrobePage() {
  // GEÇİCİ: imageResize denemesi — gardırop ekleme akışı yazılınca kaldırılacak
  const [originalSize, setOriginalSize] = useState(0)
  const [resizedSize, setResizedSize] = useState(0)
  const [previewUrl, setPreviewUrl] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setErrorMessage('')
    try {
      const resized = await resizeImage(file)
      setOriginalSize(file.size)
      setResizedSize(resized.size)
      // Blob'u tarayıcıda gösterilebilen geçici bir adrese çevir
      setPreviewUrl(URL.createObjectURL(resized))
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Fotoğraf hazırlanamadı.')
    }
  }

  return (
    <section>
      <h1>Gardırobum</h1>
      <p>Kıyafetlerin burada listelenecek.</p>

      <h2>Deneme: fotoğraf küçültme</h2>
      <input type="file" accept="image/*" onChange={handleFileChange} />
      {errorMessage && <p>{errorMessage}</p>}
      {previewUrl && (
        <div>
          <p>
            Önce: {Math.round(originalSize / 1024)} KB → Sonra: {Math.round(resizedSize / 1024)} KB
          </p>
          <img src={previewUrl} alt="Küçültülmüş fotoğraf" style={{ maxWidth: 300 }} />
          <p>
            <a href={previewUrl} download="kucultulmus.jpg">
              Küçültülmüş fotoğrafı indir
            </a>
          </p>
        </div>
      )}
    </section>
  )
}

export default WardrobePage
