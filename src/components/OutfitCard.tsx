import { categoryLabels } from '../data/categories'
import { formatOutfitContext } from '../logic/outfitContext'
import type { OutfitSuggestion } from '../types'
import styles from './OutfitCard.module.css'

type OutfitCardProps = {
  suggestion: OutfitSuggestion
  startImageUrl: string | null // tek seferlik fotoğrafın önizleme adresi (yoksa null)
}

// Kombin kartı (DESIGN.md §5). Kaydedilmez: sayfadan çıkınca kaybolur.
function OutfitCard({ suggestion, startImageUrl }: OutfitCardProps) {
  const contextLine = formatOutfitContext(suggestion.context)

  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <h2 className={styles.title}>{suggestion.title}</h2>
        {contextLine && <p className={styles.context}>{contextLine}</p>}
      </header>

      <ul className={styles.pieces}>
        {suggestion.pieces.map((piece) => {
          // Fotoğraftan gelen parça → fotoğrafın kendisi; diğerleri → renk kutucuğu
          const showPhoto = piece.source === 'start' && startImageUrl !== null
          return (
            <li key={piece.slot} className={styles.piece}>
              {showPhoto ? (
                <img src={startImageUrl} alt={piece.name} className={styles.photo} />
              ) : (
                <div
                  className={styles.colorBox}
                  style={{ backgroundColor: piece.color_hex }}
                  aria-hidden="true"
                />
              )}
              <div className={styles.pieceText}>
                <span className={styles.slot}>{categoryLabels[piece.slot]}</span>
                <span className={styles.name}>{piece.name}</span>
                <span className={styles.note}>
                  {piece.color_name}
                  {piece.source === 'generic' && ' · Gardırobunda yok'}
                </span>
              </div>
            </li>
          )
        })}
      </ul>

      <footer className={styles.footer}>
        <p className={styles.reason}>
          <strong>Neden?</strong> {suggestion.reason}
        </p>
        {suggestion.weather_note && <p className={styles.weatherNote}>☂ {suggestion.weather_note}</p>}
      </footer>
    </article>
  )
}

export default OutfitCard
