// Kombin önerisi (TRD §6) — ŞİMDİLİK SADECE GENEL ÖNERİ (gardırop eşleştirmesi Hafta 5'te)
// Girdi: { startItem?: { imageBase64 }, occasion?, useWeather }
// Çıktı: { title, context, pieces, reason, weather_note? }
// Tek seferlik fotoğraf sadece Gemini'ye gider: Storage'a, tabloya veya loga YAZILMAZ (KVKK #6).
// Gemini'ye e-posta, id, isim veya koordinat GİTMEZ; hava sadece kısa metin olarak gider.

import { getUserClient } from '../_shared/auth.ts'
import { askGeminiJson, GeminiError } from '../_shared/gemini.ts'
import { corsHeaders, errorResponse, jsonResponse } from '../_shared/http.ts'
import { paletteNames } from '../_shared/palettes.ts'
import { getWeather, weatherToText, type Weather } from '../_shared/weather.ts'

// Ortam kodu → Türkçe (DESIGN.md'deki chip'lerle aynı adlar)
const occasionLabels: Record<string, string> = {
  work: 'İş',
  school: 'Okul',
  casual: 'Günlük',
  event: 'Davet',
  sport: 'Spor',
  date: 'Randevu',
}

const genderTexts: Record<string, string> = {
  female: 'kadın',
  male: 'erkek',
  unspecified: 'unisex (cinsiyet belirtilmedi)',
}

// Kartta parçalar hep bu sırayla görünür (DESIGN.md)
const SLOTS = ['top', 'bottom', 'dress', 'shoes', 'outerwear', 'accessory']
// Şimdilik sadece iki kaynak var; 'wardrobe' Hafta 5'te eklenecek
const SOURCES = ['start', 'generic']

// tag-item ile aynı sınır
const MAX_BASE64_LENGTH = 2_800_000

const responseSchema = {
  type: 'OBJECT',
  properties: {
    start_is_clothing: { type: 'BOOLEAN' },
    title: { type: 'STRING' },
    pieces: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          slot: { type: 'STRING', enum: SLOTS },
          source: { type: 'STRING', enum: SOURCES },
          name: { type: 'STRING' },
          color_name: { type: 'STRING' },
          color_hex: { type: 'STRING' },
        },
        required: ['slot', 'source', 'name', 'color_name', 'color_hex'],
      },
    },
    reason: { type: 'STRING' },
    weather_note: { type: 'STRING' },
  },
  required: ['start_is_clothing', 'title', 'pieces', 'reason'],
}

// Gemini'nin verdiği tek bir parça (doğrulandıktan sonra)
type OutfitPiece = {
  slot: string
  source: string
  name: string
  color_name: string
  color_hex: string
}

// Listeden rastgele `count` tane farklı eleman seçer.
// Her istekte farklı "öne çıkan renkler" → Gemini hep aynı güvenli nötrleri seçmesin.
function pickRandom(list: string[], count: number): string[] {
  const shuffled = [...list].sort(() => Math.random() - 0.5) // kopyayı karıştır
  return shuffled.slice(0, count)
}

// Ortama göre parçaların tarzı gerçekten farklı olsun
const occasionStyleHints: Record<string, string> = {
  work: 'derli toplu, ofise uygun (kumaş pantolon, gömlek, blazer, loafer gibi)',
  school: 'rahat ama özenli, bütün gün giyilebilir (jean, sweatshirt, sneaker gibi)',
  casual: 'rahat, gündelik (tişört, jean, şort, sneaker gibi)',
  event: 'şık, özel gün için (elbise veya takım, topuklu / klasik ayakkabı gibi)',
  sport: 'hareket rahatlığı veren spor giyim (eşofman, tayt, spor ayakkabı gibi)',
  date: 'şık ama rahat, özenli bir buluşma görünümü',
}

