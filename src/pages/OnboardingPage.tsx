import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import type { City, Gender } from '../types'
import { searchCities } from '../lib/geocoding'
import { supabase } from '../lib/supabaseClient'
import styles from './OnboardingPage.module.css'

// Ekranda görünen Türkçe etiketler; değer (value) veritabanına gidecek olan
const genderOptions: { value: Gender; label: string }[] = [
  { value: 'female', label: 'Kadın' },
  { value: 'male', label: 'Erkek' },
  { value: 'unspecified', label: 'Belirtmek istemiyorum' },
]

// Listede gösterilecek metin: "İzmit, Kocaeli, Türkiye Cumhuriyeti"
function cityLabel(city: City) {
  const parts = [city.name]
  if (city.region && city.region !== city.name) {
    parts.push(city.region)
  }
  if (city.country) {
    parts.push(city.country)
  }
  return parts.join(', ')
}

function OnboardingPage() {
  // Henüz seçim yapılmadıysa null
  const [selectedGender, setSelectedGender] = useState<Gender | null>(null)

  // Şehir arama
  const [cityQuery, setCityQuery] = useState('') // kutuya yazılan metin
  const [cityResults, setCityResults] = useState<City[]>([])
  const [searchedQuery, setSearchedQuery] = useState('') // sonuçlar hangi metin için geldi
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')

  // Kaydetme
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const navigate = useNavigate()

  const trimmedQuery = cityQuery.trim()
  // Şehir seçilmediyse ve en az 2 harf yazıldıysa öneri listesi gösterilir
  const isSearchActive = selectedCity === null && trimmedQuery.length >= 2

  // Yazılan metin değişince: 400 ms bekle, yazmaya devam etmediyse ara
  useEffect(() => {
    if (!isSearchActive) {
      return
    }

    let isCancelled = false

    const timerId = setTimeout(async () => {
      setIsSearching(true)
      setSearchError('')
      try {
        const cities = await searchCities(trimmedQuery)
        // Bu arada yeni bir harf yazıldıysa eski cevabı gösterme
        if (!isCancelled) {
          setCityResults(cities)
          setSearchedQuery(trimmedQuery)
        }
      } catch (error) {
        console.error(error)
        if (!isCancelled) {
          setSearchError('Şehirler yüklenemedi. İnternet bağlantını kontrol et.')
        }
      } finally {
        setIsSearching(false)
      }
    }, 400)

    // Metin tekrar değişirse: bekleyen aramayı iptal et
    return () => {
      isCancelled = true
      clearTimeout(timerId)
    }
  }, [trimmedQuery, isSearchActive])

  function handleCitySelect(city: City) {
    setSelectedCity(city)
    setCityQuery(city.name)
  }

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
      <div className={styles.cards}>
        {genderOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            className={option.value === selectedGender ? `${styles.card} ${styles.cardSelected}` : styles.card}
            aria-pressed={option.value === selectedGender}
            onClick={() => setSelectedGender(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <h2 className={styles.question}>Şehir</h2>
      <label className={styles.cityField}>
        Yaşadığın şehri yaz
        <input
          type="text"
          placeholder="ör. İzmir"
          autoComplete="off"
          value={cityQuery}
          onChange={(event) => {
            setCityQuery(event.target.value)
            setSelectedCity(null) // yeniden yazıyorsa eski seçim geçersiz
          }}
        />
      </label>

      {isSearchActive && isSearching && <p className={styles.status}>Aranıyor…</p>}
      {isSearchActive && searchError && <p className={styles.error}>{searchError}</p>}
      {isSearchActive && searchedQuery === trimmedQuery && cityResults.length === 0 && (
        <p className={styles.status}>Sonuç bulunamadı.</p>
      )}

      {isSearchActive && cityResults.length > 0 && (
        <ul className={styles.cityList}>
          {cityResults.map((city) => (
            <li key={city.id}>
              <button type="button" className={styles.cityOption} onClick={() => handleCitySelect(city)}>
                {cityLabel(city)}
              </button>
            </li>
          ))}
        </ul>
      )}

      {selectedCity && <p className={styles.status}>Seçilen: {cityLabel(selectedCity)}</p>}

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
