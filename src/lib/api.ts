// Edge Function çağrıları TEK yerde. Component'ler doğrudan fetch yapmaz, buradaki fonksiyonları kullanır.
import { FunctionsFetchError, FunctionsHttpError } from '@supabase/supabase-js'
import { supabase } from './supabaseClient'
import { blobToBase64 } from './imageResize'
import type { ColorScoreResult } from '../logic/colorScoring'
import type {
  ItemTags,
  Occasion,
  OutfitMode,
  OutfitPiece,
  OutfitSuggestion,
  PaletteNote,
  WardrobeAnalysis,
} from '../types'

const GENERIC_ERROR = 'Bir şeyler ters gitti. Biraz sonra tekrar dene.'
const NETWORK_ERROR = 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.'

// Fonksiyon hata döndürdüyse, bizim yazdığımız Türkçe mesajı ({ error: { message } }) çıkar
async function readErrorMessage(error: unknown): Promise<string> {
  // İstek sunucuya hiç ulaşmadı (internet yok / koptu): sunucunun mesajı da yok
  if (error instanceof FunctionsFetchError) {
    return NETWORK_ERROR
  }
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

// Kıyafet fotoğrafını etiketlet (Edge Function: tag-item). Hiçbir şey kaydedilmez.
// Dikkat: buraya sadece resizeImage'dan geçmiş (küçültülmüş, EXIF'siz) fotoğraf verilir.
export async function tagItem(
  resizedImage: Blob,
): Promise<{ tags: ItemTags; paletteNote: PaletteNote | null }> {
  const imageBase64 = await blobToBase64(resizedImage)
  const { data, error } = await supabase.functions.invoke('tag-item', {
    body: { imageBase64 },
  })

  if (error) {
    throw new Error(await readErrorMessage(error))
  }
  if (typeof data?.category !== 'string' || !Array.isArray(data?.seasons)) {
    throw new Error(GENERIC_ERROR)
  }
  // Etiketleri tek tek alıyoruz: palet yorumu kaydedilecek etiketlerin içine karışmasın
  const tags: ItemTags = {
    category: data.category,
    color_name: data.color_name,
    color_hex: data.color_hex,
    pattern: data.pattern,
    seasons: data.seasons,
    description: data.description,
  }
  return { tags, paletteNote: data.palette_note ?? null }
}

// Kombin önerisi iste (Edge Function: suggest-outfit). Kart hiçbir yere kaydedilmez.
// startImage verilirse sadece resizeImage'dan geçmiş fotoğraf olmalı; o da kaydedilmez.
// Başlangıç parçası ya fotoğraf (startImage) ya da gardırop parçası (startWardrobeItemId), ikisi birden değil.
export type SuggestOutfitOptions = {
  mode: OutfitMode
  request: string // kullanıcının kendi cümlesi; boşsa gönderilmez
  occasion: Occasion | null
  useWeather: boolean
  startImage: Blob | null
  startWardrobeItemId: string | null
  // İnce ayar (karar #40): mevcut kartın parçaları + "Daha rahat olsun" gibi istek
  refine?: { instruction: string; previous: OutfitPiece[] }
}

export async function suggestOutfit(options: SuggestOutfitOptions): Promise<OutfitSuggestion> {
  const body: {
    mode: OutfitMode
    request?: string
    occasion?: Occasion
    useWeather: boolean
    startItem?: { imageBase64: string } | { wardrobeItemId: string }
    refine?: {
      instruction: string
      previous: Pick<OutfitPiece, 'slot' | 'source' | 'wardrobe_item_id' | 'name' | 'color_name'>[]
    }
  } = {
    mode: options.mode,
    useWeather: options.useWeather,
  }
  // Seçilmeyen alanları hiç göndermiyoruz (sunucu "yok" olarak anlar)
  if (options.request.trim() !== '') {
    body.request = options.request.trim()
  }
  if (options.occasion) {
    body.occasion = options.occasion
  }
  if (options.startImage) {
    body.startItem = { imageBase64: await blobToBase64(options.startImage) }
  } else if (options.startWardrobeItemId) {
    body.startItem = { wardrobeItemId: options.startWardrobeItemId }
  }
  if (options.refine) {
    // Sunucuya sadece gereken alanlar gider (fotoğraf linki, arama metni, renk kodu gitmez)
    body.refine = {
      instruction: options.refine.instruction.trim(),
      previous: options.refine.previous.map((piece) => ({
        slot: piece.slot,
        source: piece.source,
        wardrobe_item_id: piece.wardrobe_item_id,
        name: piece.name,
        color_name: piece.color_name,
      })),
    }
  }

  const { data, error } = await supabase.functions.invoke('suggest-outfit', { body })

  if (error) {
    throw new Error(await readErrorMessage(error))
  }
  if (typeof data?.title !== 'string' || !Array.isArray(data?.pieces)) {
    throw new Error(GENERIC_ERROR)
  }
  return data as OutfitSuggestion
}

// Gardırobu renk paletine göre analiz et (Edge Function: analyze-wardrobe). Sonuç kaydedilmez.
// Gövde boş: kim olduğu token'dan, gardırop da sunucuda kullanıcı adına okunur.
export async function analyzeWardrobe(): Promise<WardrobeAnalysis> {
  const { data, error } = await supabase.functions.invoke('analyze-wardrobe', { body: {} })

  if (error) {
    throw new Error(await readErrorMessage(error))
  }
  if (typeof data?.summary !== 'string' || typeof data?.matching !== 'number') {
    throw new Error(GENERIC_ERROR)
  }
  return data as WardrobeAnalysis
}

// Hesabı ve tüm verileri kalıcı olarak sil (Edge Function: delete-account).
// Sunucu, yazılan e-postanın hesabınkiyle aynı olduğunu ayrıca kontrol eder.
export async function deleteAccount(confirmEmail: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke('delete-account', {
    body: { confirmEmail },
  })

  if (error) {
    throw new Error(await readErrorMessage(error))
  }
  if (data?.ok !== true) {
    throw new Error(GENERIC_ERROR)
  }
  // Kullanıcı artık yok: oturumu sadece bu tarayıcıda kapat (sunucuya sormaya gerek yok)
  await supabase.auth.signOut({ scope: 'local' })
}
