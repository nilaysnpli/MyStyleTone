// Mevsim paletlerinin renk ADLARI (Gemini istemi için). Hex kodları burada gerekmiyor.
// DİKKAT: src/data/palettes.ts ile aynı tutulmalı. Edge Function'lar tarayıcı kodunu
// import edemediği için liste iki yerde duruyor; birini değiştirirsen diğerini de değiştir.

export type SeasonPaletteNames = {
  name: string
  colors: string[]
  avoid: string[]
}

export const paletteNames: Record<string, SeasonPaletteNames> = {
  spring: {
    name: 'İlkbahar',
    colors: [
      'Domates kırmızısı', 'Şeftali', 'Tereyağı sarısı', 'Açık turkuaz', 'Lime yeşili',
      'Krem', 'Açık camel', 'Somon', 'Altın sarısı', 'Sıcak gri',
    ],
    avoid: ['Siyah', 'Gümüş gri', 'Buz mavisi'],
  },
  summer: {
    name: 'Yaz',
    colors: [
      'Pudra pembe', 'Lavanta', 'Buz mavisi', 'Adaçayı yeşili', 'Gri-mavi',
      'Gülkurusu', 'Kırık beyaz', 'Gümüş gri', 'Açık lacivert', 'Mürdüm',
    ],
    avoid: ['Turuncu', 'Hardal', 'Saf siyah'],
  },
  autumn: {
    name: 'Sonbahar',
    colors: [
      'Hardal', 'Kiremit', 'Zeytin yeşili', 'Camel', 'Taba',
      'Bordo', 'Petrol mavisi', 'Krem', 'Kahve', 'Altın',
    ],
    avoid: ['Buz pembesi', 'Neon renkler', 'Saf beyaz'],
  },
  winter: {
    name: 'Kış',
    colors: [
      'Saf beyaz', 'Siyah', 'Kobalt mavisi', 'Buz mavisi', 'Çam yeşili', 'Kırmızı', 'Koyu bordo',
      'Koyu mor', 'Lacivert', 'Buz grisi', 'Antrasit', 'Bitter kahve', 'Gümüş',
    ],
    avoid: ['Bej', 'Turuncu', 'Hardal'],
  },
}
