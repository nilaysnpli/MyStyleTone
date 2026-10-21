// Fotoğrafı tarayıcıda küçültür ve JPEG olarak yeniden kodlar (TRD §7, KVKK #4).
// Canvas'a çizip yeniden kaydetmek EXIF bilgisini (GPS konumu, çekim tarihi, telefon modeli) SİLER.
// Kural: ham dosya asla doğrudan Storage'a veya AI'a gönderilmez, önce buradan geçer.

const MAX_SIDE = 1024 // uzun kenar en fazla 1024 piksel
const JPEG_QUALITY = 0.8 // 0–1 arası; 0.8 gözle fark edilmez, dosyayı çok küçültür
const MAX_ORIGINAL_BYTES = 15 * 1024 * 1024 // 15 MB

export async function resizeImage(file: File): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Bu dosya bir fotoğraf değil.')
  }
  if (file.size > MAX_ORIGINAL_BYTES) {
    throw new Error('Fotoğraf çok büyük (en fazla 15 MB).')
  }

  // Dosyayı piksellere çöz. Tarayıcı açamazsa (ör. bilgisayardaki Chrome'da HEIC) hata verir.
  // imageOrientation: telefon fotoğrafı yan yatık kaydedilmişse doğru yöne çevirir.
  let image: ImageBitmap
  try {
    image = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    throw new Error('Bu fotoğraf biçimi açılamadı. JPEG veya PNG bir fotoğraf dene.')
  }

  // Yeni boyut: uzun kenar 1024'ü geçmesin, oran korunsun. Zaten küçükse büyütme.
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))
  const width = Math.round(image.width * scale)
  const height = Math.round(image.height * scale)

  // Görünmez bir tuval (canvas) oluştur ve fotoğrafı üzerine küçültülmüş çiz
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Fotoğraf hazırlanamadı.')
  }
  // JPEG'de saydamlık yok: saydam PNG'nin arkası siyah olmasın diye önce beyaza boya
  context.fillStyle = '#fff'
  context.fillRect(0, 0, width, height)
  context.drawImage(image, 0, 0, width, height)
  image.close() // belleği boşalt

  // Tuvali JPEG dosyasına çevir. toBlob eski usul "geri çağırma" kullanır,
  // await edebilmek için Promise ile sarıyoruz.
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error('Fotoğraf hazırlanamadı.'))
        }
      },
      'image/jpeg',
      JPEG_QUALITY,
    )
  })
}

// Blob'u base64 metne çevirir (Edge Function'a JSON içinde fotoğraf göndermek için).
// FileReader "data:image/jpeg;base64,AAAA..." döndürür; virgülden sonrası asıl veri.
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result as string
      resolve(dataUrl.slice(dataUrl.indexOf(',') + 1))
    }
    reader.onerror = () => reject(new Error('Fotoğraf okunamadı.'))
    reader.readAsDataURL(blob)
  })
}
