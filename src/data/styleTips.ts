import type { Season } from '../types'

// İlham köşesindeki sabit stil ipuçları (AI yok). Her renk tipi için 3 ipucu; metinler bizim.
// Kombin kurallarıyla çelişmemeli: canlı renk yüze yakın, kaçınılacak renkler yüzden uzakta,
// kırmızı + mavi birlikte YOK (karar #44).
export const styleTips: Record<Season, string[]> = {
  spring: [
    'Sıcak ve aydınlık tonlar sana yakışır: şeftali, somon, tereyağı sarısı.',
    'Siyah yerine açık camel ya da sıcak gri bir alt dene.',
    'Takıda altın seç; buz mavisi ve gümüş griyi yüzünden uzak tut.',
  ],
  summer: [
    'Yumuşak tonlar seni aydınlatır: saf siyah yerine açık lacivert ya da gri-mavi dene.',
    'Aynı rengin tonlarını birleştir: pudra pembe bir üst, gülkurusu bir eşarp.',
    'Takıda gümüş seç; turuncu ve hardalı yüzünden uzak tut.',
  ],
  autumn: [
    'Toprak tonları senin rengin: camel bir ceket, krem bir üst, kahve bir bot.',
    'Canlı vurgu için kiremit, hardal ya da petrol mavisi bir üst dene.',
    'Takıda altın seç; saf beyaz yerine krem giy.',
  ],
  winter: [
    'Net kontrast sana çok yakışır: beyaz bir üstü siyah ya da antrasit bir altla dene.',
    'Canlı rengi yüzüne yakın taşı: kobalt bir kazak ya da kırmızı bir eşarp.',
    'Takıda gümüş seç; bej ve hardalı yüzünden uzakta, ayakkabıda ya da çantada kullan.',
  ],
}
