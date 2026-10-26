import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { City, Gender } from '../types'
import { supabase } from '../lib/supabaseClient'
import GenderPicker from '../components/GenderPicker'
import CitySearch from '../components/CitySearch'
import styles from './OnboardingPage.module.css'

function OnboardingPage() {
  // Henüz seçim yapılmadıysa null
  const [selectedGender, setSelectedGender] = useState<Gender | null>(null)
  const [selectedCity, setSelectedCity] = useState<City | null>(null)

  // Kaydetme
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const navigate = useNavigate()

  async function handleSave() {
    // Buton zaten pasif ama TypeScript'e de "ikisi de seçili" diye garanti veriyoruz
    if (!selectedGender || !selectedCity) {
      return
    }

    setIsSaving(true)
    setSaveError('')

    // Giriş yapan kullanıcının id'si (tarayıcıdaki oturumdan, internet isteği yok)
    const { data: sessionData } = await supabase.auth.getSession()
    const userId = sessionData.session?.user.id

    // SQL: UPDATE profiles SET gender = ..., city_name = ... WHERE id = userId
    // (RLS zaten sadece kendi satırına izin verir; .eq yine de hangi satır olduğunu açıkça söyler)
    const { error } = await supabase
      .from('profiles')
      .update({
        gender: selectedGender,
        city_name: selectedCity.name,
        city_lat: selectedCity.latitude,
        city_lon: selectedCity.longitude,
      })
      .eq('id', userId)

    setIsSaving(false)

    if (error) {
      console.error('Profil kaydedilemedi:', error.code, error.message)
      setSaveError('Bilgilerin kaydedilemedi. Biraz sonra tekrar dene.')
      return
    }

    navigate('/renk-analizi')
  }

  return (
    <section>
      <h1>Seni biraz tanıyalım</h1>

      <h2 className={styles.question}>Cinsiyet</h2>
      <GenderPicker value={selectedGender} onChange={setSelectedGender} />

      <h2 className={styles.question}>Şehir</h2>
      <CitySearch selectedCity={selectedCity} onSelect={setSelectedCity} />

      <button
        type="button"
        className={styles.saveButton}
        disabled={!selectedGender || !selectedCity || isSaving}
        onClick={handleSave}
      >
        {isSaving ? 'Kaydediliyor…' : 'Devam et'}
      </button>

      {saveError && <p className={styles.error}>{saveError}</p>}

      <p className={styles.note}>
        Bu bilgiler sadece öneri yapmak için kullanılır. Profilden değiştirebilirsin.
      </p>
    </section>
  )
}

export default OnboardingPage
