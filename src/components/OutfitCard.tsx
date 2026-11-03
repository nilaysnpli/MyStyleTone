import { categoryLabels, harmonyLabels } from '../data/categories'
import { formatOutfitContext } from '../logic/outfitContext'
import { googleSearchUrl } from '../logic/searchLink'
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
          // Yüklenen fotoğraf / gardırop fotoğrafı; ikisi de yoksa (genel parça) renk kutucuğu
          const photoUrl =
            piece.source === 'start' ? startImageUrl : piece.source === 'wardrobe' ? piece.image_url : null
          return (
            <li key={piece.slot} className={styles.piece}>
              {photoUrl ? (
                <img src={photoUrl} alt={piece.name} className={styles.photo} loading="lazy" />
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
                  {piece.source === 'wardrobe' && ' · Gardırobundan'}
                  {/* search_query sadece alışveriş modunda gelir */}
                  {piece.source === 'generic' && (piece.search_query ? ' · Alışveriş fikri' : ' · Gardırobunda yok')}
                </span>
                {piece.search_query && (
                  // Yeni sekmede açılır; noopener → Google sayfası bizim sekmemize erişemez
                  <a
                    href={googleSearchUrl(piece.search_query)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.searchLink}
                  >
                    🔎 İnternette ara
                  </a>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      <footer className={styles.footer}>
        {suggestion.harmony && (
          <p className={styles.harmony}>🎨 Renk uyumu: {harmonyLabels[suggestion.harmony]}</p>
        )}
        <p className={styles.reason}>
          <strong>Neden?</strong> {suggestion.reason}
        </p>
        {suggestion.weather_note && <p className={styles.weatherNote}>☂ {suggestion.weather_note}</p>}
      </footer>
    </article>
  )
}

export default OutfitCard
