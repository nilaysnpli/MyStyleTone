// Kıyafet fotoğrafını etiketler (TRD §6)
// Girdi: { imageBase64 } (tarayıcıda küçültülmüş, EXIF'siz JPEG)
// Çıktı: { category, color_name, color_hex, pattern, seasons, description, palette_note? }
// palette_note (karar #40): parça kullanıcının renk paletine uyuyor mu + 1 cümle yorum.
//   Aynı Gemini isteğinde gelir (ek çağrı yok); sadece ekranda gösterilir, veritabanına YAZILMAZ.
// HİÇBİR ŞEY KAYDETMEZ: kullanıcı etiketleri onaylayınca kayıt tarayıcıdan yapılır.
// Fotoğraf ve base64 veri asla loglanmaz (KVKK).

import { getUserClient } from '../_shared/auth.ts'
import { askGeminiJson, GeminiError } from '../_shared/gemini.ts'
import { corsHeaders, errorResponse, jsonResponse } from '../_shared/http.ts'
import { paletteNames } from '../_shared/palettes.ts'

// Veritabanındaki CHECK kısıtlarıyla AYNI listeler (create_wardrobe.sql)
const CATEGORIES = ['top', 'bottom', 'dress', 'shoes', 'outerwear', 'accessory']
const PATTERNS = ['plain', 'striped', 'checked', 'floral', 'printed', 'other']
const SEASONS = ['all', 'spring', 'summer', 'autumn', 'winter']
// Palet uyumu: good = paletindeki bir renge yakın, avoid = kaçınılacak renge yakın, neutral = ikisi de değil
const PALETTE_FITS = ['good', 'neutral', 'avoid']

// Kaçınılacak renk → aynı aileden sayılan renk adı parçaları (küçük harf).
// Güvenlik ağı: Gemini "Krem" gibi bir adı Kış'a uygun bulsa bile sunucu ⚠ yapar.
// Anahtarlar _shared/palettes.ts'teki avoid adlarıyla AYNI olmalı.
const avoidFamilyWords: Record<string, string[]> = {
  'Bej': ['bej', 'krem', 'ekru', 'fildişi', 'kum', 'ten rengi', 'taş rengi', 'camel', 'deve tüyü'],
  'Turuncu': ['turuncu', 'oranj', 'mandalina', 'kayısı'],
  'Hardal': ['hardal'],
  'Siyah': ['siyah'],
  'Saf siyah': ['siyah'],
  'Gümüş gri': ['gümüş'],
  'Buz mavisi': ['buz mavisi'],
  'Buz pembesi': ['buz pembesi'],
  'Neon renkler': ['neon'],
  'Saf beyaz': ['saf beyaz', 'kar beyazı'],
}

// Yüze yakın kategoriler: kaçınılacak renk burada yüzü soluk gösterebilir
const FACE_NEAR_CATEGORIES = ['top', 'dress', 'outerwear']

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
    palette_fit: { type: 'STRING', enum: PALETTE_FITS },
    palette_comment: { type: 'STRING' },
  },
  // palette_* burada zorunlu değil (renk analizi yoksa istenmez). Renk analizi VARSA aşağıda
  // paletteSchema ile zorunlu yapılır: zorunlu olmayan alanı model sık sık atlıyordu (kutu hiç çıkmıyordu).
  required: ['is_clothing', 'category', 'color_name', 'color_hex', 'pattern', 'seasons', 'description'],
}

// Aynı şema + palette_* zorunlu (spread ile kopya; asıl şema değişmez)
const paletteSchema = {
  ...responseSchema,
  required: [...responseSchema.required, 'palette_fit', 'palette_comment'],
}

const basePrompt = `Fotoğraftaki TEK bir kıyafet veya aksesuar parçasını etiketle.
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

  // 1) Giriş yapmış kullanıcı mı? Bağlantı kullanıcı adına → profil okumada RLS geçerli
  const supabase = await getUserClient(req)
  if (!supabase) {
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

  // 3) Renk tipi (sadece palet yorumu için). Okunamazsa yorumsuz etiketleriz.
  const { data: profile } = await supabase.from('profiles').select('season').single()
  const palette = paletteNames[profile?.season ?? '']
  const prompt = palette
    ? `${basePrompt}
