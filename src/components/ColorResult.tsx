import type { ReactNode } from 'react'
import { Link } from 'react-router'
import ColorSwatch from './ColorSwatch'
import { palettes } from '../data/palettes'
import type { Season } from '../types'
import styles from './ColorResult.module.css'

type ColorResultProps = {
  season: Season
  children?: ReactNode // başlığın altına konacak içerik (ör. AI açıklaması)
}

// Renk analizi sonucu: başlık + (açıklama) + yakışan renkler + kaçınılacak renkler
function ColorResult({ season, children }: ColorResultProps) {
  const palette = palettes[season]

  return (
    <div>
      {/* 4 mevsim adının da son sesli harfi a/ı olduğu için ek hep "sın" */}
      <h2 className={styles.title}>
        Sen bir <strong>{palette.name}</strong>sın {palette.emoji}
      </h2>

      {children}

      <h3 className={styles.subtitle}>Sana yakışan renkler</h3>
      <div className={styles.swatches}>
        {palette.colors.map((color) => (
          <ColorSwatch key={color.name} hex={color.hex} name={color.name} />
        ))}
      </div>

      <h3 className={styles.subtitle}>Kaçınman gereken renkler</h3>
      <div className={`${styles.swatches} ${styles.avoid}`}>
        {palette.avoid.map((color) => (
          <ColorSwatch key={color.name} hex={color.hex} name={color.name} />
        ))}
      </div>

      <Link to="/kombin" className={styles.nextButton}>
        Kombinlemek istediğin bir şey var mı? →
      </Link>
    </div>
  )
}

export default ColorResult
