// Ortak TypeScript tipleri (TRD.md'deki adlarla aynı)

// profiles.gender sütunundaki CHECK kuralıyla aynı 3 değer
export type Gender = 'female' | 'male' | 'unspecified'

// Şehir aramasından gelen bir sonuç (profiles: city_name, city_lat, city_lon)
export type City = {
  id: number
  name: string
  region?: string // il / eyalet, ör. "Kocaeli"; bazen boş gelir
  country?: string
  latitude: number
  longitude: number
}

// Renk analizi -------------------------------------------------------------

// profiles.season sütunundaki CHECK kuralıyla aynı 4 değer
export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

// Bir cevap seçeneği ve iki eksendeki puanı
export type ColorAnswerOption = {
  id: string
  label: string
  warmth: number // sıcak +1, soğuk -1, etkisiz 0
  depth: number // açık +1, koyu -1, etkisiz 0
}

export type ColorQuestion = {
  id: string
  text: string
  options: ColorAnswerOption[]
}

// Kullanıcının cevapları: soru id → seçilen cevap id (profiles.color_answers)
// ör. { veins: 'green', jewelry: 'gold' }
export type ColorAnswers = Record<string, string>

// Paletteki tek bir renk (ColorSwatch'a verilir)
export type PaletteColor = {
  name: string // Türkçe adı, ör. "Hardal"
  hex: string // ör. "#C9A227"
}

export type SeasonPalette = {
  name: string // ekranda görünen ad, ör. "Sonbahar"
  emoji: string
  colors: PaletteColor[] // yakışan renkler
  avoid: PaletteColor[] // kaçınılacak renkler
}
