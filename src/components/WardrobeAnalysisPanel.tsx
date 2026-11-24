import { useState } from 'react'
import { analyzeWardrobe } from '../lib/api'
import { googleSearchUrl } from '../logic/searchLink'
import { categoryLabels } from '../data/categories'
import type { WardrobeAnalysis, WardrobeAnalysisNote, WardrobeItem } from '../types'
import styles from './WardrobeAnalysisPanel.module.css'

type WardrobeAnalysisPanelProps = {
  items: WardrobeItem[] // küçük fotoğrafları göstermek için (analiz sunucuda ayrıca okunur)
}

// Gardırop analizi (karar #54): butona basınca 1 AI isteği; sonuç sadece ekranda, kaydedilmez
function WardrobeAnalysisPanel({ items }: WardrobeAnalysisPanelProps) {
  const [analysis, setAnalysis] = useState<WardrobeAnalysis | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleAnalyze() {
    setIsAnalyzing(true)
    setErrorMessage('')
    try {
      setAnalysis(await analyzeWardrobe())
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gardırobun analiz edilemedi.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  // Parçanın küçük fotoğrafı: id ile sayfadaki listeden bulunur (yoksa fotoğrafsız)
  function renderNote(note: WardrobeAnalysisNote) {
    const imageUrl = items.find((item) => item.id === note.wardrobe_item_id)?.imageUrl
    return (
      <li key={note.wardrobe_item_id} className={styles.note}>
        {imageUrl && <img src={imageUrl} alt="" className={styles.thumb} />}
        <div>
          <strong>{note.name}</strong> <span className={styles.muted}>· {note.color_name}</span>
          <p className={styles.comment}>{note.comment}</p>
        </div>
      </li>
    )
  }

  // Henüz analiz yok: tanıtım + buton
  if (!analysis) {
    return (
      <div className={styles.box}>
        <h2 className={styles.title}>🧠 Gardırop analizi</h2>
        <p className={styles.intro}>
          Yapay zekâ gardırobunu renk paletine göre değerlendirsin: hangi parçaların sana çok yakışıyor, hangilerini
          nasıl kullanabilirsin, gardırobuna ne eklesen iyi olur.
        </p>
        <button type="button" className={styles.button} onClick={handleAnalyze} disabled={isAnalyzing}>
          {isAnalyzing ? 'Gardırobun inceleniyor…' : 'Gardırobumu analiz et'}
        </button>
        {errorMessage && <p className={styles.error}>{errorMessage}</p>}
      </div>
    )
  }

  // Yarısından fazlası uyuyorsa ✓, değilse ⚠ (uyarı değil, tavsiye tonu)
  const isMostlyMatching = analysis.matching * 2 >= analysis.total

  return (
    <div className={styles.box}>
      <h2 className={styles.title}>🧠 Gardırop analizin — {analysis.season_name}</h2>

      <p className={`${styles.count} ${isMostlyMatching ? styles.countGood : styles.countWarn}`}>
        <span aria-hidden="true">{isMostlyMatching ? '✓' : '⚠'}</span> {analysis.total} parçanın{' '}
        {analysis.matching} tanesi {analysis.season_name} paletine uyuyor.
      </p>
      <p className={styles.summary}>{analysis.summary}</p>

      {analysis.strengths.length > 0 && (
        <>
          <h3 className={styles.sectionTitle}>✅ Güçlü yanların</h3>
          <ul className={styles.list}>{analysis.strengths.map(renderNote)}</ul>
        </>
      )}

      {analysis.reconsider.length > 0 && (
        <>
          <h3 className={styles.sectionTitle}>🔄 Gözden geçirebileceklerin</h3>
          <ul className={styles.list}>{analysis.reconsider.map(renderNote)}</ul>
        </>
      )}

      {analysis.gaps.length > 0 && (
        <>
          <h3 className={styles.sectionTitle}>🛍️ Gardırobuna iyi gelecek parçalar</h3>
          <ul className={styles.list}>
            {analysis.gaps.map((gap) => (
              <li key={gap.name} className={styles.note}>
                <div>
                  <strong>{gap.name}</strong>{' '}
                  <span className={styles.muted}>· {categoryLabels[gap.category]}</span>
                  <p className={styles.comment}>{gap.reason}</p>
                  <a
                    href={googleSearchUrl(gap.search_query)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.searchLink}
                  >
                    🔎 İnternette ara
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <button type="button" className={styles.secondaryButton} onClick={handleAnalyze} disabled={isAnalyzing}>
        {isAnalyzing ? 'Gardırobun inceleniyor…' : 'Yeniden analiz et'}
      </button>
      {errorMessage && <p className={styles.error}>{errorMessage}</p>}
    </div>
  )
}

export default WardrobeAnalysisPanel
