import { useState, type SubmitEvent } from 'react'
import styles from './RefineBox.module.css'

// suggest-outfit'teki sınırla aynı
const MAX_INSTRUCTION_LENGTH = 200

// Hazır ince ayar seçenekleri: basınca hemen istek gider
const QUICK_INSTRUCTIONS = ['Daha rahat olsun', 'Daha şık olsun', 'Daha renkli olsun', 'Daha sade olsun']

type RefineBoxProps = {
  // Asıl isteği sayfa yapar; hata olursa fırlatır (mesajı burada gösteririz)
  onRefine: (instruction: string) => Promise<void>
  disabled: boolean // sayfada başka bir istek sürüyorsa
}

// Kombin kartının altındaki "ince ayar" kutusu (karar #40). Her uygulama = 1 AI isteği.
function RefineBox({ onRefine, disabled }: RefineBoxProps) {
  const [instruction, setInstruction] = useState('')
  const [isRefining, setIsRefining] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const isBusy = disabled || isRefining

  async function refine(text: string) {
    setIsRefining(true)
    setErrorMessage('')
    try {
      await onRefine(text)
      setInstruction('') // başarılıysa kutu boşalır; hata olursa yazdığı kaybolmasın
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Bir şeyler ters gitti.')
    } finally {
      setIsRefining(false)
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (instruction.trim() !== '') {
      refine(instruction)
    }
  }

  return (
    <form className={styles.box} onSubmit={handleSubmit}>
      <h2 className={styles.label}>Beğenmedin mi? İnce ayar yap</h2>

      <div className={styles.chips}>
        {QUICK_INSTRUCTIONS.map((quick) => (
          <button key={quick} type="button" className={styles.chip} onClick={() => refine(quick)} disabled={isBusy}>
            {quick}
          </button>
        ))}
      </div>

      <div className={styles.row}>
        <input
          type="text"
          value={instruction}
          onChange={(event) => setInstruction(event.target.value)}
          maxLength={MAX_INSTRUCTION_LENGTH}
          placeholder="Ör. Ayakkabıyı değiştir, ceket ekle"
          aria-label="İnce ayar isteğin"
          disabled={isBusy}
        />
        <button type="submit" className={styles.applyButton} disabled={isBusy || instruction.trim() === ''}>
          Uygula
        </button>
      </div>
      <p className={styles.hint}>ⓘ İsim, adres gibi kişisel bilgi yazma.</p>

      {isRefining && <p className={styles.status}>Kombin güncelleniyor…</p>}
      {errorMessage && <p className={styles.error}>{errorMessage}</p>}
    </form>
  )
}

export default RefineBox
