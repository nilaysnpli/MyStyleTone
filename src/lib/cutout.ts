import { removeBackground } from '../logic/backgroundRemoval'

// Kolaj için "kesilmiş ürün" görseli (karar #58): fotoğrafın zemini silinir, parça kırpılır, şeffaf PNG olur.
// Her şey tarayıcıda olur; fotoğraf hiçbir yere gönderilmez ve kaydedilmez (sayfa kapanınca gider).

const MAX_SIDE = 600 // hız için küçültülür; kolajda zaten küçük görünüyor
const PADDING = 8 // kırparken parçanın etrafında bırakılan boşluk (px)

// Aynı parça tekrar işlenmesin: anahtar → sonuç (Promise saklanır, aynı anda iki istek de tek işlem olur)
const cache = new Map<string, Promise<string | null>>()

// Resmi yükle. crossOrigin: Supabase'deki fotoğrafın piksellerini okuyabilmek için gerekli (yoksa canvas "kirlenir")
function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Görsel yüklenemedi'))
    image.src = url
  })
}

async function makeCutout(url: string): Promise<string | null> {
  try {
    const image = await loadImage(url)
    const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight))
    const width = Math.round(image.naturalWidth * scale)
    const height = Math.round(image.naturalHeight * scale)

    // 1) Fotoğrafı tuvale çiz ve piksellerini al
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) return null
    context.drawImage(image, 0, 0, width, height)
    const imageData = context.getImageData(0, 0, width, height)

    // 2) Zemini sil (saf fonksiyon pikselleri yerinde değiştirir); olmadıysa orijinal gösterilecek
    const result = removeBackground(imageData.data, width, height)
    if (!result) return null
    context.putImageData(imageData, 0, 0)

    // 3) Sadece parçayı ikinci bir tuvale kopyala (kırpma)
    const { left, top, width: boxWidth, height: boxHeight } = result.box
    const cropped = document.createElement('canvas')
    cropped.width = boxWidth + PADDING * 2
    cropped.height = boxHeight + PADDING * 2
    cropped.getContext('2d')?.drawImage(canvas, left, top, boxWidth, boxHeight, PADDING, PADDING, boxWidth, boxHeight)

    // PNG: şeffaflığı koruyan biçim (JPEG şeffaflık tutamaz)
    return cropped.toDataURL('image/png')
  } catch (error) {
    // Ör. sunucu izin vermediği için pikseller okunamadı → orijinal fotoğraf gösterilir
    console.error('Arka plan silinemedi:', error instanceof Error ? error.message : error)
    return null
  }
}

// cacheKey: parçanın kalıcı kimliği (gardırop id'si). Süreli link her öneride değiştiği için adres anahtar olamaz.
export function getCutout(cacheKey: string, url: string): Promise<string | null> {
  const cached = cache.get(cacheKey)
  if (cached) return cached
  const promise = makeCutout(url)
  cache.set(cacheKey, promise)
  return promise
}
