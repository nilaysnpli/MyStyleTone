import { useEffect, useState } from 'react'
import { getCutout } from '../lib/cutout'
import type { OutfitPiece, WardrobeCategory } from '../types'
import styles from './OutfitCollage.module.css'

type OutfitCollageProps = {
  pieces: OutfitPiece[]
  startImageUrl: string | null // tek seferlik fotoğrafın önizleme adresi (yoksa null)
}

// Kolajda iki sütun: solda gövde (üst, elbise, alt) büyük; sağda tamamlayıcılar küçük
const LEFT_SLOTS: WardrobeCategory[] = ['top', 'dress', 'bottom']
const RIGHT_SLOTS: WardrobeCategory[] = ['outerwear', 'shoes', 'accessory']

// Kolajdaki bir parça: sadece fotoğraflılar (gardırop / başlangıç fotoğrafı)
type CollagePiece = { piece: OutfitPiece; photoUrl: string; cacheKey: string }

function toCollagePiece(piece: OutfitPiece, startImageUrl: string | null): CollagePiece | null {
  if (piece.source === 'start' && startImageUrl) {
    return { piece, photoUrl: startImageUrl, cacheKey: `start:${startImageUrl}` }
  }
  if (piece.source === 'wardrobe' && piece.image_url && piece.wardrobe_item_id) {
    return { piece, photoUrl: piece.image_url, cacheKey: piece.wardrobe_item_id }
  }
  return null // gardıropta olmayan parça: kolajda yok, kartın listesinde renk noktasıyla görünür
}

// Kombin kartının üstündeki "flat lay" kolaj (karar #56, #58): beyaz zeminde kesilmiş ürünler.
function OutfitCollage({ pieces, startImageUrl }: OutfitCollageProps) {
  const collagePieces = pieces
    .map((piece) => toCollagePiece(piece, startImageUrl))
    .filter((collagePiece): collagePiece is CollagePiece => collagePiece !== null)

  // cacheKey → kesilmiş görsel (PNG). Yoksa / başarısızsa orijinal fotoğraf gösterilir.
  const [cutouts, setCutouts] = useState<Record<string, string>>({})

  // Bağımlılık metin: parça listesi her çizimde yeni bir dizi olur, ama anahtarlar aynıysa effect tekrar çalışmasın
  const keysText = collagePieces.map((collagePiece) => `${collagePiece.cacheKey}>${collagePiece.photoUrl}`).join('|')

  useEffect(() => {
    let isCancelled = false
    for (const entry of keysText.split('|').filter(Boolean)) {
      const [cacheKey, photoUrl] = entry.split('>')
      getCutout(cacheKey, photoUrl).then((cutoutUrl) => {
        if (cutoutUrl && !isCancelled) {
          setCutouts((current) => ({ ...current, [cacheKey]: cutoutUrl }))
        }
      })
    }
    return () => {
      isCancelled = true
    }
  }, [keysText])

  // Gösterilecek parça yoksa kolaj hiç çizilmez
  if (collagePieces.length === 0) {
    return null
  }

  function columnFor(slots: WardrobeCategory[]) {
    return slots
      .map((slot) => collagePieces.find((collagePiece) => collagePiece.piece.slot === slot))
      .filter((collagePiece): collagePiece is CollagePiece => collagePiece !== undefined)
  }

  function renderTile(collagePiece: CollagePiece) {
    const { piece } = collagePiece
    const cutoutUrl = cutouts[collagePiece.cacheKey]
    return (
      <div key={piece.slot} className={styles.tile}>
        <img
          src={cutoutUrl ?? collagePiece.photoUrl}
          alt={piece.name}
          // Kesim hazır değilse orijinal: beyaz zemini kartın beyazına karışsın (multiply)
          className={cutoutUrl ? styles.cutout : styles.photo}
        />
      </div>
    )
  }

  const leftColumn = columnFor(LEFT_SLOTS)
  const rightColumn = columnFor(RIGHT_SLOTS)

  return (
    <div className={styles.collage}>
      {leftColumn.length > 0 && <div className={`${styles.column} ${styles.left}`}>{leftColumn.map(renderTile)}</div>}
      {rightColumn.length > 0 && (
        <div className={`${styles.column} ${styles.right}`}>{rightColumn.map(renderTile)}</div>
      )}
    </div>
  )
}

export default OutfitCollage
