import { describe, expect, it } from 'vitest'
import { googleSearchUrl } from './searchLink'

describe('googleSearchUrl', () => {
  it('Google arama adresi üretir', () => {
    expect(googleSearchUrl('loafer')).toBe('https://www.google.com/search?q=loafer')
  })

  it('boşlukları ve Türkçe harfleri adrese uygun kodlar', () => {
    expect(googleSearchUrl('Kamel trençkot kadın')).toBe(
      'https://www.google.com/search?q=Kamel%20tren%C3%A7kot%20kad%C4%B1n',
    )
  })

  it('baştaki ve sondaki boşlukları atar', () => {
    expect(googleSearchUrl('  Taba bot  ')).toBe('https://www.google.com/search?q=Taba%20bot')
  })

  it('& gibi özel karakterler aramayı bölmez', () => {
    expect(googleSearchUrl('Siyah & beyaz gömlek')).toContain('Siyah%20%26%20beyaz')
  })
})
