import type { ColorQuestion } from '../types'

// Renk analizi soruları (TRD.md §5). AI kullanılmaz, herkese aynı sorular sorulur.
// warmth: sıcak +1 / soğuk -1 · depth: açık +1 / koyu -1 · 0 = etkisiz
export const colorQuestions: ColorQuestion[] = [
  {
    id: 'veins',
    text: 'Bileğindeki damarlar ne renk görünüyor?',
    options: [
      { id: 'green', label: 'Yeşilimsi', warmth: 1, depth: 0 },
      { id: 'blue', label: 'Mavi-mor', warmth: -1, depth: 0 },
      { id: 'unsure', label: 'Emin değilim', warmth: 0, depth: 0 },
    ],
  },
  {
    id: 'jewelry',
    text: 'Hangi takı tenine daha çok yakışıyor?',
    options: [
      { id: 'gold', label: 'Altın', warmth: 1, depth: 0 },
      { id: 'silver', label: 'Gümüş', warmth: -1, depth: 0 },
      { id: 'both', label: 'İkisi de', warmth: 0, depth: 0 },
    ],
  },
  {
    id: 'sun',
    text: 'Güneşte ne olur?',
    options: [
      { id: 'tans', label: 'Kolay bronzlaşırım', warmth: 1, depth: 0 },
      { id: 'burns', label: 'Önce yanarım, zor bronzlaşırım', warmth: -1, depth: 0 },
    ],
  },
  {
    id: 'white',
    text: 'Hangisi yüzünü daha canlı gösteriyor?',
    options: [
      { id: 'snow', label: 'Kar beyazı', warmth: -1, depth: 0 },
      { id: 'cream', label: 'Krem, kırık beyaz', warmth: 1, depth: 0 },
    ],
  },
  {
    id: 'hair',
    text: 'Doğal saç rengin?',
    options: [
      { id: 'light', label: 'Sarı / açık kumral', warmth: 0, depth: 1 },
      { id: 'medium', label: 'Orta kumral', warmth: 0, depth: 0 },
      { id: 'dark', label: 'Koyu kahve / siyah', warmth: 0, depth: -1 },
      { id: 'red', label: 'Kızıl', warmth: 1, depth: 0 },
    ],
  },
  {
    id: 'eyes',
    text: 'Göz rengin?',
    options: [
      { id: 'light', label: 'Açık mavi / yeşil / açık ela', warmth: 0, depth: 1 },
      { id: 'medium', label: 'Koyu ela / kahve', warmth: 0, depth: 0 },
      { id: 'dark', label: 'Çok koyu kahve / siyah', warmth: 0, depth: -1 },
    ],
  },
  {
    id: 'skin',
    text: 'Ten rengin?',
    options: [
      { id: 'light', label: 'Çok açık / açık', warmth: 0, depth: 1 },
      { id: 'medium', label: 'Buğday', warmth: 0, depth: 0 },
      { id: 'dark', label: 'Esmer / koyu', warmth: 0, depth: -1 },
    ],
  },
  {
    id: 'contrast',
    text: 'Saçınla tenin arasında belirgin bir fark var mı?',
    options: [
      { id: 'high', label: 'Evet, keskin fark (ör. siyah saç + açık ten)', warmth: 0, depth: -1 },
      // Etkisiz: "yakın" hem açık (sarı saç + açık ten) hem koyu (koyu saç + esmer ten) olabilir
      {
        id: 'low',
        label: 'Hayır, birbirine yakın (ör. sarı saç + açık ten, koyu saç + esmer ten)',
        warmth: 0,
        depth: 0,
      },
    ],
  },
]
