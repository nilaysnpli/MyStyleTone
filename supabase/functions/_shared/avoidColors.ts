// Kaçınılacak renk "güvenlik ağı" (karar #46). tag-item ve analyze-wardrobe birlikte kullanır.
// Gemini "Krem" gibi bir adı Kış'a uygun bulsa bile sunucu bu tabloyla ⚠ yapar.

// Kaçınılacak renk → aynı aileden sayılan renk adı parçaları (küçük harf).
// Anahtarlar _shared/palettes.ts'teki avoid adlarıyla AYNI olmalı.
const avoidFamilyWords: Record<string, string[]> = {
  'Bej': ['bej', 'krem', 'ekru', 'fildişi', 'kum', 'ten rengi', 'taş rengi', 'camel', 'deve tüyü'],
  'Turuncu': ['turuncu', 'oranj', 'mandalina', 'kayısı'],
  'Hardal': ['hardal'],
  'Siyah': ['siyah'],
  'Saf siyah': ['siyah'],
  'Gümüş gri': ['gümüş'],
  'Buz mavisi': ['buz mavisi'],
  'Buz pembesi': ['buz pembesi'],
  'Neon renkler': ['neon'],
  'Saf beyaz': ['saf beyaz', 'kar beyazı'],
}

// Yüze yakın kategoriler: kaçınılacak renk burada yüzü soluk gösterebilir
export const FACE_NEAR_CATEGORIES = ['top', 'dress', 'outerwear']

// Renk adı kaçınılacak renklerden birinin ailesindeyse o kaçınılacak rengin adını döndürür, değilse undefined.
export function matchAvoidColor(colorName: string, avoidList: string[]): string | undefined {
  const lowerColorName = colorName.toLocaleLowerCase('tr')
  return avoidList.find((avoidName) =>
    (avoidFamilyWords[avoidName] ?? [avoidName.toLocaleLowerCase('tr')]).some((word) =>
      lowerColorName.includes(word)
    )
  )
}
