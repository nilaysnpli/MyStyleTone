// Gardırop analizi (karar #54): gardırop paletine ne kadar uyuyor, güçlü yanlar, gözden geçirilecekler, eksikler.
// Girdi: yok (kim olduğu token'dan; gardırop ve profil kullanıcı adına, RLS ile okunur).
// Çıktı: { season_name, total, matching, summary, strengths[], reconsider[], gaps[] }
// Gemini'ye SADECE metin etiketleri gider (fotoğraf yok), parçalar gerçek id yerine P1, P2… numarasıyla.
// HİÇBİR ŞEY KAYDETMEZ. İstem, cevap ve etiketler loglanmaz (KVKK).

import { getUserClient } from '../_shared/auth.ts'
import { FACE_NEAR_CATEGORIES, matchAvoidColor } from '../_shared/avoidColors.ts'
import { askGeminiJson, GeminiError } from '../_shared/gemini.ts'
import { corsHeaders, errorResponse, jsonResponse } from '../_shared/http.ts'
import { paletteNames } from '../_shared/palettes.ts'
import { paletteTrendsFor, trendSeasonName } from '../_shared/trends.ts'

const CATEGORIES = ['top', 'bottom', 'dress', 'shoes', 'outerwear', 'accessory']
const FITS = ['good', 'neutral', 'avoid']
const MIN_ITEMS = 3 // daha azıyla "analiz" anlamlı olmaz
const MAX_LIST = 3 // her listede en fazla 3 madde (kart kısa kalsın)

const genderTexts: Record<string, string> = {
  female: 'kadın',
  male: 'erkek',
  unspecified: 'unisex (cinsiyet belirtilmedi)',
}
const genderSearchWords: Record<string, string> = { female: 'kadın', male: 'erkek', unspecified: '' }

// wardrobe_items'tan okuduğumuz sütunlar (image_path gerekmez: fotoğrafı tarayıcı zaten gösteriyor)
type WardrobeRow = {
  id: string
  category: string
  color_name: string
  color_hex: string
  pattern: string
  description: string
}

// Tarayıcıya giden parça yorumu
type ItemNote = { wardrobe_item_id: string; name: string; color_name: string; comment: string }
type Gap = { category: string; name: string; color_name: string; reason: string; search_query: string }

const refComment = {
  type: 'OBJECT',
  properties: { ref: { type: 'STRING' }, comment: { type: 'STRING' } },
  required: ['ref', 'comment'],
}

// Sıra önemli (propertyOrdering): model önce parçaları tek tek değerlendirsin, özeti SONRA yazsın
const responseSchema = {
  type: 'OBJECT',
  properties: {
    item_fits: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: { ref: { type: 'STRING' }, fit: { type: 'STRING', enum: FITS } },
        required: ['ref', 'fit'],
      },
    },
    strengths: { type: 'ARRAY', items: refComment },
    reconsider: { type: 'ARRAY', items: refComment },
    gaps: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          category: { type: 'STRING', enum: CATEGORIES },
          name: { type: 'STRING' },
          color_name: { type: 'STRING' },
          reason: { type: 'STRING' },
        },
        required: ['category', 'name', 'color_name', 'reason'],
      },
    },
    summary: { type: 'STRING' },
  },
  required: ['item_fits', 'strengths', 'reconsider', 'gaps', 'summary'],
  propertyOrdering: ['item_fits', 'strengths', 'reconsider', 'gaps', 'summary'],
}

