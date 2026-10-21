import type { ItemSeason } from '../types'

// Mevsim onay kutusuna tıklanınca yeni listeyi hesaplar (saf fonksiyon).
// Kural: "Her mevsim" (all) tek başına durur; belirli bir mevsim seçilince "all" kalkar.
export function toggleSeason(current: ItemSeason[], clicked: ItemSeason): ItemSeason[] {
  if (clicked === 'all') {
    // "Her mevsim" işaretliyse kaldır, değilse sadece o kalsın
    return current.includes('all') ? [] : ['all']
  }

  const withoutAll = current.filter((season) => season !== 'all')
  if (withoutAll.includes(clicked)) {
    return withoutAll.filter((season) => season !== clicked) // işaretliydi → kaldır
  }
  return [...withoutAll, clicked] // işaretli değildi → ekle
}
