import { useState } from 'react'
import { colorQuestions } from '../data/colorQuestions'
import { scoreColorAnswers } from '../logic/colorScoring'
import { supabase } from '../lib/supabaseClient'
import ColorResult from '../components/ColorResult'
import type { ColorAnswers, ColorQuestion } from '../types'
import styles from './ColorAnalysisPage.module.css'

function ColorAnalysisPage() {
  // Cevaplar: soru id → cevap id, ör. { veins: 'green' }
  const [answers, setAnswers] = useState<ColorAnswers>({})
  // Kaçıncı sorudayız (0'dan başlar). Soru sayısına eşitse hepsi cevaplandı.
  const [currentIndex, setCurrentIndex] = useState(0)

  // Sonucu kaydetme
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const isFinished = currentIndex === colorQuestions.length
  // Ekranda balon olarak görünecek, cevaplanmış sorular
  const answeredQuestions = colorQuestions.slice(0, currentIndex)
  const currentQuestion = colorQuestions[currentIndex]

  // Seçilen cevabın Türkçe yazısı (kullanıcı balonunda gösterilir)
  function answerLabel(question: ColorQuestion) {
    const selectedOption = question.options.find((option) => option.id === answers[question.id])
    return selectedOption?.label
  }

  async function saveResult(finalAnswers: ColorAnswers) {
    setIsSaving(true)
    setSaveError('')

    const { data: sessionData } = await supabase.auth.getSession()
    const userId = sessionData.session?.user.id
    const result = scoreColorAnswers(finalAnswers)

    const { error } = await supabase
      .from('profiles')
      .update({
        season: result.season,
        color_answers: finalAnswers, // jsonb sütunu: nesne doğrudan JSON olarak kaydedilir
        color_explanation: null, // eski AI açıklaması yeni sonuca uymaz
      })
      .eq('id', userId)

    setIsSaving(false)

    if (error) {
      console.error('Renk sonucu kaydedilemedi:', error.code, error.message)
      setSaveError('Sonucun kaydedilemedi.')
    }
  }

  function handleAnswer(optionId: string) {
    // Eski sözlüğü kopyala, bu sorunun cevabını ekle (ya da değiştir)
    const newAnswers = { ...answers, [currentQuestion.id]: optionId }
    setAnswers(newAnswers)
    setCurrentIndex(currentIndex + 1)

    // Son soruysa kaydet. Dikkat: "answers" değil "newAnswers" gönderiyoruz,
    // çünkü setAnswers state'i hemen değil, bir sonraki çizimde günceller.
    if (currentIndex + 1 === colorQuestions.length) {
      saveResult(newAnswers)
    }
  }

  function handleBack() {
    setCurrentIndex(currentIndex - 1)
  }

  // Hepsi cevaplandıysa sonucu göster (state değil: cevaplardan her seferinde türetilir)
  if (isFinished) {
    const result = scoreColorAnswers(answers)
    return (
      <section>
        <h1>Renk analizi</h1>

        {isSaving && <p className={styles.progress}>Sonucun kaydediliyor…</p>}
        {saveError && (
          <p className={styles.error}>
            {saveError}{' '}
            <button type="button" className={styles.retryButton} onClick={() => saveResult(answers)}>
              Tekrar dene
            </button>
          </p>
        )}

        <ColorResult season={result.season} />
      </section>
    )
  }

  return (
    <section>
      <h1>Renk analizi</h1>

      <p className={styles.progress}>
        Soru {currentIndex + 1} / {colorQuestions.length}
      </p>

      <div className={styles.chat}>
        {/* Cevaplanmış sorular: solda soru, sağda cevap */}
        {answeredQuestions.map((question) => (
          <div key={question.id} className={styles.exchange}>
            <p className={styles.assistantBubble}>{question.text}</p>
            <p className={styles.userBubble}>{answerLabel(question)}</p>
          </div>
        ))}

        {/* Şu anki soru ve cevap seçenekleri */}
        <div className={styles.exchange}>
          <p className={styles.assistantBubble}>{currentQuestion.text}</p>
          <div className={styles.chips}>
            {currentQuestion.options.map((option) => (
              <button
                key={option.id}
                type="button"
                className={styles.chip}
                onClick={() => handleAnswer(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {currentIndex > 0 && (
        <button type="button" className={styles.backLink} onClick={handleBack}>
          ← Önceki soru
        </button>
      )}
    </section>
  )
}

export default ColorAnalysisPage