const isNonEmptyText = (value: unknown, maxLength: number): value is string =>
  typeof value === 'string' && value.trim() !== '' && value.trim().length <= maxLength

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // 1) Giriş yapmış kullanıcı mı? Bağlantı kullanıcı adına → RLS: sadece kendi profili ve parçaları
  const supabase = await getUserClient(req)
  if (!supabase) {
    return errorResponse('UNAUTHORIZED', 'Lütfen tekrar giriş yap.', 401)
  }

  // 2) Profil: renk tipi şart
  const { data: profile, error: profileError } = await supabase.from('profiles').select('gender, season').single()
  if (profileError || !profile) {
    console.error('analyze-wardrobe: profil okunamadı')
    return errorResponse('PROFILE_ERROR', 'Profilin okunamadı. Sayfayı yenileyip tekrar dene.', 500)
  }
  const palette = paletteNames[profile.season ?? '']
  if (!palette) {
    return errorResponse('NO_SEASON', 'Önce renk analizini tamamlaman gerekiyor.', 400)
  }
  const gender = profile.gender ?? 'unspecified'

  // 3) Gardırop: sadece metin etiketleri
  const { data: rows, error: wardrobeError } = await supabase
    .from('wardrobe_items')
    .select('id, category, color_name, color_hex, pattern, description')
    .order('created_at', { ascending: true })
  if (wardrobeError) {
    console.error('analyze-wardrobe: gardırop okunamadı')
    return errorResponse('WARDROBE_ERROR', 'Gardırobun okunamadı. Tekrar dener misin?', 500)
  }
  const wardrobe = (rows ?? []) as WardrobeRow[]
  if (wardrobe.length < MIN_ITEMS) {
    return errorResponse('TOO_FEW_ITEMS', `Analiz için gardırobunda en az ${MIN_ITEMS} parça olmalı.`, 400)
  }
  // Kısa numara → gerçek parça. Gemini sadece numarayı görür.
  const wardrobeByRef = new Map<string, WardrobeRow>()
  wardrobe.forEach((item, index) => wardrobeByRef.set(`P${index + 1}`, item))

  const trends = paletteTrendsFor(profile.season ?? '', gender)
  const trendLine =
    trends.length > 0
      ? `Paletindeki trend renkler (${trendSeasonName}): ${trends.map((t) => `${t.paletteColor} (${t.trend} trendi)`).join(', ')}`
      : 'Paletindeki trend renkler: yok — trendden bahsetme'
  const allowedGapCategories = gender === 'male' ? CATEGORIES.filter((c) => c !== 'dress') : CATEGORIES

  // 4) İstem
  const prompt = `Sen sıcak ve samimi bir renk ve stil danışmanısın. Kullanıcının gardırobunu RENK PALETİNE göre değerlendir.
Kullanıcıya "sen" diye hitap et. "${palette.name} renk tipin" de, "${palette.name} mevsimi" deme (renk tipi takvim mevsimi değildir).

- Cinsiyet: ${genderTexts[gender] ?? genderTexts.unspecified}
- Renk tipi: ${palette.name}
- Renk paleti: ${palette.colors.join(', ')}
- Kaçınılacak renkler: ${palette.avoid.join(', ')}
- ${trendLine}

Gardırop (numara: kategori, renk adı (renk kodu), desen, tarif):
${wardrobe
  .map((item, index) => `P${index + 1}: ${item.category}, ${item.color_name} (${item.color_hex}), ${item.pattern}, ${item.description}`)
  .join('\n')}

Kurallar:
- item_fits: HER parça için bir satır (ref = P numarası). fit: rengi paletteki bir renge yakınsa "good", kaçınılacak
  bir renge yakınsa "avoid", ikisi de değilse "neutral". Renk AİLESİNE ve sıcak/soğuk alt tonuna göre karar ver, sadece
  ada göre değil: krem, ekru, fildişi, kum, ten rengi, açık camel → bej ailesi (sıcak); kırık beyaz/krem "Saf beyaz" değildir.
- strengths: paletine en iyi uyan en fazla ${MAX_LIST} parça (fit "good" olanlardan). comment: TEK kısa cümle, neden iyi bir
  temel olduğunu söyle (ör. hangi palet renkleriyle kombinlenir).
- reconsider: paletine uymayan en fazla ${MAX_LIST} parça (fit "avoid" ya da "neutral"). ATMASINI söyleme; nasıl
  kullanacağını öner. Yüze yakın parçada (top, dress, outerwear) yüzün yanına paletinden bir renk (eşarp, yaka) koymayı;
  yüzden uzak parçada (bottom, shoes, accessory) rahatça kullanabileceğini söyle. comment: TEK kısa cümle.
- gaps: gardırobu paletine yaklaştıracak en fazla ${MAX_LIST} EKSİK parça. Gardırobunda zaten olan türü tekrar önerme.
  category: ${allowedGapCategories.join(', ')}. color_name: SADECE paletteki adlardan biri, aynen yaz.
  name: rengiyle birlikte kısa parça tarifi, en fazla 5 kelime, ilk harfi büyük, marka yok (ör. "Koyu bordo deri çanta").
  Canlı renkleri üst, elbise, eşarp veya küçük çantada öner; pantolon, etek, mont, bot nötr renkte olsun.
  Kırmızı ailesini mavi ailesiyle eşleştirme. Bir trend renk paletinde varsa önerilerden birinde onu kullan ve
  reason'da "bu sezonun trend rengi" de. reason: TEK kısa cümle, bu parça neden gardırobuna iyi gelir.
- summary: 2–3 cümle. Gardırobun genel olarak paletine ne kadar uyduğunu ve en önemli tavsiyeni söyle.
  SAYI YAZMA (kaç parçanın uyduğunu ekran ayrıca gösteriyor). Yargılayıcı olma, cesaretlendir.`

  try {
    // 5) Tek Gemini isteği
    const result = (await askGeminiJson(prompt, responseSchema)) as Record<string, unknown>

    // 6) Doğrulama + sunucunun kesin kuralları
    // 6a) Her parçanın uyumu: Gemini önerir, sunucu kesinleştirir
    const fitByRef = new Map<string, string>()
    if (Array.isArray(result?.item_fits)) {
      for (const entry of result.item_fits as Record<string, unknown>[]) {
        if (typeof entry?.ref === 'string' && wardrobeByRef.has(entry.ref) && FITS.includes(entry.fit as string)) {
          fitByRef.set(entry.ref, entry.fit as string)
        }
      }
    }
    const lowerPaletteColors = palette.colors.map((color) => color.toLocaleLowerCase('tr'))
    const finalFit = new Map<string, string>()
    for (const [ref, item] of wardrobeByRef) {
      let fit = fitByRef.get(ref) ?? 'neutral' // Gemini atladıysa "nötr"
      const lowerName = item.color_name.toLocaleLowerCase('tr')
      // Adı paletteki bir rengi içeriyorsa (ör. "Koyu lacivert" → Lacivert) uyumlu say
      if (fit !== 'avoid' && lowerPaletteColors.some((color) => lowerName.includes(color))) fit = 'good'
      // Güvenlik ağı (karar #46): kaçınılacak aileden bir adsa her durumda ⚠
      if (matchAvoidColor(item.color_name, palette.avoid)) fit = 'avoid'
      finalFit.set(ref, fit)
    }
    // Sayıyı model değil sunucu hesaplar
    const matching = [...finalFit.values()].filter((fit) => fit === 'good').length

    // 6b) Parça yorumları: numara geçerli mi, tekrar mı, uyum listeye uygun mu?
    const toNotes = (list: unknown, allowedFits: string[]): ItemNote[] => {
      const notes: ItemNote[] = []
      const usedRefs = new Set<string>()
      if (!Array.isArray(list)) return notes
      for (const entry of list as Record<string, unknown>[]) {
        const ref = entry?.ref
        if (typeof ref !== 'string' || usedRefs.has(ref) || !isNonEmptyText(entry.comment, 200)) continue
        const item = wardrobeByRef.get(ref)
        if (!item || !allowedFits.includes(finalFit.get(ref) ?? '')) continue
        usedRefs.add(ref)
        notes.push({
          wardrobe_item_id: item.id,
          name: item.description,
          color_name: item.color_name,
          comment: (entry.comment as string).trim(),
        })
        if (notes.length === MAX_LIST) break
      }
      return notes
    }
    const strengths = toNotes(result?.strengths, ['good'])
    const reconsider = toNotes(result?.reconsider, ['avoid', 'neutral'])

    // Yüze yakın ⚠ parçayı Gemini listeye koymadıysa sunucu ekler (trençkot dersi)
    for (const [ref, item] of wardrobeByRef) {
      if (reconsider.length >= MAX_LIST) break
      const avoidName = matchAvoidColor(item.color_name, palette.avoid)
      const alreadyListed = reconsider.some((note) => note.wardrobe_item_id === item.id)
      if (finalFit.get(ref) === 'avoid' && avoidName && FACE_NEAR_CATEGORIES.includes(item.category) && !alreadyListed) {
        reconsider.push({
          wardrobe_item_id: item.id,
          name: item.description,
          color_name: item.color_name,
          comment: `${palette.name} renk tipinde kaçınılacak ${avoidName.toLocaleLowerCase('tr')} ailesinden; yüzünün yanına paletinden bir renk (ör. bir eşarp) ekleyerek giyebilirsin.`,
        })
      }
    }

    // 6c) Eksik parçalar: kategori listede, renk paletin içinde, metinler makul uzunlukta
    const genderWord = genderSearchWords[gender] ?? ''
    const gaps: Gap[] = []
    if (Array.isArray(result?.gaps)) {
      for (const entry of result.gaps as Record<string, unknown>[]) {
        const paletteColor = palette.colors.find(
          (color) => color.toLocaleLowerCase('tr') === String(entry?.color_name ?? '').trim().toLocaleLowerCase('tr'),
        )
        if (
          typeof entry?.category !== 'string' || !allowedGapCategories.includes(entry.category) ||
          !paletteColor || !isNonEmptyText(entry.name, 60) || !isNonEmptyText(entry.reason, 200)
        ) continue
        const name = (entry.name as string).trim()
        gaps.push({
          category: entry.category,
          name,
          color_name: paletteColor, // paletteki yazımıyla
          reason: (entry.reason as string).trim(),
          search_query: `${name} ${genderWord}`.trim(),
        })
        if (gaps.length === MAX_LIST) break
      }
    }

    if (!isNonEmptyText(result?.summary, 600)) {
      console.error('analyze-wardrobe: Gemini cevabı şemaya uymadı')
      return errorResponse('AI_ERROR', 'Gardırobun analiz edilemedi. Tekrar dener misin?', 502)
    }

    return jsonResponse({
      season_name: palette.name,
      total: wardrobe.length,
      matching,
      summary: (result.summary as string).trim(),
      strengths,
      reconsider,
      gaps,
    })
  } catch (error) {
    if (error instanceof GeminiError && error.code === 'RATE_LIMIT') {
      return errorResponse('RATE_LIMIT', 'Şu an çok yoğunuz. Birkaç dakika sonra tekrar dener misin?', 429)
    }
    console.error('analyze-wardrobe:', error instanceof Error ? error.message : 'bilinmeyen hata')
    return errorResponse('AI_ERROR', 'Gardırobun analiz edilemedi. Tekrar dener misin?', 502)
  }
})
