// Gemini çağrısı TEK yerde. Sağlayıcı değişirse sadece bu dosya değişir.
// Anahtar ve model adı Supabase secrets'tan okunur; tarayıcı bunları asla görmez.

// Fonksiyonlara "neden başarısız oldu" bilgisini taşıyan hata
export class GeminiError extends Error {
  code: 'RATE_LIMIT' | 'AI_ERROR'

  constructor(code: 'RATE_LIMIT' | 'AI_ERROR', message: string) {
    super(message)
    this.code = code
  }
}

// Gemini'nin cevabından bize lazım olan kısım
type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string; thought?: boolean }> }
  }>
}

// İstemi ve beklenen JSON şemasını gönderir, Gemini'nin doldurduğu JSON'u döndürür.
// Dönen değer "unknown": çağıran fonksiyon alanları kullanmadan önce doğrulamalı.
export async function askGeminiJson(prompt: string, responseSchema: object): Promise<unknown> {
  const apiKey = Deno.env.get('GEMINI_API_KEY')
  const model = Deno.env.get('GEMINI_MODEL')
  if (!apiKey || !model) {
    throw new GeminiError('AI_ERROR', 'GEMINI_API_KEY veya GEMINI_MODEL eksik')
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey, // anahtar adreste değil başlıkta: loglarda görünmesin
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json', // serbest metin değil, JSON yaz
          responseSchema, // hangi alanlar olacak
        },
      }),
      signal: AbortSignal.timeout(30_000), // 30 sn'de cevap gelmezse vazgeç
    },
  )

  if (response.status === 429) {
    throw new GeminiError('RATE_LIMIT', 'Gemini limiti doldu (429)')
  }
  if (!response.ok) {
    // Sadece durum kodu: istemi veya cevabı loglamıyoruz (KVKK)
    throw new GeminiError('AI_ERROR', `Gemini hata kodu: ${response.status}`)
  }

  const data: GeminiResponse = await response.json()
  const parts = data.candidates?.[0]?.content?.parts ?? []
  // "Düşünme" parçalarını atla, sadece asıl cevabı birleştir
  const text = parts
    .filter((part) => !part.thought)
    .map((part) => part.text ?? '')
    .join('')

  try {
    return JSON.parse(text)
  } catch {
    throw new GeminiError('AI_ERROR', 'Gemini geçerli JSON döndürmedi')
  }
}
