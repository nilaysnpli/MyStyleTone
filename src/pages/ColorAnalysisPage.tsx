import ColorSwatch from '../components/ColorSwatch'

function ColorAnalysisPage() {
  return (
    <section>
      <h1>Renk analizi</h1>
      <p>Sorular sohbet görünümünde burada sorulacak.</p>

      {/* Geçici önizleme: sonuç ekranında palet böyle görünecek */}
      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
        <ColorSwatch hex="#C9A227" name="Hardal" />
        <ColorSwatch hex="#B5523B" name="Kiremit" />
        <ColorSwatch hex="#6B7B3A" name="Zeytin yeşili" />
        <ColorSwatch hex="#1F2A44" name="Lacivert" />
      </div>
    </section>
  )
}

export default ColorAnalysisPage
