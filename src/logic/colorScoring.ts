import type { ColorAnswers, Season } from '../types'
import { colorQuestions } from '../data/colorQuestions'

export type ColorScoreResult = {
  season: Season
  warmth: number // ham toplam: + sıcak, - soğuk
  depth: number // ham toplam: + açık, - koyu
}

// Cevapları puanlar ve 4 mevsimden birini seçer (TRD.md §5)
//            Açık        Koyu
//   Sıcak    İlkbahar    Sonbahar
//   Soğuk    Yaz         Kış
export function scoreColorAnswers(answers: ColorAnswers): ColorScoreResult {
  let warmth = 0
  let depth = 0

  // Her sorunun seçilen cevabını bul, puanlarını topla
  for (const question of colorQuestions) {
    const selectedOptionId = answers[question.id]
    const selectedOption = question.options.find((option) => option.id === selectedOptionId)
    if (selectedOption) {
      warmth += selectedOption.warmth
      depth += selectedOption.depth
    }
  }

  // Beraberlik: alt ton 0 ise "kar beyazı / krem" sorusu belirler
  let isWarm = warmth > 0
  if (warmth === 0) {
    isWarm = answers.white === 'cream'
  }

  // Beraberlik: derinlik 0 ise saç belirler (sadece koyu kahve / siyah → koyu)
  let isLight = depth > 0
  if (depth === 0) {
    isLight = answers.hair !== 'dark'
  }

  let season: Season
  if (isWarm && isLight) {
    season = 'spring'
  } else if (isWarm) {
    season = 'autumn'
  } else if (isLight) {
    season = 'summer'
  } else {
    season = 'winter'
  }

  return { season, warmth, depth }
}
