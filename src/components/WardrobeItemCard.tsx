import { categoryLabels } from '../data/categories'
import type { WardrobeItem } from '../types'
import styles from './WardrobeItemCard.module.css'

type WardrobeItemCardProps = {
  item: WardrobeItem
}

// Gardırop ızgarasındaki tek parça: fotoğraf + kategori + renk
function WardrobeItemCard({ item }: WardrobeItemCardProps) {
  return (
    <article className={styles.card}>
      {item.imageUrl ? (
        <img src={item.imageUrl} alt={item.description} className={styles.image} loading="lazy" />
      ) : (
        // Fotoğraf linki alınamadıysa renk kutusu yer tutar
        <div className={styles.image} style={{ background: item.color_hex }} />
      )}
      <div className={styles.info}>
        <span className={styles.category}>{categoryLabels[item.category]}</span>
        <span className={styles.color}>
          <span className={styles.colorDot} style={{ background: item.color_hex }} />
          {item.color_name}
        </span>
      </div>
    </article>
  )
}

export default WardrobeItemCard
