import { describe, expect, it } from 'vitest'
import { capitalizeFirst } from './text'

describe('capitalizeFirst', () => {
  it('ilk harfi büyütür', () => {
    expect(capitalizeFirst('mavi')).toBe('Mavi')
  })

  it('sadece ilk harfe dokunur', () => {
    expect(capitalizeFirst('uzun kollu keten gömlek')).toBe('Uzun kollu keten gömlek')
  })

  it('Türkçe i harfini İ yapar', () => {
    expect(capitalizeFirst('ilkbahar')).toBe('İlkbahar')
  })

  it('zaten büyükse değiştirmez, baştaki/sondaki boşluğu siler', () => {
    expect(capitalizeFirst('  Lacivert ')).toBe('Lacivert')
  })

  it('boş metinde boş döner', () => {
    expect(capitalizeFirst('   ')).toBe('')
  })
})
