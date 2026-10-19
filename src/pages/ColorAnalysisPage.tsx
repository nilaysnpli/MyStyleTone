import { useEffect, useState } from 'react'
import { colorQuestions } from '../data/colorQuestions'
import { scoreColorAnswers } from '../logic/colorScoring'
import { supabase } from '../lib/supabaseClient'
import ColorResult from '../components/ColorResult'
import type { ColorAnswers, ColorQuestion, Season } from '../types'
import styles from './ColorAnalysisPage.module.css'

function ColorAnalysisPage() {
  // Veritabanındaki kayıtlı sonuç (yoksa null → sorular gösterilir)
  const [savedSeason, setSavedSeason] = useState<Season | null>(null)
  const [isLoadingSaved, setIsLoadingSaved] = useState(true)
  const [loadError, setLoadError] = useState('')

  // Cevaplar: soru id → cevap id, ör. { veins: 'green' }
  const [answers, setAnswers] = useState<ColorAnswers>({})
  // Kaçıncı sorudayız (0'dan başlar). Soru sayısına eşitse hepsi cevaplandı.
  const [currentIndex, setCurrentIndex] = useState(0)

  // Sonucu kaydetme
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  // Sayfa açılınca bir kez: daha önce kaydedilmiş bir sonuç var mı?
  useEffect(() => {
    async function loadSavedSeason() {
      const { data: profile, error } = await supabase.from('profiles').select('season').single()

      if (error) {
        console.error('Kayıtlı renk sonucu okunamadı:', error.code, error.message)
        setLoadError('Renk analizin yüklenemedi. Sayfayı yenileyip tekrar dene.')
      } else {
        setSavedSeason(profile.season)
      }
      setIsLoadingSaved(false)
    }

    loadSavedSeason()
  }, [])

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
      return
    }

    // Kaydedildi: artık bu bizim kayıtlı sonucumuz
    setSavedSeason(result.season)
  }

  // Testi baştan başlat (kayıtlı sonuç, yeni test kaydedilene kadar veritabanında kalır)
  function handleRetake() {
    setSavedSeason(null)
    setAnswers({})
    setCurrentIndex(0)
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

  if (isLoadingSaved) {
    return <p>Yükleniyor…</p>
  }

  if (loadError) {
    return <p className={styles.error}>{loadError}</p>
  }

  // Kayıtlı sonuç varsa: paleti ve "yeniden yap" butonunu göster
  if (savedSeason) {
    return (
      <section>
        <h1>Renk analizi</h1>
        <ColorResult season={savedSeason} />
        <button type="button" className={styles.retakeButton} onClick={handleRetake}>
          Renk analizini yeniden yap
        </button>
      </section>
    )
  }

  // Hepsi cevaplandı ama henüz kaydedilmedi (kaydediliyor ya da hata).
  // Sonuç state değil: cevaplardan her seferinde türetilir.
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
