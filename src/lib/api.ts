// Edge Function çağrıları TEK yerde. Component'ler doğrudan fetch yapmaz, buradaki fonksiyonları kullanır.
import { FunctionsHttpError } from '@supabase/supabase-js'
import { supabase } from './supabaseClient'
import type { ColorScoreResult } from '../logic/colorScoring'

const GENERIC_ERROR = 'Bir şeyler ters gitti. Biraz sonra tekrar dene.'

// Fonksiyon hata döndürdüyse, bizim yazdığımız Türkçe mesajı ({ error: { message } }) çıkar
async function readErrorMessage(error: unknown): Promise<string> {
  if (error instanceof FunctionsHttpError) {
    try {
      const body = await error.context.json()
      if (typeof body?.error?.message === 'string') {
        return body.error.message
      }
    } catch {
      // Cevap JSON değilse genel mesaja düş
    }
  }
  return GENERIC_ERROR
}

// Renk analizi sonucu için AI açıklaması (Edge Function: color-explanation)
export async function getColorExplanation(result: ColorScoreResult): Promise<string> {
  // invoke: giriş yapmış kullanıcının token'ını isteğe kendisi ekler
  const { data, error } = await supabase.functions.invoke('color-explanation', {
    body: { season: result.season, warmth: result.warmth, depth: result.depth },
  })

  if (error) {
    throw new Error(await readErrorMessage(error))
  }
  if (typeof data?.explanation !== 'string') {
    throw new Error(GENERIC_ERROR)
  }
  return data.explanation
}
