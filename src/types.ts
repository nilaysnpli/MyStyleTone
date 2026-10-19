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
