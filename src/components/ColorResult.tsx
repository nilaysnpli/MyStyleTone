import type { ReactNode } from 'react'
import { Link } from 'react-router'
import ColorSwatch from './ColorSwatch'
import { palettes } from '../data/palettes'
import type { Season } from '../types'
import styles from './ColorResult.module.css'

type ColorResultProps = {
  season: Season
  children?: ReactNode // başlığın altına konacak içerik (ör. AI açıklaması)
  actions?: ReactNode // "Kombinle" butonunun altına eklenecek butonlar (ör. "yeniden yap")
}

// Renk analizi sonucu. Telefonda alt alta: başlık + açıklama → palet kartı → butonlar.
// Geniş ekranda iki sütun: solda başlık, açıklama ve butonlar; sağda palet kartı (CSS'te).
function ColorResult({ season, children, actions }: ColorResultProps) {
  const palette = palettes[season]

  return (
    <div className={styles.layout}>
      <div className={styles.intro}>
        {/* 4 mevsim adının da son sesli harfi a/ı olduğu için ek hep "sın" */}
        <h2 className={styles.title}>
          Sen bir <strong>{palette.name}</strong>sın {palette.emoji}
        </h2>
        {children}
      </div>

      <div className={styles.paletteCard}>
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
      </div>

      <div className={styles.actions}>
        <Link to="/kombin" className={styles.nextButton}>
          Kombinlemek istediğin bir şey var mı? →
        </Link>
        {actions}
      </div>
    </div>
  )
}

export default ColorResult
