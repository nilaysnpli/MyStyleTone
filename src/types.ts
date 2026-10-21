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

// Gardırop etiketleri — değerler veritabanındaki CHECK kısıtlarıyla AYNI (create_wardrobe.sql)
export type WardrobeCategory = 'top' | 'bottom' | 'dress' | 'shoes' | 'outerwear' | 'accessory'
export type ClothingPattern = 'plain' | 'striped' | 'checked' | 'floral' | 'printed' | 'other'
export type ItemSeason = 'all' | Season

// tag-item'ın döndürdüğü etiketler (kullanıcı kaydetmeden önce düzeltebilir)
export type ItemTags = {
  category: WardrobeCategory
  color_name: string // Türkçe, ör. "lacivert"
  color_hex: string // ör. "#1F2A44"
  pattern: ClothingPattern
  seasons: ItemSeason[]
  description: string // ör. "uzun kollu keten gömlek"
}

// Gardıroptaki kayıtlı bir parça (wardrobe_items satırı + gösterim için fotoğraf linki)
export type WardrobeItem = ItemTags & {
  id: string
  image_path: string // Storage yolu: {user_id}/{id}.jpg
  created_at: string
  imageUrl: string | null // kısa ömürlü signed URL (1 saat); alınamadıysa null
}
