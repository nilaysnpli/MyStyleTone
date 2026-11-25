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

// Kolajdaki bir parça: fotoğraflı (gardırop / başlangıç fotoğrafı) ya da renk kutusu (alışveriş fikri)
type CollagePiece =
  | { kind: 'photo'; piece: OutfitPiece; photoUrl: string; cacheKey: string }
  | { kind: 'color'; piece: OutfitPiece }

function toCollagePiece(piece: OutfitPiece, startImageUrl: string | null): CollagePiece | null {
  if (piece.source === 'start' && startImageUrl) {
    return { kind: 'photo', piece, photoUrl: startImageUrl, cacheKey: `start:${startImageUrl}` }
  }
  if (piece.source === 'wardrobe' && piece.image_url && piece.wardrobe_item_id) {
    return { kind: 'photo', piece, photoUrl: piece.image_url, cacheKey: piece.wardrobe_item_id }
  }
  // Alışveriş fikri (search_query sadece alışveriş modunda gelir): renk kutusu
  if (piece.source === 'generic' && piece.search_query) {
    return { kind: 'color', piece }
  }
  return null // gardırop modunda eksik parça: kolajda yok, kartın listesinde renk noktasıyla görünür
}

// Kombin kartının üstündeki "flat lay" kolaj (karar #56, #58): beyaz zeminde kesilmiş ürünler.
function OutfitCollage({ pieces, startImageUrl }: OutfitCollageProps) {
  const collagePieces = pieces
    .map((piece) => toCollagePiece(piece, startImageUrl))
    .filter((collagePiece): collagePiece is CollagePiece => collagePiece !== null)
  // Sadece fotoğraflılar: arka planı silinecek olanlar
  const photoPieces = collagePieces.filter((collagePiece) => collagePiece.kind === 'photo')

  // cacheKey → kesilmiş görsel (PNG). Yoksa / başarısızsa orijinal fotoğraf gösterilir.
  const [cutouts, setCutouts] = useState<Record<string, string>>({})

  // Bağımlılık metin: parça listesi her çizimde yeni bir dizi olur, ama anahtarlar aynıysa effect tekrar çalışmasın
  const keysText = photoPieces
    .map((photoPiece) => (photoPiece.kind === 'photo' ? `${photoPiece.cacheKey}>${photoPiece.photoUrl}` : ''))
    .join('|')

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

    // Alışveriş fikri: kumaş numunesi gibi renk kutusu + altında adı
    if (collagePiece.kind === 'color') {
      return (
        <div key={piece.slot} className={styles.tile}>
          <figure className={styles.swatch}>
            <div className={styles.swatchColor} style={{ backgroundColor: piece.color_hex }} />
            <figcaption className={styles.swatchName}>{piece.name}</figcaption>
          </figure>
        </div>
      )
    }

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
