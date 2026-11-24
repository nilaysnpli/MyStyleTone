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

// Kombin önerisi (suggest-outfit, TRD §6) -------------------------------------

// Ortam seçimi — Edge Function'daki listeyle AYNI kodlar
export type Occasion = 'work' | 'school' | 'casual' | 'event' | 'sport' | 'date'

// Parça eklerken AI'ın palet yorumu (karar #40). Sadece ekranda gösterilir, kaydedilmez.
export type PaletteNote = {
  fit: 'good' | 'neutral' | 'avoid' // paletine uyuyor / nötr / kaçınılacak renge yakın
  comment: string // tek cümle: "Bu mercan bluz İlkbahar renk tipine çok yakışır."
}

// Kombin modu: gardıroptan mı, yoksa alışveriş ilhamı mı (karar #38)
export type OutfitMode = 'wardrobe' | 'shopping'

// Kombindeki tek bir parça
export type OutfitPiece = {
  slot: WardrobeCategory // kartta hangi satır: üst, alt, ayakkabı...
  source: 'start' | 'wardrobe' | 'generic' // senin fotoğrafın / gardırobun / genel öneri
  wardrobe_item_id?: string // sadece source 'wardrobe' ise
  image_url?: string // gardırop parçasının süreli fotoğraf linki (1 saat)
  search_query?: string // alışveriş modunda genel parça: Google'da aranacak metin
  name: string // ör. "Taba loafer"
  color_name: string
  color_hex: string
}

// Kombinin renk uyumu türü (karar #41); kodlar suggest-outfit ile AYNI
export type ColorHarmony = 'neutral_accent' | 'tone_on_tone' | 'analogous' | 'complementary'

// suggest-outfit'in döndürdüğü kart verisi
export type OutfitSuggestion = {
  harmony?: ColorHarmony // geçersiz gelirse sunucu göndermez
  title: string // ör. "Ofiste Rahat Şıklık"
  context: { city?: string; tempC?: number; condition?: string; occasion?: string }
  pieces: OutfitPiece[]
  reason: string
  weather_note?: string
}

// Gardırop analizi (karar #54) — analyze-wardrobe'un döndürdüğü veri. Kaydedilmez.
export type WardrobeAnalysisNote = {
  wardrobe_item_id: string
  name: string // parçanın tarifi ("Uzun kollu trençkot")
  color_name: string
  comment: string // AI'ın tek cümlelik yorumu
}

export type WardrobeGap = {
  category: WardrobeCategory
  name: string // "Koyu bordo deri çanta"
  color_name: string // her zaman paletteki bir renk
  reason: string
  search_query: string // "🔎 İnternette ara" için
}

export type WardrobeAnalysis = {
  season_name: string // "Kış"
  total: number // gardıroptaki parça sayısı
  matching: number // paletine uyan parça sayısı (sunucu hesaplar)
  summary: string
  strengths: WardrobeAnalysisNote[]
  reconsider: WardrobeAnalysisNote[]
  gaps: WardrobeGap[]
}

// Gardıroptaki kayıtlı bir parça (wardrobe_items satırı + gösterim için fotoğraf linki)
export type WardrobeItem = ItemTags & {
  id: string
  image_path: string // Storage yolu: {user_id}/{id}.jpg
  created_at: string
  imageUrl: string | null // kısa ömürlü signed URL (1 saat); alınamadıysa null
}
