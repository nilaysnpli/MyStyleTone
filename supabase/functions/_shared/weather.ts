// Hava durumu: Open-Meteo'dan anlık durum + günün min/max değerleri (anahtar gerekmez).
// Gemini'ye koordinat değil, sadece bu dosyanın ürettiği kısa metin gider (KVKK).

// Kombin önerisinde kullandığımız hava bilgisi
export type Weather = {
  tempC: number // şu anki sıcaklık
  minC: number // bugünün en düşüğü
  maxC: number // bugünün en yükseği
  condition: string // Türkçe durum: "parçalı bulutlu"
  precipitationChance: number // bugün yağış ihtimali (%)
  windKmh: number // şu anki rüzgâr hızı
}

// Open-Meteo'nun cevabındaki, bizim kullandığımız alanlar
type ForecastResponse = {
  current?: { temperature_2m?: number; weather_code?: number; wind_speed_10m?: number }
  daily?: {
    temperature_2m_max?: number[]
    temperature_2m_min?: number[]
    precipitation_probability_max?: number[]
  }
}

// WMO hava kodu → Türkçe. Open-Meteo bu uluslararası kodları kullanır.
const weatherCodeLabels: Record<number, string> = {
  0: 'açık',
  1: 'çoğunlukla açık',
  2: 'parçalı bulutlu',
  3: 'kapalı',
  45: 'sisli',
  48: 'kırağılı sis',
  51: 'hafif çiseleyen',
  53: 'çiseleyen',
  55: 'yoğun çiseleyen',
  56: 'dondurucu çisenti',
  57: 'yoğun dondurucu çisenti',
  61: 'hafif yağmurlu',
  63: 'yağmurlu',
  65: 'şiddetli yağmurlu',
  66: 'dondurucu yağmur',
  67: 'şiddetli dondurucu yağmur',
  71: 'hafif karlı',
  73: 'karlı',
  75: 'yoğun karlı',
  77: 'kar taneli',
  80: 'hafif sağanak yağışlı',
  81: 'sağanak yağışlı',
  82: 'şiddetli sağanak yağışlı',
  85: 'hafif kar sağanaklı',
  86: 'yoğun kar sağanaklı',
  95: 'gök gürültülü fırtına',
  96: 'dolulu fırtına',
  99: 'şiddetli dolulu fırtına',
}

export function weatherCodeToTurkish(code: number): string {
  return weatherCodeLabels[code] ?? 'bilinmeyen hava'
}

// Koordinattan bugünün havasını getirir. Başarısız olursa hata fırlatır;
// çağıran fonksiyon (suggest-outfit) havasız devam etmeyi seçebilir.
export async function getWeather(latitude: number, longitude: number): Promise<Weather> {
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${latitude}&longitude=${longitude}` +
    '&current=temperature_2m,precipitation,weather_code,wind_speed_10m' +
    '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
    '&timezone=auto&forecast_days=1'

  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) }) // 10 sn sınır
  if (!response.ok) {
    throw new Error(`Open-Meteo hata kodu: ${response.status}`)
  }

  const data: ForecastResponse = await response.json()
  const tempC = data.current?.temperature_2m
  const code = data.current?.weather_code
  const minC = data.daily?.temperature_2m_min?.[0]
  const maxC = data.daily?.temperature_2m_max?.[0]

  // Bunlar olmadan anlamlı bir hava metni yazamayız
  if (tempC === undefined || code === undefined || minC === undefined || maxC === undefined) {
    throw new Error('Open-Meteo cevabında beklenen alanlar yok')
  }

  return {
    tempC: Math.round(tempC),
    minC: Math.round(minC),
    maxC: Math.round(maxC),
    condition: weatherCodeToTurkish(code),
    precipitationChance: data.daily?.precipitation_probability_max?.[0] ?? 0,
    windKmh: Math.round(data.current?.wind_speed_10m ?? 0),
  }
}

// Gemini istemine girecek kısa metin:
// "İzmir: şu an 15°C, kapalı; bugün 13–23°C, yağış ihtimali %98"
export function weatherToText(cityName: string, weather: Weather): string {
  let text =
    `${cityName}: şu an ${weather.tempC}°C, ${weather.condition}; ` +
    `bugün ${weather.minC}–${weather.maxC}°C, yağış ihtimali %${weather.precipitationChance}`

  // 30 km/s üstü rüzgâr kıyafeti etkiler (etek, şemsiye...), sadece o zaman söyle
  if (weather.windKmh >= 30) {
    text += `, rüzgârlı (${weather.windKmh} km/s)`
  }
  return text
}
