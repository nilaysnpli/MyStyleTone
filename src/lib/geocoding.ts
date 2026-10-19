import type { City } from '../types'

// Open-Meteo'nun cevabındaki, bizim kullandığımız alanlar
type GeocodingResponse = {
  results?: {
    id: number
    name: string
    latitude: number
    longitude: number
    admin1?: string
    country?: string
  }[]
}

// Şehir adına göre en fazla 5 sonuç döndürür (anahtar gerekmez)
export async function searchCities(query: string): Promise<City[]> {
  const url =
    'https://geocoding-api.open-meteo.com/v1/search' +
    `?name=${encodeURIComponent(query)}&count=5&language=tr`

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Şehir araması başarısız: ${response.status}`)
  }

  const data: GeocodingResponse = await response.json()

  // Sonuç yoksa Open-Meteo "results" alanını hiç göndermez
  if (!data.results) {
    return []
  }

  return data.results.map((result) => ({
    id: result.id,
    name: result.name,
    region: result.admin1,
    country: result.country,
    latitude: result.latitude,
    longitude: result.longitude,
  }))
}
