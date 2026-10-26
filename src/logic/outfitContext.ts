import type { OutfitSuggestion } from '../types'

// Kartın bağlam satırı: "İzmir · 15°C · kapalı · İş"
// Olmayan bilgi atlanır (fazladan "·" çıkmaz). Hiçbir bilgi yoksa boş metin döner.
export function formatOutfitContext(context: OutfitSuggestion['context']): string {
  const parts = [
    context.city,
    context.tempC !== undefined ? `${context.tempC}°C` : undefined, // 0°C de gösterilsin
    context.condition,
    context.occasion,
  ]
  return parts.filter(Boolean).join(' · ')
}
