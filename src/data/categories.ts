// Gardırop sabitleri: veritabanı kodları → ekranda görünen Türkçe adlar
// Kodlar (anahtarlar) create_wardrobe.sql'deki CHECK kısıtlarıyla AYNI olmalı.
import type { ClothingPattern, ColorHarmony, ItemSeason, Occasion, OutfitMode, WardrobeCategory } from '../types'

// En fazla parça sayısı (veritabanındaki trigger ile aynı sayı)
export const WARDROBE_LIMIT = 50

export const categoryLabels: Record<WardrobeCategory, string> = {
  top: 'Üst giyim',
  bottom: 'Alt giyim',
  dress: 'Elbise / tulum',
  shoes: 'Ayakkabı',
  outerwear: 'Dış giyim',
  accessory: 'Aksesuar',
}

export const patternLabels: Record<ClothingPattern, string> = {
  plain: 'Düz',
  striped: 'Çizgili',
  checked: 'Ekose',
  floral: 'Çiçekli',
  printed: 'Baskılı',
  other: 'Diğer',
}

export const seasonLabels: Record<ItemSeason, string> = {
  all: 'Her mevsim',
  spring: 'İlkbahar',
  summer: 'Yaz',
  autumn: 'Sonbahar',
  winter: 'Kış',
}

// Kombin ekranındaki ortam chip'leri (DESIGN.md); kodlar suggest-outfit ile AYNI
export const occasionLabels: Record<Occasion, string> = {
  work: 'İş',
  school: 'Okul',
  casual: 'Günlük',
  event: 'Davet',
  sport: 'Spor',
  date: 'Randevu',
}

// Kombin modları (karar #38); kodlar suggest-outfit ile AYNI
export const outfitModeLabels: Record<OutfitMode, string> = {
  wardrobe: '👕 Gardırobumdan',
  shopping: '🛍️ Alışveriş ilhamı',
}

// Kartta "🎨 Renk uyumu: …" satırı (karar #41)
export const harmonyLabels: Record<ColorHarmony, string> = {
  neutral_accent: 'Nötr + tek vurgu',
  tone_on_tone: 'Ton sür ton',
  analogous: 'Komşu renkler',
  complementary: 'Zıt renkler, küçük vurgu',
}

// Seçicinin altındaki kısa açıklama
export const outfitModeHints: Record<OutfitMode, string> = {
  wardrobe: 'Kombin önce kendi kıyafetlerinden kurulur.',
  shopping: 'Gardırobuna bakmadan, alabileceğin parçalarla yeni fikirler.',
}
