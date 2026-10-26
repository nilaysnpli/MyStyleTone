import { useEffect, useState } from 'react'
import type { City } from '../types'
import { searchCities } from '../lib/geocoding'
import styles from './CitySearch.module.css'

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

type CitySearchProps = {
  selectedCity: City | null // seçili şehir; kullanıcı yeniden yazmaya başlayınca null olur
  onSelect: (city: City | null) => void
}

// Yazdıkça Open-Meteo'da şehir arar, sonuçlardan birini seçtirir.
// Arama durumu (metin, sonuçlar, yükleniyor) burada; seçilen şehri sayfa tutar.
// Başlangıç ve Profil sayfası ortak kullanır.
function CitySearch({ selectedCity, onSelect }: CitySearchProps) {
  // Kutu, seçili şehrin adıyla başlar (Profil'de mevcut şehir görünsün)
  const [cityQuery, setCityQuery] = useState(selectedCity?.name ?? '')
  const [cityResults, setCityResults] = useState<City[]>([])
  const [searchedQuery, setSearchedQuery] = useState('') // sonuçlar hangi metin için geldi
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')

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
    setCityQuery(city.name)
    onSelect(city)
  }

  return (
    <>
      <label className={styles.cityField}>
        Yaşadığın şehri yaz
        <input
          type="text"
          placeholder="ör. İzmir"
          autoComplete="off"
          value={cityQuery}
          onChange={(event) => {
            setCityQuery(event.target.value)
            onSelect(null) // yeniden yazıyorsa eski seçim geçersiz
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
    </>
  )
}

export default CitySearch
