// Kolaj için arka plan silme (karar #58): "boya kovası" yöntemi, AI yok, tarayıcıda çalışır.
// Ürün fotoğrafı gibi düz zeminli fotoğraflarda iyi sonuç verir; karışık zeminde "başarısız" döner.
//
// Pikseller düz bir sayı dizisidir: her piksel 4 sayı [kırmızı, yeşil, mavi, şeffaflık(alpha)], 0–255.
// (x, y) pikselinin başlangıcı: (y * genişlik + x) * 4  — R'de matrisi satır satır düzleştirmek gibi.

// Zemin rengine bu uzaklıktan yakın piksel "zemin" sayılır (RGB uzaklığı; siyah–beyaz ≈ 441)
export const BACKGROUND_TOLERANCE = 40

export type BoundingBox = { left: number; top: number; width: number; height: number }

// Başarılıysa: pikseller yerinde değiştirildi (zemin şeffaf) + parçanın sınır kutusu (kırpmak için)
export type RemovalResult = { box: BoundingBox } | null

type Rgb = [number, number, number]

function colorAt(pixels: Uint8ClampedArray, index: number): Rgb {
  return [pixels[index], pixels[index + 1], pixels[index + 2]]
}

function distance(a: Rgb, b: Rgb): number {
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2)
}

// Kenar piksellerinde en sık görülen renk = zemin.
// Renkler 16'lık gruplara yuvarlanarak sayılır (250 ile 252 aynı grupta), sonra o grubun ortalaması alınır.
export function findBackgroundColor(pixels: Uint8ClampedArray, width: number, height: number): Rgb {
  const groups = new Map<string, { count: number; sum: Rgb }>()

  function addPixel(x: number, y: number) {
    const color = colorAt(pixels, (y * width + x) * 4)
    const key = color.map((value) => Math.floor(value / 16)).join(',')
    const group = groups.get(key) ?? { count: 0, sum: [0, 0, 0] }
    group.count += 1
    group.sum = [group.sum[0] + color[0], group.sum[1] + color[1], group.sum[2] + color[2]]
    groups.set(key, group)
  }

  for (let x = 0; x < width; x++) {
    addPixel(x, 0) // üst kenar
    addPixel(x, height - 1) // alt kenar
  }
  for (let y = 1; y < height - 1; y++) {
    addPixel(0, y) // sol kenar
    addPixel(width - 1, y) // sağ kenar
  }

  let best = { count: 0, sum: [255, 255, 255] as Rgb }
  for (const group of groups.values()) {
    if (group.count > best.count) best = group
  }
  return [best.sum[0] / best.count, best.sum[1] / best.count, best.sum[2] / best.count]
}

export function removeBackground(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  tolerance = BACKGROUND_TOLERANCE,
): RemovalResult {
  const background = findBackgroundColor(pixels, width, height)
  const isBackground = new Uint8Array(width * height) // 1 = zemin (silinecek)
  const queue: number[] = [] // sırası gelen piksellerin numarası (y * width + x)

  // Kuyruğa ekle: daha önce bakılmadıysa ve rengi zemine yakınsa
  function tryAdd(x: number, y: number) {
    const position = y * width + x
    if (isBackground[position]) return
    if (distance(colorAt(pixels, position * 4), background) > tolerance) return
    isBackground[position] = 1
    queue.push(position)
  }

  // 1) Kenarlardan başla
  for (let x = 0; x < width; x++) {
    tryAdd(x, 0)
    tryAdd(x, height - 1)
  }
  for (let y = 0; y < height; y++) {
    tryAdd(0, y)
    tryAdd(width - 1, y)
  }

  // 2) Boya kovası: kuyruktaki her pikselin 4 komşusuna bak (genişlik öncelikli arama)
  for (let next = 0; next < queue.length; next++) {
    const position = queue[next]
    const x = position % width
    const y = Math.floor(position / width)
    if (x > 0) tryAdd(x - 1, y)
    if (x < width - 1) tryAdd(x + 1, y)
    if (y > 0) tryAdd(x, y - 1)
    if (y < height - 1) tryAdd(x, y + 1)
  }

  // 3) Ne kadarı silindi? Çok az = zemin yok; çok fazla = parça zeminle aynı renkte → başarısız
  const removedShare = queue.length / (width * height)
  if (removedShare < 0.05 || removedShare > 0.97) {
    return null
  }

  // 4) Zemini şeffaf yap, kalan parçanın sınır kutusunu bul
  let left = width
  let right = -1
  let top = height
  let bottom = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const position = y * width + x
      if (isBackground[position]) {
        pixels[position * 4 + 3] = 0 // alpha = 0 → görünmez
      } else {
        left = Math.min(left, x)
        right = Math.max(right, x)
        top = Math.min(top, y)
        bottom = Math.max(bottom, y)
      }
    }
  }

  return { box: { left, top, width: right - left + 1, height: bottom - top + 1 } }
}
