import { describe, expect, it } from 'vitest'
import { findBackgroundColor, removeBackground } from './backgroundRemoval'

// Deneme resmi: width × height, her yer `background` renginde; [x1..x2] × [y1..y2] dikdörtgeni `item` renginde
function makeImage(
  width: number,
  height: number,
  background: [number, number, number],
  item: [number, number, number],
  itemBox: { x1: number; y1: number; x2: number; y2: number },
): Uint8ClampedArray {
  const pixels = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const isItem = x >= itemBox.x1 && x <= itemBox.x2 && y >= itemBox.y1 && y <= itemBox.y2
      const color = isItem ? item : background
      const index = (y * width + x) * 4
      pixels.set([...color, 255], index)
    }
  }
  return pixels
}

const alphaAt = (pixels: Uint8ClampedArray, width: number, x: number, y: number) => pixels[(y * width + x) * 4 + 3]

describe('findBackgroundColor', () => {
  it('kenarlarda en sık görülen renk zemin olur', () => {
    const pixels = makeImage(10, 10, [250, 250, 250], [20, 20, 20], { x1: 3, y1: 3, x2: 6, y2: 6 })
    expect(findBackgroundColor(pixels, 10, 10)).toEqual([250, 250, 250])
  })
})

describe('removeBackground', () => {
  it('beyaz zemindeki siyah parça: zemin şeffaf, parça kalır, kutu parçayı sarar', () => {
    const pixels = makeImage(10, 10, [250, 250, 250], [20, 20, 20], { x1: 3, y1: 2, x2: 6, y2: 8 })
    const result = removeBackground(pixels, 10, 10)
    expect(result).toEqual({ box: { left: 3, top: 2, width: 4, height: 7 } })
    expect(alphaAt(pixels, 10, 0, 0)).toBe(0) // köşe = zemin
    expect(alphaAt(pixels, 10, 4, 5)).toBe(255) // parça
  })

  it('parçanın içindeki zemin renkli boşluk silinmez (kenardan ulaşılamaz)', () => {
    const pixels = makeImage(10, 10, [250, 250, 250], [20, 20, 20], { x1: 2, y1: 2, x2: 7, y2: 7 })
    pixels.set([250, 250, 250, 255], (5 * 10 + 5) * 4) // parçanın ortasında beyaz bir düğme
    removeBackground(pixels, 10, 10)
    expect(alphaAt(pixels, 10, 5, 5)).toBe(255)
  })

  it('parça zeminle aynı renkteyse (her şey silinir) başarısız: null', () => {
    const pixels = makeImage(10, 10, [250, 250, 250], [245, 245, 245], { x1: 3, y1: 3, x2: 6, y2: 6 })
    expect(removeBackground(pixels, 10, 10)).toBeNull()
  })

  it('zemin yoksa (parça tüm kareyi kaplıyor) başarısız: null', () => {
    const pixels = makeImage(10, 10, [20, 20, 20], [20, 20, 20], { x1: 0, y1: 0, x2: 9, y2: 9 })
    // kenar rengi = parça rengi → hepsi "zemin" sayılır → %100 silinir → null
    expect(removeBackground(pixels, 10, 10)).toBeNull()
  })
})
