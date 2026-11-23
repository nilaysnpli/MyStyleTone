// Renk eşleştirme rehberi — kombin istemine eklenir VE sunucu renk planını buna göre seçer (karar #41, #43).
// Kaynak: Nilay'ın referans aldığı temel renk uyumu tablosu. Değiştirmek için sadece bu dosyayı düzenle.
// Rehber renk AİLELERİYLE yazılır; paletteki özel adlar (Kobalt mavisi, Bordo…) aşağıda ailesine bağlanır.

export const colorPairGuide: Record<string, string[]> = {
  // Temel renkler
  beyaz: ['siyah', 'kırmızı', 'mavi', 'bej', 'pastel tonlar'], // her renkle kolayca
  siyah: ['beyaz', 'gri', 'kırmızı', 'mavi', 'krem', 'mor'], // mor: Nilay ekledi (karar #49)
  gri: ['fuşya', 'kırmızı', 'pembe', 'mavi', 'siyah', 'lacivert', 'mor'],
  'mavi / lacivert': ['beyaz', 'gri', 'sarı', 'turuncu', 'kahverengi'], // bordo çıkarıldı (kırmızı ailesi)
  // Doğal ve toprak tonları
  yeşil: ['bej', 'krem', 'kahverengi', 'gri', 'lacivert', 'sarı', 'turuncu'],
  kahverengi: ['turkuaz', 'krem', 'pembe', 'yeşil', 'bej', 'kırık beyaz'],
  'bej / krem': ['pastel tonlar', 'mint yeşili', 'kahverengi', 'haki yeşili'],
  // Canlı ve enerjik renkler
  kırmızı: ['sarı', 'beyaz', 'yeşil', 'siyah', 'krem'], // mavi çıkarıldı (Nilay: kırmızı + mavi asla)
  sarı: ['mavi', 'lila', 'mor', 'gri', 'siyah', 'lacivert'],
  pembe: ['yeşil', 'gri', 'turkuaz', 'mavi', 'kahverengi'],
}

// İsteme girecek metin: "- beyaz → siyah, kırmızı, mavi, bej, pastel tonlar"
export const colorPairGuideText = Object.entries(colorPairGuide)
  .map(([color, partners]) => `- ${color} → ${partners.join(', ')}`)
  .join('\n')

// Rehberdeki her ad → aile (anahtarlar ve eşler aynı aile adlarına iner)
const guideTermFamily: Record<string, string> = {
  'mavi / lacivert': 'mavi',
  'bej / krem': 'bej',
  'pastel tonlar': 'pastel',
  krem: 'bej',
  lacivert: 'mavi',
  bordo: 'kırmızı',
  lila: 'mor',
  'mint yeşili': 'yeşil',
  'haki yeşili': 'yeşil',
  'kırık beyaz': 'beyaz',
  fuşya: 'pembe',
}
const toFamily = (term: string) => guideTermFamily[term] ?? term

// Aile → uyumlu aileler (iki yönlü: "beyaz → mavi" yazıyorsa "mavi → beyaz" da uyumlu)
const compatibleFamilies = new Map<string, Set<string>>()
function addPair(a: string, b: string) {
  if (!compatibleFamilies.has(a)) compatibleFamilies.set(a, new Set())
  if (!compatibleFamilies.has(b)) compatibleFamilies.set(b, new Set())
  compatibleFamilies.get(a)!.add(b)
  compatibleFamilies.get(b)!.add(a)
}
for (const [color, partners] of Object.entries(colorPairGuide)) {
  for (const partner of partners) addPair(toFamily(color), toFamily(partner))
}

// Palet rengi → aile (adlar _shared/palettes.ts ile AYNI)
export const paletteColorFamily: Record<string, string> = {
  // İlkbahar
  'Domates kırmızısı': 'kırmızı', Şeftali: 'pastel', 'Tereyağı sarısı': 'sarı', 'Açık turkuaz': 'turkuaz',
  'Lime yeşili': 'yeşil',
  Krem: 'bej', 'Açık camel': 'bej', Somon: 'pembe', 'Altın sarısı': 'sarı', 'Sıcak gri': 'gri',
  // Yaz
  'Pudra pembe': 'pembe', Lavanta: 'mor', 'Buz mavisi': 'mavi', 'Adaçayı yeşili': 'yeşil', 'Gri-mavi': 'mavi',
  Gülkurusu: 'pembe', 'Kırık beyaz': 'beyaz', 'Gümüş gri': 'gri', 'Açık lacivert': 'mavi', Mürdüm: 'mor',
  // Sonbahar
  Hardal: 'sarı', Kiremit: 'turuncu', 'Zeytin yeşili': 'yeşil', Camel: 'bej', Taba: 'kahverengi',
  Bordo: 'kırmızı', 'Petrol mavisi': 'mavi', Kahve: 'kahverengi', Altın: 'sarı',
  // Kış
  // (Buz mavisi Yaz satırında zaten 'mavi')
  'Saf beyaz': 'beyaz', Siyah: 'siyah', 'Kobalt mavisi': 'mavi', 'Çam yeşili': 'yeşil', Kırmızı: 'kırmızı',
  'Koyu bordo': 'kırmızı', 'Koyu mor': 'mor', Lacivert: 'mavi', 'Buz grisi': 'gri', Antrasit: 'gri',
  'Bitter kahve': 'kahverengi', Gümüş: 'gri',
}

// Rehber ne derse desin ASLA birlikte kullanılmayacak aileler (karar #44). Tablo ileride
// düzenlense bile bu yasak geçerli kalır.
const forbiddenFamilyPairs: [string, string][] = [['kırmızı', 'mavi']]

function isForbidden(familyA: string, familyB: string): boolean {
  return forbiddenFamilyPairs.some(
    ([a, b]) => (familyA === a && familyB === b) || (familyA === b && familyB === a),
  )
}

// İki palet rengi rehbere göre birlikte kullanılabilir mi? Aynı aile = ton sür ton → uyumlu.
export function areColorsCompatible(colorA: string, colorB: string): boolean {
  const familyA = paletteColorFamily[colorA]
  const familyB = paletteColorFamily[colorB]
  if (!familyA || !familyB) return false
  if (familyA === familyB) return true
  if (isForbidden(familyA, familyB)) return false
  return compatibleFamilies.get(familyA)?.has(familyB) ?? false
}
