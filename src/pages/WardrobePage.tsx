import { useState } from 'react'
import AddItemFlow from '../components/AddItemFlow'
import styles from './WardrobePage.module.css'

function WardrobePage() {
  // Ekleme kutusu açık mı?
  const [isAdding, setIsAdding] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  function handleSaved() {
    setIsAdding(false)
    setSuccessMessage('Parça gardırobuna eklendi ✓')
  }

  function handleStartAdding() {
    setSuccessMessage('')
    setIsAdding(true)
  }

  return (
    <section>
      <h1>Gardırobum</h1>

      {successMessage && <p className={styles.success}>{successMessage}</p>}

      {isAdding ? (
        <AddItemFlow onCancel={() => setIsAdding(false)} onSaved={handleSaved} />
      ) : (
        <button type="button" className={styles.addButton} onClick={handleStartAdding}>
          ＋ Parça ekle
        </button>
      )}

      {/* Parça listesi, sayaç ve filtre: sonraki adımda */}
    </section>
  )
}

export default WardrobePage
