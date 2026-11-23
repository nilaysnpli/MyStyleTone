import type { Season, SeasonPalette } from '../types'

// 4 mevsimin paletleri (TRD.md §5). Renk adları TRD ile aynı; hex kodları yaklaşık tonlardır.
// Record<Season, ...>: 4 mevsimin her biri için palet olmak zorunda (biri eksikse TypeScript hata verir)
export const palettes: Record<Season, SeasonPalette> = {
  spring: {
    name: 'İlkbahar',
    emoji: '🌸',
    colors: [
      // 2026-11-23 (karar #52): Mercan, Sıcak sarı, Çimen yeşili → Nilay'ın seçtiği 2026 trend karşılıkları
      { name: 'Domates kırmızısı', hex: '#E5432F' },
      { name: 'Şeftali', hex: '#FFCBA4' },
      { name: 'Tereyağı sarısı', hex: '#F8E08E' },
      { name: 'Açık turkuaz', hex: '#5CCFC4' },
      { name: 'Lime yeşili', hex: '#A4C639' },
      { name: 'Krem', hex: '#FFF5DC' },
      { name: 'Açık camel', hex: '#D2A679' },
      { name: 'Somon', hex: '#FA8072' },
      { name: 'Altın sarısı', hex: '#E6B422' },
      { name: 'Sıcak gri', hex: '#A89F91' },
    ],
    avoid: [
      { name: 'Siyah', hex: '#000000' },
      { name: 'Gümüş gri', hex: '#BFC1C2' },
      { name: 'Buz mavisi', hex: '#D6ECF3' },
    ],
  },
  summer: {
    name: 'Yaz',
    emoji: '🌊',
    colors: [
      { name: 'Pudra pembe', hex: '#E8B4B8' },
      { name: 'Lavanta', hex: '#B8A1D9' },
      { name: 'Buz mavisi', hex: '#D6ECF3' },
      { name: 'Adaçayı yeşili', hex: '#9CAF88' },
      { name: 'Gri-mavi', hex: '#7A8FA6' },
      { name: 'Gülkurusu', hex: '#C08081' },
      { name: 'Kırık beyaz', hex: '#F5F2EA' },
      { name: 'Gümüş gri', hex: '#BFC1C2' },
      { name: 'Açık lacivert', hex: '#4A5D8A' },
      { name: 'Mürdüm', hex: '#6D2E46' },
    ],
    avoid: [
      { name: 'Turuncu', hex: '#F28C28' },
      { name: 'Hardal', hex: '#C9A227' },
      { name: 'Saf siyah', hex: '#000000' },
    ],
  },
  autumn: {
    name: 'Sonbahar',
    emoji: '🍂',
    colors: [
      { name: 'Hardal', hex: '#C9A227' },
      { name: 'Kiremit', hex: '#B5523B' },
      { name: 'Zeytin yeşili', hex: '#6B7B3A' },
      { name: 'Camel', hex: '#C19A6B' },
      { name: 'Taba', hex: '#A0612D' },
      { name: 'Bordo', hex: '#800020' },
      { name: 'Petrol mavisi', hex: '#1F5F6B' },
      { name: 'Krem', hex: '#FFF5DC' },
      { name: 'Kahve', hex: '#6F4E37' },
      { name: 'Altın', hex: '#D4AF37' },
    ],
    avoid: [
      { name: 'Buz pembesi', hex: '#F8E1E7' },
      { name: 'Neon renkler', hex: '#39FF14' },
      { name: 'Saf beyaz', hex: '#FFFFFF' },
    ],
  },
  winter: {
    name: 'Kış',
    emoji: '❄️',
    colors: [
      // 2026-11-23 (karar #51): Nilay'ın seçimi, oggusto 2026–27 Sonbahar/Kış trendlerinden Kış'a uyanlar
      { name: 'Saf beyaz', hex: '#FFFFFF' },
      { name: 'Siyah', hex: '#000000' },
      { name: 'Kobalt mavisi', hex: '#0047AB' },
      { name: 'Buz mavisi', hex: '#D6ECF3' },
      { name: 'Çam yeşili', hex: '#01574B' },
      { name: 'Kırmızı', hex: '#D21F3C' },
      { name: 'Koyu bordo', hex: '#6B0F2A' },
      { name: 'Koyu mor', hex: '#4B1A6E' },
      { name: 'Lacivert', hex: '#1F2A44' },
      { name: 'Buz grisi', hex: '#D9DDE1' },
      { name: 'Antrasit', hex: '#383E42' },
      { name: 'Bitter kahve', hex: '#3B2A26' },
      { name: 'Gümüş', hex: '#C0C0C0' },
    ],
    avoid: [
      { name: 'Bej', hex: '#D8C3A5' },
      { name: 'Turuncu', hex: '#F28C28' },
      { name: 'Hardal', hex: '#C9A227' },
    ],
  },
}
