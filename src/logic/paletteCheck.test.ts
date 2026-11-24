import { describe, expect, it } from 'vitest'
import { checkWardrobePalette, colorDistance, hexToRgb, isNearPalette } from './paletteCheck'
import { palettes } from '../data/palettes'

describe('hexToRgb / colorDistance', () => {
  it('renk kodunu RGB sayılarına çevirir', () => {
    expect(hexToRgb('#1F2A44')).toEqual({ red: 31, green: 42, blue: 68 })
  })

  it('aynı renk 0, siyah–beyaz yaklaşık 441', () => {
    expect(colorDistance('#123456', '#123456')).toBe(0)
    expect(Math.round(colorDistance('#000000', '#FFFFFF'))).toBe(442)
  })
})

describe('isNearPalette (Kış)', () => {
  const winter = palettes.winter

  it('fotoğraftan gelen lacivert tonu paletine yakın', () => {
    expect(isNearPalette('#2C3E50', winter)).toBe(true)
  })

  it('bej kaçınılacak renk → yakın sayılmaz', () => {
    expect(isNearPalette('#D6C2A3', winter)).toBe(false)
  })

  it('paletten uzak bir renk (hardal sarısı) yakın sayılmaz', () => {
    expect(isNearPalette('#E0B020', winter)).toBe(false)
  })
})

describe('checkWardrobePalette', () => {
  it('yarısından azı yakınsa isLow = true', () => {
    const result = checkWardrobePalette(['#2C3E50', '#D6C2A3', '#E0B020'], palettes.winter)
    expect(result).toEqual({ total: 3, nearCount: 1, isLow: true })
  })

  it('yarısı yakınsa uyarı yok', () => {
    const result = checkWardrobePalette(['#2C3E50', '#D6C2A3'], palettes.winter)
    expect(result.isLow).toBe(false)
  })
})
