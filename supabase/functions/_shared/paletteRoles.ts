// Paletteki renklerin ROLÜ: nötr (kombinin zemini) mi, canlı (vurgu) mı? (karar #42)
// Renk adları _shared/palettes.ts ile AYNI olmalı. Burada olmayan palet rengi "canlı" sayılır.
// Sunucu her öneride bir nötr "ana renk" ve bir canlı "vurgu rengi" seçer → kombinler hep aynı olmaz.

export const paletteNeutrals: Record<string, string[]> = {
  spring: ['Krem', 'Açık camel', 'Sıcak gri'],
  summer: ['Kırık beyaz', 'Gümüş gri', 'Açık lacivert', 'Gri-mavi'],
  autumn: ['Camel', 'Taba', 'Krem', 'Kahve'],
  winter: ['Saf beyaz', 'Siyah', 'Lacivert', 'Buz grisi', 'Antrasit', 'Bitter kahve', 'Gümüş'],
}
