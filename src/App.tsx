import ColorSwatch from './components/ColorSwatch'

function App() {
  return (
    <main>
      <h1>MyStyleTone</h1>
      <p>Sana yakışan renkleri keşfet, kombinini birlikte oluşturalım.</p>

      {/* Deneme: aynı component, farklı props → farklı kutucuklar */}
      <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
        <ColorSwatch hex="#C9A227" name="Hardal" />
        <ColorSwatch hex="#B5523B" name="Kiremit" />
        <ColorSwatch hex="#6B7B3A" name="Zeytin yeşili" />
        <ColorSwatch hex="#1F2A44" name="Lacivert" />
      </div>
    </main>
  )
}

export default App
