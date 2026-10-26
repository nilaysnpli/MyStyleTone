// Kıyafet fotoğrafını etiketler (TRD §6)
// Girdi: { imageBase64 } (tarayıcıda küçültülmüş, EXIF'siz JPEG)
// Çıktı: { category, color_name, color_hex, pattern, seasons, description }
// HİÇBİR ŞEY KAYDETMEZ: kullanıcı etiketleri onaylayınca kayıt tarayıcıdan yapılır.
// Fotoğraf ve base64 veri asla loglanmaz (KVKK).

import { getUserClient } from '../_shared/auth.ts'
import { askGeminiJson, GeminiError } from '../_shared/gemini.ts'
import { corsHeaders, errorResponse, jsonResponse } from '../_shared/http.ts'

// Veritabanındaki CHECK kısıtlarıyla AYNI listeler (create_wardrobe.sql)
const CATEGORIES = ['top', 'bottom', 'dress', 'shoes', 'outerwear', 'accessory']
const PATTERNS = ['plain', 'striped', 'checked', 'floral', 'printed', 'other']
const SEASONS = ['all', 'spring', 'summer', 'autumn', 'winter']

// Bucket sınırı 2 MB; base64 dosyayı ~%33 büyütür → en fazla ~2,8 milyon karakter
const MAX_BASE64_LENGTH = 2_800_000

// Gemini'den istediğimiz JSON: enum = sadece bu değerlerden biri
const responseSchema = {
  type: 'OBJECT',
  properties: {
    is_clothing: { type: 'BOOLEAN' },
    category: { type: 'STRING', enum: CATEGORIES },
    color_name: { type: 'STRING' },
    color_hex: { type: 'STRING' },
    pattern: { type: 'STRING', enum: PATTERNS },
    seasons: { type: 'ARRAY', items: { type: 'STRING', enum: SEASONS } },
    description: { type: 'STRING' },
  },
  required: ['is_clothing', 'category', 'color_name', 'color_hex', 'pattern', 'seasons', 'description'],
}

const prompt = `Fotoğraftaki TEK bir kıyafet veya aksesuar parçasını etiketle.
Fotoğrafta insan varsa kişiyi değil, sadece kıyafeti değerlendir.
- is_clothing: fotoğrafta bir kıyafet, ayakkabı veya aksesuar varsa true, yoksa false.
- category: top (tişört, gömlek, kazak, bluz), bottom (pantolon, etek, şort), dress (elbise, tulum),
  shoes, outerwear (ceket, mont, kaban, hırka), accessory (çanta, şapka, kemer, atkı, takı).
- color_name: baskın rengin kısa Türkçe adı, ilk harfi büyük (ör. "Lacivert", "Krem", "Açık mavi").
- color_hex: baskın rengin #RRGGBB kodu.
- pattern: plain (düz), striped (çizgili), checked (ekose/kareli), floral (çiçekli), printed (baskılı/desenli), other.
- seasons: uygun mevsimler; her mevsime uygunsa sadece ["all"].
- description: parçanın Türkçe, kısa tarifi, en fazla 6 kelime, ilk harfi büyük (ör. "Uzun kollu keten gömlek"). Marka yazma.`

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // 1) Giriş yapmış kullanıcı mı?
  if (!(await getUserClient(req))) {
    return errorResponse('UNAUTHORIZED', 'Lütfen tekrar giriş yap.', 401)
  }

  // 2) Girdi: base64 metin mi, makul boyutta mı?
  let imageBase64: unknown
  try {
    imageBase64 = (await req.json())?.imageBase64
  } catch {
    return errorResponse('BAD_REQUEST', 'İstek okunamadı.', 400)
  }
  if (typeof imageBase64 !== 'string' || imageBase64.length === 0) {
    return errorResponse('BAD_REQUEST', 'Fotoğraf bulunamadı.', 400)
  }
  if (imageBase64.length > MAX_BASE64_LENGTH) {
    return errorResponse('BAD_REQUEST', 'Fotoğraf çok büyük.', 400)
  }

  try {
    // 3) Gemini'ye fotoğraf + istem
    const result = (await askGeminiJson(prompt, responseSchema, imageBase64)) as Record<string, unknown>

    if (result?.is_clothing === false) {
      return errorResponse(
        'NOT_CLOTHING',
        'Bu fotoğrafta bir kıyafet bulamadım. Kıyafeti yakından, düz bir zeminde çekmeyi dene.',
        422,
      )
    }

    // 4) Cevabı doğrula: veritabanı kısıtlarına uymayan hiçbir şey tarayıcıya gitmesin
    const { category, color_name, color_hex, pattern, seasons, description } = result ?? {}
    const isValid =
      typeof category === 'string' && CATEGORIES.includes(category) &&
      typeof color_name === 'string' && color_name.trim() !== '' &&
      typeof color_hex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(color_hex) &&
      typeof pattern === 'string' && PATTERNS.includes(pattern) &&
      Array.isArray(seasons) && seasons.length > 0 &&
      seasons.every((season) => typeof season === 'string' && SEASONS.includes(season)) &&
      typeof description === 'string' && description.trim() !== ''

    if (!isValid) {
      console.error('tag-item: Gemini cevabı şemaya uymadı')
      return errorResponse('AI_ERROR', 'Fotoğraf etiketlenemedi. Tekrar dener misin?', 502)
    }

    // Sadece ilk harfi büyüt (Türkçe: i → İ). Tarayıcıdaki capitalizeFirst ile aynı kural.
    const capitalizeFirst = (text: string) =>
      text.trim().charAt(0).toLocaleUpperCase('tr') + text.trim().slice(1)

    // Buraya geldiysek tipler doğrulandı; TypeScript'e bunu açıkça söylüyoruz
    const seasonList = seasons as string[]
    // "all" başka mevsimlerle birlikte geldiyse sadece "all" kalsın; tekrarları at
    const cleanSeasons = seasonList.includes('all') ? ['all'] : [...new Set(seasonList)]

    return jsonResponse({
      category,
      color_name: capitalizeFirst(color_name as string),
      color_hex: (color_hex as string).toUpperCase(),
      pattern,
      seasons: cleanSeasons,
      description: capitalizeFirst(description as string),
    })
  } catch (error) {
    if (error instanceof GeminiError && error.code === 'RATE_LIMIT') {
      return errorResponse('RATE_LIMIT', 'Şu an çok yoğunuz. Birkaç dakika sonra tekrar dener misin?', 429)
    }
    // Sadece kısa hata mesajı (fotoğraf / base64 asla)
    console.error('tag-item:', error instanceof Error ? error.message : 'bilinmeyen hata')
    return errorResponse('AI_ERROR', 'Fotoğraf etiketlenemedi. Tekrar dener misin?', 502)
  }
})
