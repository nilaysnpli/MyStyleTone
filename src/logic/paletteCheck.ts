import type { PaletteColor, SeasonPalette } from '../types'

// Gardırop basit kontrolü (karar #54a): AI'sız, tarayıcıda, sadece renk kodlarıyla.
// AI analizi (analyze-wardrobe) daha ayrıntılı; bu sadece "paletine yakın parça az mı?" sorusuna bakar.

// Bu mesafeden yakınsa "aynı renk ailesinde" sayılır (RGB'de en uzak iki renk, siyah–beyaz ≈ 441)
export const NEAR_DISTANCE = 60

type Rgb = { red: number; green: number; blue: number }

// "#1F2A44" → { red: 31, green: 42, blue: 68 }
export function hexToRgb(hex: string): Rgb {
  const value = parseInt(hex.replace('#', ''), 16) // 16'lık tabandan sayıya
  return {
    red: (value >> 16) & 255, // ilk iki hane
    green: (value >> 8) & 255, // orta iki hane
    blue: value & 255, // son iki hane
  }
}

// İki renk arasındaki düz çizgi uzaklığı (R'deki dist() gibi): √(Δr² + Δg² + Δb²)
export function colorDistance(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA)
  const b = hexToRgb(hexB)
  return Math.sqrt((a.red - b.red) ** 2 + (a.green - b.green) ** 2 + (a.blue - b.blue) ** 2)
}

// Parça rengi paletine yakın mı?
// En yakın renk kaçınılacaklardan biriyse → hayır (ör. bej, Kış'ın buz grisine de yakın ama bej'e daha yakın).
export function isNearPalette(hex: string, palette: SeasonPalette): boolean {
  let closest: { color: PaletteColor; distance: number; isAvoid: boolean } | null = null

  const candidates = [
    ...palette.colors.map((color) => ({ color, isAvoid: false })),
    ...palette.avoid.map((color) => ({ color, isAvoid: true })),
  ]
  for (const candidate of candidates) {
    const distance = colorDistance(hex, candidate.color.hex)
    if (closest === null || distance < closest.distance) {
      closest = { ...candidate, distance }
    }
  }

  return closest !== null && !closest.isAvoid && closest.distance <= NEAR_DISTANCE
}

export type PaletteCheckResult = {
  total: number
  nearCount: number // paletine yakın parça sayısı
  isLow: boolean // yarısından azı yakınsa true → uyarı kutusu
}

export function checkWardrobePalette(itemHexes: string[], palette: SeasonPalette): PaletteCheckResult {
  const nearCount = itemHexes.filter((hex) => isNearPalette(hex, palette)).length
  return {
    total: itemHexes.length,
    nearCount,
    isLow: nearCount * 2 < itemHexes.length,
  }
}
