// Renk analizi sonucu için 2–4 cümlelik kişisel açıklama (TRD §6)
// Girdi: { season, warmth, depth } → Çıktı: { explanation }
// Gemini'ye sadece mevsim ve puanlar gider; e-posta, id, isim GİTMEZ (KVKK).

import { createClient } from 'npm:@supabase/supabase-js@2'
import { askGeminiJson, GeminiError } from '../_shared/gemini.ts'
import { corsHeaders, errorResponse, jsonResponse } from '../_shared/http.ts'

const seasonNames: Record<string, string> = {
  spring: 'İlkbahar',
  summer: 'Yaz',
  autumn: 'Sonbahar',
  winter: 'Kış',
}

// Gemini'den istediğimiz JSON'un şekli
const responseSchema = {
  type: 'OBJECT',
  properties: {
    explanation: { type: 'STRING' },
  },
  required: ['explanation'],
}

Deno.serve(async (req) => {
  // Tarayıcının "izin var mı?" ön isteği (CORS)
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // 1) Giriş yapmış kullanıcı mı? Token'ı Supabase Auth'a sorarak doğrula.
  const authHeader = req.headers.get('Authorization')
  if (!authHeader) {
    return errorResponse('UNAUTHORIZED', 'Lütfen tekrar giriş yap.', 401)
  }
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: authHeader } } },
  )
  const { error: userError } = await supabase.auth.getUser()
  if (userError) {
    return errorResponse('UNAUTHORIZED', 'Lütfen tekrar giriş yap.', 401)
  }

  // 2) Gelen veriyi doğrula: tarayıcıdan gelen hiçbir şeye körü körüne güvenme
  let body: { season?: unknown; warmth?: unknown; depth?: unknown }
  try {
    body = await req.json()
  } catch {
    return errorResponse('BAD_REQUEST', 'İstek okunamadı.', 400)
  }
  const { season, warmth, depth } = body
  if (
    typeof season !== 'string' ||
    !(season in seasonNames) ||
    !Number.isInteger(warmth) ||
    !Number.isInteger(depth)
  ) {
    return errorResponse('BAD_REQUEST', 'Renk analizi sonucu geçersiz.', 400)
  }

  // 3) İstemi (prompt) hazırla ve Gemini'ye sor
  const warmthText =
    (warmth as number) > 0 ? 'sıcak' : (warmth as number) < 0 ? 'soğuk' : 'sıcak ile soğuk arasında dengede'
  const depthText =
    (depth as number) > 0 ? 'açık' : (depth as number) < 0 ? 'koyu' : 'açık ile koyu arasında dengede'

  const prompt = `Sen sıcak ve samimi bir renk danışmanısın.
Kullanıcının renk analizi sonucu: ${seasonNames[season]}.
Alt tonu ${warmthText} (puan ${warmth}), renk derinliği ${depthText} (puan ${depth}).
Ona "sen" diye hitap eden, Türkçe, 2–4 cümlelik kısa bir açıklama yaz:
bu mevsim ne demek, alt ton ve derinliği bu sonuca nasıl götürdü ve hangi renk ailesi ona yakışır.
Marka, ürün veya link önerme. Başlık, madde işareti veya emoji kullanma.`

  try {
    const result = await askGeminiJson(prompt, responseSchema)

    // 4) Gemini'nin cevabını kullanmadan önce doğrula
    const explanation = (result as { explanation?: unknown })?.explanation
    if (typeof explanation !== 'string' || explanation.trim() === '') {
      console.error('color-explanation: Gemini cevabında explanation yok')
      return errorResponse('AI_ERROR', 'Açıklama şu an yazılamadı. Biraz sonra tekrar dene.', 502)
    }

    return jsonResponse({ explanation: explanation.trim() })
  } catch (error) {
    if (error instanceof GeminiError && error.code === 'RATE_LIMIT') {
      return errorResponse('RATE_LIMIT', 'Şu an çok yoğunuz, bir dakika sonra tekrar dener misin?', 429)
    }
    // Sadece kısa hata mesajı loglanır (istem / cevap değil)
    console.error('color-explanation:', error instanceof Error ? error.message : 'bilinmeyen hata')
    return errorResponse('AI_ERROR', 'Açıklama şu an yazılamadı. Biraz sonra tekrar dene.', 502)
  }
})
