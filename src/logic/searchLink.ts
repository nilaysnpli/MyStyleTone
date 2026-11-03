// "🔎 İnternette ara" linki: Google'da arama sayfası (karar #38).
// Biz Google'a hiçbir şey göndermeyiz; kullanıcı linke basarsa tarayıcısı kendisi gider.

// encodeURIComponent: boşluk, ç, ş, ı gibi karakterleri adreste güvenle kullanılacak biçime çevirir
// ("Kamel trençkot" → "Kamel%20tren%C3%A7kot")
export function googleSearchUrl(query: string): string {
  return `https://www.google.com/search?q=${encodeURIComponent(query.trim())}`
}
