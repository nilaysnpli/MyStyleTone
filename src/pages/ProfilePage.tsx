import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { supabase } from '../lib/supabaseClient'
import GenderPicker from '../components/GenderPicker'
import CitySearch from '../components/CitySearch'
import DeleteAccountSection from '../components/DeleteAccountSection'
import { palettes } from '../data/palettes'
import type { City, Gender, Season } from '../types'
import styles from './ProfilePage.module.css'

function ProfilePage() {
  // Mevcut bilgiler (açılışta profiles'tan okunur)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [selectedGender, setSelectedGender] = useState<Gender | null>(null)
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const [season, setSeason] = useState<Season | null>(null) // "Renk paletim" kartı için (sadece gösterilir)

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
        .select('gender, city_name, city_lat, city_lon, season')
        .single()
      if (isCancelled) return

      if (error) {
        console.error('Profil okunamadı:', error.code, error.message)
        setLoadError('Bilgilerin yüklenemedi. Sayfayı yenileyip tekrar dene.')
      } else {
        setSelectedGender(data.gender)
        setSeason(data.season)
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

  const palette = season ? palettes[season] : null

  return (
    <section>
      <h1>Profil</h1>

      {/* Telefonda kartlar alt alta; geniş ekranda solda "Bilgilerim", sağda palet + hesap (CSS'te) */}
      <div className={styles.layout}>
        <div className={`${styles.card} ${styles.infoCard}`}>
          <h2 className={styles.cardTitle}>Bilgilerim</h2>
          {isLoading && <p className={styles.status}>Yükleniyor…</p>}
          {loadError && <p className={styles.error}>{loadError}</p>}

          {/* Bilgiler yüklenince göster: CitySearch kutuyu mevcut şehrin adıyla başlatır */}
          {!isLoading && !loadError && (
            <>
              <h3 className={styles.question}>Cinsiyet</h3>
              <GenderPicker value={selectedGender} onChange={handleGenderChange} />

              <h3 className={styles.question}>Şehir</h3>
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
        </div>

        <div className={`${styles.card} ${styles.paletteCard}`}>
          <h2 className={styles.cardTitle}>Renk paletim</h2>
          {palette ? (
            <>
              <p className={styles.seasonName}>
                {palette.emoji} {palette.name} renk tipi
              </p>
              <div className={styles.dots} aria-hidden="true">
                {palette.colors.map((color) => (
                  <span
                    key={color.name}
                    className={styles.dot}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  />
                ))}
              </div>
              <Link to="/renk-analizi" className={styles.cardLink}>
                Paletimi gör →
              </Link>
            </>
          ) : (
            !isLoading && (
              <>
                <p className={styles.status}>Henüz renk analizi yapmadın.</p>
                <Link to="/renk-analizi" className={styles.cardLink}>
                  Renk analizini yap →
                </Link>
              </>
            )
          )}
        </div>

        <div className={`${styles.card} ${styles.accountCard}`}>
          <h2 className={styles.cardTitle}>Hesap</h2>
          <Link to="/gizlilik" className={styles.cardLink}>
            Aydınlatma metni →
          </Link>

          <button type="button" className={styles.signOutButton} onClick={handleSignOut} disabled={isSigningOut}>
            {isSigningOut ? 'Çıkış yapılıyor…' : 'Çıkış yap'}
          </button>
          {errorMessage && <p className={styles.error}>{errorMessage}</p>}

          <DeleteAccountSection />
        </div>
      </div>
    </section>
  )
}

export default ProfilePage
