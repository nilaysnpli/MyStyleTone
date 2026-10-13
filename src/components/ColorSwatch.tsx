import styles from './ColorSwatch.module.css'

// Bu component'in dışarıdan alacağı ayarlar (props) ve türleri
type ColorSwatchProps = {
  hex: string  // renk kodu, ör. "#C9A227"
  name: string // Türkçe adı, ör. "Hardal"
}

// Tek bir renk kutucuğu + altında rengin adı
function ColorSwatch({ hex, name }: ColorSwatchProps) {
  return (
    <div className={styles.swatch}>
      <div
        className={styles.colorBox}
        style={{ backgroundColor: hex }}
        aria-hidden="true"
      />
      <span className={styles.name}>{name}</span>
    </div>
  )
}

export default ColorSwatch
