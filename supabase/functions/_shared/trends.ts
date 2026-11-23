// Sezonun trend renkleri — kombin istemine eklenir (karar #39).
// Kaynak (ilham): oggusto.com 2026 renk trendleri. Sezon değişince bu dosya güncellenir.
// Kural: trend renk sadece kullanıcının paletine uyuyorsa kullanılır; trend için paletten çıkılmaz.
// "Hangi trend hangi palet rengine uyar?" kararını Gemini değil bu tablo verir (her seferinde aynı sonuç).

export const trendSeasonName = '2026–27 Sonbahar/Kış'

// Trend rengi → kullanıcının paletindeki karşılığı (renk adları _shared/palettes.ts ile aynı)
type TrendMatch = {
  trend: string // "kadife çiçeği"
  paletteColor: string // "Altın sarısı"
  gender: 'common' | 'female' | 'male' // trend kimin listesinde
}

// Renk tipi → paletine uyan trendler. Uymayan trend (ör. İlkbahar'a buz mavisi) listede YOK.
const trendMatches: Record<string, TrendMatch[]> = {
  spring: [
    // Karar #52: İlkbahar paletinde Mercan / Çimen yeşili yerine Domates kırmızısı / Lime yeşili
    { trend: 'domates kırmızısı', paletteColor: 'Domates kırmızısı', gender: 'common' },
    { trend: 'kadife çiçeği', paletteColor: 'Altın sarısı', gender: 'female' },
    { trend: 'şartröz', paletteColor: 'Lime yeşili', gender: 'female' },
    { trend: 'alev turuncusu', paletteColor: 'Domates kırmızısı', gender: 'male' },
    { trend: 'devetüyü', paletteColor: 'Açık camel', gender: 'male' },
  ],
  summer: [
    { trend: 'toz pembe', paletteColor: 'Pudra pembe', gender: 'female' },
    { trend: 'buz mavisi', paletteColor: 'Buz mavisi', gender: 'female' },
    { trend: 'koyu mor', paletteColor: 'Mürdüm', gender: 'female' },
  ],
  autumn: [
    { trend: 'kadife çiçeği', paletteColor: 'Altın', gender: 'female' },
    { trend: 'hardal', paletteColor: 'Hardal', gender: 'male' },
    { trend: 'zeytin yeşili', paletteColor: 'Zeytin yeşili', gender: 'male' },
    { trend: 'çikolata kahvesi', paletteColor: 'Kahve', gender: 'male' },
    { trend: 'devetüyü', paletteColor: 'Camel', gender: 'male' },
    { trend: 'alev turuncusu', paletteColor: 'Kiremit', gender: 'male' },
  ],
  winter: [
    // Karar #51: Kış paleti trendlerle yeniden düzenlendi (çikolata kahvesi → soğuk karşılığı Bitter kahve)
    { trend: 'kobalt mavisi', paletteColor: 'Kobalt mavisi', gender: 'common' },
    { trend: 'domates kırmızısı', paletteColor: 'Kırmızı', gender: 'common' },
    { trend: 'bordo', paletteColor: 'Koyu bordo', gender: 'common' },
    { trend: 'füme / antrasit', paletteColor: 'Antrasit', gender: 'common' },
    { trend: 'çikolata kahvesi', paletteColor: 'Bitter kahve', gender: 'common' },
    { trend: 'koyu mor', paletteColor: 'Koyu mor', gender: 'female' },
    { trend: 'buz mavisi', paletteColor: 'Buz mavisi', gender: 'female' },
  ],
}

// Kullanıcının paletindeki trend renkler: ortak + kendi cinsiyetinin listesi.
// Cinsiyet belirtilmediyse sadece ortak trendler.
export function paletteTrendsFor(season: string, gender: string): TrendMatch[] {
  return (trendMatches[season] ?? []).filter(
    (match) => match.gender === 'common' || match.gender === gender,
  )
}
