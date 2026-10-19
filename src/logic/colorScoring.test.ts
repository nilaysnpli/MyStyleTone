import { describe, it, expect } from 'vitest'
import { scoreColorAnswers } from './colorScoring'

describe('scoreColorAnswers', () => {
  it('sıcak + açık → İlkbahar', () => {
    const result = scoreColorAnswers({
      veins: 'green', jewelry: 'gold', sun: 'tans', white: 'cream',
      hair: 'light', eyes: 'light', skin: 'light', contrast: 'low',
    })
    expect(result).toEqual({ season: 'spring', warmth: 4, depth: 3 })
  })

  it('sıcak + koyu → Sonbahar', () => {
    const result = scoreColorAnswers({
      veins: 'green', jewelry: 'gold', sun: 'tans', white: 'cream',
      hair: 'dark', eyes: 'dark', skin: 'dark', contrast: 'high',
    })
    expect(result).toEqual({ season: 'autumn', warmth: 4, depth: -4 })
  })

  it('soğuk + açık → Yaz', () => {
    const result = scoreColorAnswers({
      veins: 'blue', jewelry: 'silver', sun: 'burns', white: 'snow',
      hair: 'light', eyes: 'light', skin: 'light', contrast: 'low',
    })
    expect(result.season).toBe('summer')
  })

  it('soğuk + koyu → Kış', () => {
    const result = scoreColorAnswers({
      veins: 'blue', jewelry: 'silver', sun: 'burns', white: 'snow',
      hair: 'dark', eyes: 'dark', skin: 'light', contrast: 'high',
    })
    expect(result.season).toBe('winter')
  })

  it('alt ton berabere → krem cevabı sıcak yapar', () => {
    // green +1, silver -1, burns -1, cream +1 = 0
    const result = scoreColorAnswers({
      veins: 'green', jewelry: 'silver', sun: 'burns', white: 'cream',
      hair: 'light', eyes: 'light', skin: 'light', contrast: 'low',
    })
    expect(result.warmth).toBe(0)
    expect(result.season).toBe('spring')
  })

  it('derinlik berabere + koyu saç → koyu', () => {
    // dark -1, light +1, medium 0, low 0 = 0
    const result = scoreColorAnswers({
      veins: 'blue', jewelry: 'silver', sun: 'burns', white: 'snow',
      hair: 'dark', eyes: 'light', skin: 'medium', contrast: 'low',
    })
    expect(result.depth).toBe(0)
    expect(result.season).toBe('winter')
  })

  it('derinlik berabere + orta kumral → açık', () => {
    const result = scoreColorAnswers({
      veins: 'blue', jewelry: 'silver', sun: 'burns', white: 'snow',
      hair: 'medium', eyes: 'medium', skin: 'medium', contrast: 'low',
    })
    expect(result.depth).toBe(0)
    expect(result.season).toBe('summer')
  })

  it('derinlik berabere + kızıl saç → açık (karar #24)', () => {
    const result = scoreColorAnswers({
      veins: 'green', jewelry: 'gold', sun: 'tans', white: 'cream',
      hair: 'red', eyes: 'medium', skin: 'medium', contrast: 'low',
    })
    expect(result.depth).toBe(0)
    expect(result.season).toBe('spring')
  })
})
