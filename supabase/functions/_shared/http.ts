// Tüm Edge Function'ların ortak cevap yardımcıları

// CORS: tarayıcı başka bir adresteki sunucuya istek atmadan önce izin sorar.
// Bu başlıklar "sitemizden gelen istekleri kabul ediyorum" der.
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

// Başarılı cevap: veriyi JSON olarak gönder
export function jsonResponse(body: object, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

// Hata cevabı: TRD §6 biçimi { error: { code, message } }, message Türkçe
export function errorResponse(code: string, message: string, status: number): Response {
  return jsonResponse({ error: { code, message } }, status)
}
