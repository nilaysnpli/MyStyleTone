import { Link } from 'react-router'
import { palettes } from '../data/palettes'
import { styleTips } from '../data/styleTips'
import type { Season } from '../types'
import styles from './InspirationCorner.module.css'

type InspirationCornerProps = {
  season: Season | null // renk analizi yapılmadıysa null → sadece durum yazısı görünür
  isSuggesting: boolean
}

// Kombin kartı gelmeden önce sağ sütunda duran "İlham köşesi": paletin + sabit stil ipuçları (AI yok).
// Telefonda formun altında sadece ilham kutusu; geniş ekranda sağ sütunda, üstte durum yazısıyla.
function InspirationCorner({ season, isSuggesting }: InspirationCornerProps) {
  const palette = season ? palettes[season] : null

  return (
    <div className={styles.corner}>
      <div className={styles.status}>
        <span aria-hidden="true">✨</span>
        <p>{isSuggesting ? 'Kombin hazırlanıyor…' : 'Kombinin burada görünecek.'}</p>
        {!isSuggesting && <p className={styles.hint}>Soldan ayarlarını seç ve “Öner”e bas.</p>}
      </div>

      {season && palette && (
        <div className={styles.inspiration}>
          <h2 className={styles.title}>İlham köşesi</h2>

          <h3 className={styles.subtitle}>
            {palette.emoji} {palette.name} paletin
          </h3>
          <ul className={styles.swatches}>
            {palette.colors.map((color) => (
              <li key={color.name} className={styles.swatch}>
                <span className={styles.dot} style={{ backgroundColor: color.hex }} aria-hidden="true" />
                <span className={styles.colorName}>{color.name}</span>
              </li>
            ))}
          </ul>

          <h3 className={styles.subtitle}>Sana özel ipuçları</h3>
          <ul className={styles.tips}>
            {styleTips[season].map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>

          <Link to="/renk-analizi" className={styles.link}>
            Renk paletimi gör →
          </Link>
        </div>
      )}
    </div>
  )
}

export default InspirationCorner