// tag-item ile aynı kural: sadece ilk harf büyük (Türkçe i → İ)
const capitalizeFirst = (text: string) =>
  text.trim().charAt(0).toLocaleUpperCase('tr') + text.trim().slice(1)

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // 1) Giriş yapmış kullanıcı mı? Bağlantı kullanıcı adına → profil sorgusunda RLS geçerli
  const supabase = await getUserClient(req)
  if (!supabase) {
    return errorResponse('UNAUTHORIZED', 'Lütfen tekrar giriş yap.', 401)
  }

  // 2) Girdiyi doğrula
  let body: { startItem?: unknown; occasion?: unknown; useWeather?: unknown }
  try {
    body = await req.json()
  } catch {
    return errorResponse('BAD_REQUEST', 'İstek okunamadı.', 400)
  }
  const { startItem, occasion, useWeather } = body

  if (occasion !== undefined && (typeof occasion !== 'string' || !(occasion in occasionLabels))) {
    return errorResponse('BAD_REQUEST', 'Ortam seçimi geçersiz.', 400)
  }
  if (typeof useWeather !== 'boolean') {
    return errorResponse('BAD_REQUEST', 'Hava durumu seçimi geçersiz.', 400)
  }

  let imageBase64: string | undefined
  if (startItem !== undefined) {
    const image = (startItem as { imageBase64?: unknown })?.imageBase64
    if (typeof image !== 'string' || image.length === 0) {
      return errorResponse('BAD_REQUEST', 'Başlangıç parçası geçersiz.', 400)
    }
    if (image.length > MAX_BASE64_LENGTH) {
      return errorResponse('BAD_REQUEST', 'Fotoğraf çok büyük.', 400)
    }
    imageBase64 = image
  }

  // 3) Profili oku (RLS: sadece kendi satırı gelir)
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('gender, season, city_name, city_lat, city_lon')
    .single()
  if (profileError || !profile) {
    console.error('suggest-outfit: profil okunamadı')
    return errorResponse('PROFILE_ERROR', 'Profilin okunamadı. Sayfayı yenileyip tekrar dene.', 500)
  }
  const palette = paletteNames[profile.season ?? '']
  if (!palette) {
    return errorResponse('NO_SEASON', 'Önce renk analizini tamamlaman gerekiyor.', 400)
  }

  // 4) Hava durumu (isteğe bağlı). Open-Meteo çalışmazsa havasız devam ederiz.
  let weather: Weather | null = null
  if (useWeather && profile.city_lat !== null && profile.city_lon !== null) {
    try {
      weather = await getWeather(profile.city_lat, profile.city_lon)
    } catch (error) {
      console.error('suggest-outfit: hava alınamadı:', error instanceof Error ? error.message : '')
    }
  }

  // 5) İstem
  const occasionText = occasion
    ? `${occasionLabels[occasion as string]} — ${occasionStyleHints[occasion as string]}`
    : 'belirtilmedi (günlük kullanım)'
  const accentColors = pickRandom(palette.colors, 2)
  const weatherText = weather ? weatherToText(profile.city_name ?? 'Şehir', weather) : 'dikkate alınmayacak'
  const startText = imageBase64
    ? `Kullanıcı bir fotoğraf yükledi. Fotoğraftaki TEK kıyafet parçası kombinin başlangıç parçasıdır:
onu source "start" olarak listeye koy ve kombini ona göre kur. Fotoğrafta insan varsa kişiyi değil, sadece kıyafeti değerlendir.
start_is_clothing: fotoğrafta bir kıyafet, ayakkabı veya aksesuar varsa true, yoksa false.`
    : `Başlangıç parçası yok; bütün parçaları sen öner. start_is_clothing: true yaz.`

  const prompt = `Sen sıcak ve samimi bir stil danışmanısın. Türkçe yaz, kullanıcıya "sen" diye hitap et.
Kullanıcı için tek bir kombin öner.
- Cinsiyet: ${genderTexts[profile.gender ?? 'unspecified'] ?? genderTexts.unspecified}
- Renk paleti (${palette.name}): ${palette.colors.join(', ')}
- Kaçınılacak renkler: ${palette.avoid.join(', ')}
- Ortam: ${occasionText}
- Hava: ${weatherText}

${startText}

Kurallar:
- Bu kombinde öne çıkacak renkler: ${accentColors.join(' ve ')}. Başlangıç parçası dışındaki en az bir parça bu renklerden biri olsun.
  Diğer parçalarda paletin geri kalanını kullan; her parçayı nötr renklerden (krem, gri, bej, camel) seçme.
- Kaçınılacak renkleri hiçbir parçada önerme (başlangıç parçası hariç).
- Parça türleri ortamın tarzına uysun.
- Kombin: ya üst (top) + alt (bottom) ya da elbise (dress); ayrıca ayakkabı (shoes).
  Hava veya ortam gerektiriyorsa dış giyim (outerwear), istersen 1 aksesuar (accessory) ekle. Her slot en fazla 1 kez.
- Cinsiyet erkekse elbise önerme. Unisex ise herkesin giyebileceği parçalar öner.
- Başlangıç parçası dışındaki her parça source "generic".
- name: parçanın kısa Türkçe adı, en fazla 4 kelime, ilk harfi büyük (ör. "Taba loafer"). Marka, ürün veya link yazma.
- color_name: kısa Türkçe renk adı, ilk harfi büyük. color_hex: #RRGGBB.
- title: 2–4 kelimelik başlık (ör. "Ofiste Rahat Şıklık").
- reason: 1–3 cümle; renklerin paletle ve ortamla nasıl uyduğunu anlat.
- weather_note: sadece hava dikkate alınıyorsa, 1 kısa cümlelik pratik öneri (ör. yağmur için su geçirmez ayakkabı). Yoksa boş bırak.`

  try {
    const result = (await askGeminiJson(prompt, responseSchema, imageBase64)) as Record<string, unknown>

    if (imageBase64 && result?.start_is_clothing === false) {
      return errorResponse(
        'NOT_CLOTHING',
        'Bu fotoğrafta bir kıyafet bulamadım. Kıyafeti yakından, düz bir zeminde çekmeyi dene.',
        422,
      )
    }

    // 6) Cevabı doğrula
    const { title, pieces, reason, weather_note } = result ?? {}
    if (
      typeof title !== 'string' || title.trim() === '' ||
      typeof reason !== 'string' || reason.trim() === '' ||
      !Array.isArray(pieces)
    ) {
      console.error('suggest-outfit: Gemini cevabı şemaya uymadı')
      return errorResponse('AI_ERROR', 'Kombin şu an önerilemedi. Tekrar dener misin?', 502)
    }

    // Kurallara uymayan parçayı atla (tüm kartı çöpe atmak yerine)
    const usedSlots = new Set<string>()
    const validPieces: OutfitPiece[] = []
    for (const piece of pieces as Record<string, unknown>[]) {
      const isValid =
        typeof piece?.slot === 'string' && SLOTS.includes(piece.slot) && !usedSlots.has(piece.slot) &&
        typeof piece.source === 'string' && SOURCES.includes(piece.source) &&
        typeof piece.name === 'string' && piece.name.trim() !== '' &&
        typeof piece.color_name === 'string' && piece.color_name.trim() !== '' &&
        typeof piece.color_hex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(piece.color_hex)
      if (!isValid) {
        continue
      }
      usedSlots.add(piece.slot as string)
      validPieces.push({
        slot: piece.slot as string,
        // Fotoğraf yoksa "start" olamaz
        source: imageBase64 ? (piece.source as string) : 'generic',
        name: capitalizeFirst(piece.name as string),
        color_name: capitalizeFirst(piece.color_name as string),
        color_hex: (piece.color_hex as string).toUpperCase(),
      })
    }
    if (validPieces.length < 2) {
      console.error('suggest-outfit: geçerli parça sayısı yetersiz')
      return errorResponse('AI_ERROR', 'Kombin şu an önerilemedi. Tekrar dener misin?', 502)
    }
    // Sabit sıra: Üst → Alt → Elbise → Ayakkabı → Dış giyim → Aksesuar
    validPieces.sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot))

    // Kartın bağlam satırı: "İzmir · 18°C · yağmurlu · İş"
    const context: { city?: string; tempC?: number; condition?: string; occasion?: string } = {}
    if (weather) {
      context.city = profile.city_name ?? undefined
      context.tempC = weather.tempC
      context.condition = weather.condition
    }
    if (occasion) {
      context.occasion = occasionLabels[occasion as string]
    }

    const weatherNote =
      weather && typeof weather_note === 'string' && weather_note.trim() !== '' ? weather_note.trim() : undefined

    return jsonResponse({
      title: title.trim(),
      context,
      pieces: validPieces,
      reason: reason.trim(),
      weather_note: weatherNote,
    })
  } catch (error) {
    if (error instanceof GeminiError && error.code === 'RATE_LIMIT') {
      return errorResponse('RATE_LIMIT', 'Şu an çok yoğunuz, bir dakika sonra tekrar dener misin?', 429)
    }
    // Sadece kısa hata mesajı (fotoğraf / istem / cevap asla)
    console.error('suggest-outfit:', error instanceof Error ? error.message : 'bilinmeyen hata')
    return errorResponse('AI_ERROR', 'Kombin şu an önerilemedi. Tekrar dener misin?', 502)
  }
})
