import { describe, expect, it } from 'vitest'
import { toggleSeason } from './seasonToggle'

describe('toggleSeason', () => {
  it('boş listeye mevsim ekler', () => {
    expect(toggleSeason([], 'summer')).toEqual(['summer'])
  })

  it('işaretli mevsimi kaldırır', () => {
    expect(toggleSeason(['summer', 'spring'], 'summer')).toEqual(['spring'])
  })

  it('"Her mevsim" seçilince diğer mevsimler kalkar', () => {
    expect(toggleSeason(['summer', 'spring'], 'all')).toEqual(['all'])
  })

  it('"Her mevsim" varken belirli bir mevsim seçilince "all" kalkar', () => {
    expect(toggleSeason(['all'], 'winter')).toEqual(['winter'])
  })

  it('"Her mevsim" işaretliyken tekrar tıklanınca liste boşalır', () => {
    expect(toggleSeason(['all'], 'all')).toEqual([])
  })
})
