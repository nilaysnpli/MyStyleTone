import { describe, expect, it } from 'vitest'
import { formatOutfitContext } from './outfitContext'

describe('formatOutfitContext', () => {
  it('tüm bilgiler varsa araya nokta koyarak birleştirir', () => {
    expect(formatOutfitContext({ city: 'İzmir', tempC: 15, condition: 'kapalı', occasion: 'İş' })).toBe(
      'İzmir · 15°C · kapalı · İş',
    )
  })

  it('hava yoksa sadece ortamı gösterir', () => {
    expect(formatOutfitContext({ occasion: 'Spor' })).toBe('Spor')
  })

  it('ortam yoksa sonda fazladan nokta olmaz', () => {
    expect(formatOutfitContext({ city: 'Van', tempC: 3, condition: 'karlı' })).toBe('Van · 3°C · karlı')
  })

  it('0°C de gösterilir (0 "boş" sayılmaz)', () => {
    expect(formatOutfitContext({ city: 'Erzurum', tempC: 0, condition: 'açık' })).toBe('Erzurum · 0°C · açık')
  })

  it('hiç bilgi yoksa boş metin döner', () => {
    expect(formatOutfitContext({})).toBe('')
  })
})
