import type { Gender } from '../types'
import styles from './GenderPicker.module.css'

// Ekranda görünen Türkçe etiketler; değer (value) veritabanına gidecek olan
const genderOptions: { value: Gender; label: string }[] = [
  { value: 'female', label: 'Kadın' },
  { value: 'male', label: 'Erkek' },
  { value: 'unspecified', label: 'Belirtmek istemiyorum' },
]

type GenderPickerProps = {
  value: Gender | null // seçili cinsiyet (henüz seçilmediyse null)
  onChange: (gender: Gender) => void
}

// 3 cinsiyet kartı. Seçimi kendisi tutmaz: sayfa tutar, buraya prop olarak verir.
// Başlangıç ve Profil sayfası ortak kullanır.
function GenderPicker({ value, onChange }: GenderPickerProps) {
  return (
    <div className={styles.cards}>
      {genderOptions.map((option) => (
        <button
          key={option.value}
          type="button"
          className={option.value === value ? `${styles.card} ${styles.cardSelected}` : styles.card}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export default GenderPicker
