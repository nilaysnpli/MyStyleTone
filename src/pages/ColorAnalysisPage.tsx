import ColorSwatch from '../components/ColorSwatch'
import { palettes } from '../data/palettes'
import type { Season } from '../types'

// Geçici önizlemede mevsimlerin sırası
const seasonOrder: Season[] = ['spring', 'summer', 'autumn', 'winter']

function ColorAnalysisPage() {
  return (
    <section>
      <h1>Renk analizi</h1>
      <p>Sorular sohbet görünümünde burada sorulacak.</p>

      {/* Geçici önizleme: 4 paletin hepsi (sohbet ekranı gelince kaldırılacak) */}
      {seasonOrder.map((season) => {
        const palette = palettes[season]
        return (
          <div key={season}>
            <h2>
              {palette.name} {palette.emoji}
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-1)' }}>
              {palette.colors.map((color) => (
                <ColorSwatch key={color.name} hex={color.hex} name={color.name} />
              ))}
            </div>
            <p>Kaçın:</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-1)', opacity: 0.5 }}>
              {palette.avoid.map((color) => (
                <ColorSwatch key={color.name} hex={color.hex} name={color.name} />
              ))}
            </div>
          </div>
        )
      })}
    </section>
  )
}

export default ColorAnalysisPage