- Kullanıcının renk tipi: ${palette.name}. Paleti: ${palette.colors.join(', ')}. Kaçınılacak renkler: ${palette.avoid.join(', ')}.
- palette_fit: parçanın baskın rengi paletteki bir renge yakınsa "good", kaçınılacak bir renge yakınsa "avoid", ikisi de değilse "neutral".
  Renk AİLESİNE ve sıcak/soğuk alt tonuna göre karar ver, sadece ada göre değil:
  krem, ekru, fildişi, kum, taş, ten rengi, açık camel → bej ailesi (sıcak); kırık beyaz/krem "Saf beyaz" DEĞİLDİR.
  Saf siyah ile antrasit/kömür grisi, buz tonları ile pastel tonlar da aynı şey değildir.
- palette_comment: kullanıcıya "sen" diye hitap eden TEK kısa cümle. "${palette.name} renk tipin" de, "mevsim" deme.
  good → neden yakıştığını söyle. neutral → hangi paletteki renklerle iyi durduğunu söyle.
  avoid → yüze yakın parçaysa (top, dress, outerwear) yüzünü soluk gösterebileceğini ve yüzün yanına paletinden bir renk
  (ör. eşarp) koymayı öner; yüzden uzak parçaysa (bottom, shoes, accessory) rahatça kullanabileceğini söyle.`
    : basePrompt

  try {
    // 4) Gemini'ye fotoğraf + istem
    const result = (await askGeminiJson(prompt, palette ? paletteSchema : responseSchema, imageBase64)) as Record<
      string,
      unknown
    >

    if (result?.is_clothing === false) {
      return errorResponse(
        'NOT_CLOTHING',
        'Bu fotoğrafta bir kıyafet bulamadım. Kıyafeti yakından, düz bir zeminde çekmeyi dene.',
        422,
      )
    }

    // 5) Cevabı doğrula: veritabanı kısıtlarına uymayan hiçbir şey tarayıcıya gitmesin
    const { category, color_name, color_hex, pattern, seasons, description, palette_fit, palette_comment } =
      result ?? {}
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

    // Palet yorumu: sadece ikisi de geçerliyse gönderilir; değilse yorumsuz devam (etiketler yine gider)
    let paletteNote =
      palette &&
      typeof palette_fit === 'string' && PALETTE_FITS.includes(palette_fit) &&
      typeof palette_comment === 'string' && palette_comment.trim() !== ''
        ? { fit: palette_fit, comment: palette_comment.trim() }
        : undefined

    // Güvenlik ağı: renk adı kaçınılacak bir rengin ailesindeyse sonuç ⚠ olur (sadece uyarı EKLER, kaldırmaz)
    if (palette && paletteNote?.fit !== 'avoid') {
      const lowerColorName = (color_name as string).toLocaleLowerCase('tr')
      const matchedAvoid = palette.avoid.find((avoidName) =>
        (avoidFamilyWords[avoidName] ?? [avoidName.toLocaleLowerCase('tr')]).some((word) =>
          lowerColorName.includes(word)
        )
      )
      if (matchedAvoid) {
        const shownName = capitalizeFirst(color_name as string)
        const comment = FACE_NEAR_CATEGORIES.includes(category as string)
          ? `${shownName}, ${palette.name} renk tipinde kaçınılacak ${matchedAvoid.toLocaleLowerCase('tr')} ailesinden; yüzüne yakın giyince seni soluk gösterebilir. Yüzünün yanına paletinden bir renk (ör. bir eşarp) eklemeyi dene.`
          : `${shownName}, ${palette.name} renk tipinde kaçınılacak ${matchedAvoid.toLocaleLowerCase('tr')} ailesinden ama yüzünden uzak durduğu için rahatça kullanabilirsin.`
        paletteNote = { fit: 'avoid', comment }
      }
    }

    return jsonResponse({
      category,
      color_name: capitalizeFirst(color_name as string),
      color_hex: (color_hex as string).toUpperCase(),
      pattern,
      seasons: cleanSeasons,
      description: capitalizeFirst(description as string),
      palette_note: paletteNote,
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
