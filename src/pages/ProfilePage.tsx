import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabaseClient'
import GenderPicker from '../components/GenderPicker'
import CitySearch from '../components/CitySearch'
import DeleteAccountSection from '../components/DeleteAccountSection'
import type { City, Gender } from '../types'
import styles from './ProfilePage.module.css'

function ProfilePage() {
  // Mevcut bilgiler (açılışta profiles'tan okunur)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [selectedGender, setSelectedGender] = useState<Gender | null>(null)
  const [selectedCity, setSelectedCity] = useState<City | null>(null)

  // Kaydetme
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [isSaved, setIsSaved] = useState(false)

  const [isSigningOut, setIsSigningOut] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let isCancelled = false
    async function loadProfile() {
      const { data, error } = await supabase
        .from('profiles')
        .select('gender, city_name, city_lat, city_lon')
        .single()
      if (isCancelled) return

      if (error) {
        console.error('Profil okunamadı:', error.code, error.message)
        setLoadError('Bilgilerin yüklenemedi. Sayfayı yenileyip tekrar dene.')
      } else {
        setSelectedGender(data.gender)
        // Profilde sadece ad + koordinat var; CitySearch'ün beklediği City şekline çeviriyoruz
        if (data.city_name && data.city_lat !== null && data.city_lon !== null) {
          setSelectedCity({ id: 0, name: data.city_name, latitude: data.city_lat, longitude: data.city_lon })
        }
      }
      setIsLoading(false)
    }
    loadProfile()
    return () => {
      isCancelled = true
    }
  }, [])

  // Bir şey değişince "Kaydedildi ✓" kalksın
  function handleGenderChange(gender: Gender) {
    setSelectedGender(gender)
    setIsSaved(false)
  }

  function handleCityChange(city: City | null) {
    setSelectedCity(city)
    setIsSaved(false)
  }

  async function handleSave() {
    if (!selectedGender || !selectedCity) return

    setIsSaving(true)
    setSaveError('')

    const { data: sessionData } = await supabase.auth.getSession()
    const userId = sessionData.session?.user.id

    // SQL: UPDATE profiles SET ... WHERE id = userId (Başlangıç sayfasıyla aynı)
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
    setIsSaved(true)
  }

  async function handleSignOut() {
    setIsSigningOut(true)
    setErrorMessage('')

    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Çıkış hatası:', error.code, error.message)
      setErrorMessage('Çıkış yapılamadı. Tekrar dene.')
      setIsSigningOut(false)
    }
    // Başarılıysa bir şey yapmaya gerek yok: App oturumun bittiğini duyar,
    // RequireAuth da kullanıcıyı ana adrese (tanıtım sayfası) gönderir.
  }

  return (
    <section>
      <h1>Profil</h1>

      <h2 className={styles.question}>Cinsiyet</h2>
      {isLoading && <p className={styles.status}>Yükleniyor…</p>}
      {loadError && <p className={styles.error}>{loadError}</p>}

      {/* Bilgiler yüklenince göster: CitySearch kutuyu mevcut şehrin adıyla başlatır */}
      {!isLoading && !loadError && (
        <>
          <GenderPicker value={selectedGender} onChange={handleGenderChange} />

          <h2 className={styles.question}>Şehir</h2>
          <CitySearch selectedCity={selectedCity} onSelect={handleCityChange} />

          <button
            type="button"
            className={styles.saveButton}
            onClick={handleSave}
            disabled={!selectedGender || !selectedCity || isSaving}
          >
            {isSaving ? 'Kaydediliyor…' : 'Kaydet'}
          </button>
          {isSaved && <p className={styles.saved}>Kaydedildi ✓</p>}
          {saveError && <p className={styles.error}>{saveError}</p>}
        </>
      )}

      <div className={styles.links}>
        <Link to="/renk-analizi">Renk paletim →</Link>
        <Link to="/gizlilik">Aydınlatma metni</Link>
      </div>

      <button type="button" className={styles.signOutButton} onClick={handleSignOut} disabled={isSigningOut}>
        {isSigningOut ? 'Çıkış yapılıyor…' : 'Çıkış yap'}
      </button>

      {errorMessage && <p className={styles.error}>{errorMessage}</p>}

      <DeleteAccountSection />
    </section>
  )
}

export default ProfilePage
