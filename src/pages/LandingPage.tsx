import { Link } from 'react-router'
import { harmonyLabels } from '../data/categories'
import { formatOutfitContext } from '../logic/outfitContext'
import type { OutfitSuggestion } from '../types'
import styles from './LandingPage.module.css'

// Tanıtım sayfası (karar #56): giriş yapmamış ziyaretçi "/" adresinde bunu görür.
// Metinler bizim; yapı Acloset'ten ilham (başlık → sorunlar → nasıl çalışır → özellikler → gizlilik → çağrı).
// Sahte kullanıcı sayısı / yorum YOK (gerçek kullanıcımız yok, uydurmak yanıltıcı olur).

// Büyük başlığın yanındaki örnek kart: uygulamanın kolajı, örnek verilerle (AI isteği yok)
const sampleSuggestion: OutfitSuggestion = {
  title: 'Ofiste Rahat Şıklık',
  context: { city: 'İzmir', tempC: 16, condition: 'parçalı bulutlu', occasion: 'İş' },
  // Hepsi nötr (vurgu rengi yok) → harmony etiketi verilmedi, kartta 🎨 satırı çıkmaz
  // Renkler Kış paletinden (src/data/palettes.ts). Krem + siyah hiçbir paletde birlikte yok → saf beyaz
  pieces: [
    { slot: 'top', source: 'generic', name: 'Saf beyaz ipek bluz', color_name: 'Saf beyaz', color_hex: '#FFFFFF', search_query: 'Beyaz ipek bluz' },
    { slot: 'bottom', source: 'generic', name: 'Koyu mavi kot', color_name: 'Koyu mavi', color_hex: '#1F2A44', search_query: 'Koyu mavi bol kot pantolon' },
    { slot: 'outerwear', source: 'generic', name: 'Siyah blazer', color_name: 'Siyah', color_hex: '#000000', search_query: 'Siyah blazer' },
    { slot: 'shoes', source: 'generic', name: 'Siyah loafer', color_name: 'Siyah', color_hex: '#000000', search_query: 'Siyah loafer' },
  ],
  reason:
    'Kış renk tipinde net kontrast yüzünü aydınlatır. Saf beyaz bluz ile siyah blazer ofiste temiz durur; koyu mavi kot kombine rahatlık katar.',
}

// Parça adlarından tek cümle: "Saf beyaz ipek bluz, koyu mavi kot, siyah blazer ve siyah loafer."
// İlk ad büyük harfle kalır, diğerleri cümle içinde olduğu için küçük harfle başlar (Türkçe: İ → i).
const pieceNames = sampleSuggestion.pieces.map((piece, index) =>
  index === 0 ? piece.name : piece.name.charAt(0).toLocaleLowerCase('tr') + piece.name.slice(1),
)
const samplePiecesSentence = `${pieceNames.slice(0, -1).join(', ')} ve ${pieceNames[pieceNames.length - 1]}.`

const problems = [
  { icon: '🧥', title: 'Dolap dolu, giyecek bir şey yok', text: 'Elindeki parçaları birbiriyle nasıl birleştireceğini görmek zor.' },
  { icon: '🎨', title: 'Hangi renk yakışıyor?', text: 'Bazı renkler yüzünü aydınlatır, bazıları yorgun gösterir. Hangisi hangisi?' },
  { icon: '🌦️', title: 'Hava değişince plan bozuluyor', text: 'Sabah serin, öğlen sıcak. Kombin hem havaya hem ortama uymalı.' },
]

const steps = [
  { title: 'Renklerini keşfet', text: '8 kısa soruyla renk tipini bul: İlkbahar, Yaz, Sonbahar ya da Kış. Selfie gerekmez.' },
  { title: 'Gardırobunu ekle', text: 'Kıyafetlerinin fotoğrafını yükle; yapay zekâ kategori, renk ve mevsimi kendisi yazsın.' },
  { title: 'Kombinini al', text: 'Ortamı seç ya da ne için giyindiğini yaz; havaya ve renklerine göre kombin gelsin.' },
]

const features = [
  { icon: '🎨', title: 'Renk analizi', text: 'Sana yakışan renkler, kaçınman gerekenler ve yapay zekânın kısa açıklaması.' },
  { icon: '👗', title: 'Akıllı gardırop', text: 'Fotoğrafı yükle, etiketleri yapay zekâ yazsın; parça paletine uyuyor mu, hemen söylesin.' },
  { icon: '✨', title: 'Kombin ve ince ayar', text: '"Daha rahat olsun" de, sadece gereken parça değişsin.' },
  { icon: '🛍️', title: 'Alışveriş ilhamı', text: 'Gardırobunun dışına çık: paletine uygun yeni parça fikirleri.' },
  { icon: '🧠', title: 'Gardırop analizi', text: 'Gardırobun renklerine ne kadar uyuyor, neler eksik?' },
]

const privacyPoints = [
  'Selfie yok: renk analizi sadece sorularla.',
  'Kesin konum yok: hava durumu için sadece şehir.',
  'Fotoğraflarını sadece sen görürsün.',
  'Hesabını ve tüm verilerini tek tuşla silebilirsin.',
]

function LandingPage() {
  return (
    <div className={styles.page}>
      {/* 1) Büyük başlık + örnek kart */}
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.eyebrow}>Yapay zekâ destekli stil asistanı</p>
          <h1 className={styles.heroTitle}>Bugün ne giysem? Cevabı renklerinde.</h1>
          <p className={styles.heroLead}>
            MyStyleTone sana yakışan renkleri bulur, gardırobunu dijitale taşır ve havaya, ortama göre kombin önerir.
          </p>
          <div className={styles.actions}>
            <Link to="/kayit" className={styles.primaryButton}>
              Ücretsiz başla
            </Link>
            <Link to="/giris" className={styles.secondaryButton}>
              Giriş yap
            </Link>
          </div>
          <p className={styles.heroNote}>Selfie yok · Ücretsiz · 5 dakikada renk analizi</p>
        </div>

        {/* Kısa örnek kart, dergi tarzı: başlık + parça listesi (renk noktası) + neden */}
        <figure className={styles.heroCard} aria-label="Örnek kombin kartı">
          <div className={styles.sampleHeader}>
            <h2 className={styles.sampleTitle}>{sampleSuggestion.title}</h2>
            <p className={styles.sampleContext}>{formatOutfitContext(sampleSuggestion.context)}</p>
          </div>
          <div className={styles.sampleDots} aria-hidden="true">
            {sampleSuggestion.pieces.map((piece) => (
              <span key={piece.slot} className={styles.sampleDot} style={{ background: piece.color_hex }} />
            ))}
          </div>
          <p className={styles.samplePieces}>{samplePiecesSentence}</p>
          <figcaption className={styles.sampleReason}>
            {sampleSuggestion.harmony && <span>🎨 {harmonyLabels[sampleSuggestion.harmony]}</span>}
            <p>
              <strong>Neden?</strong> {sampleSuggestion.reason}
            </p>
          </figcaption>
        </figure>
      </section>

      {/* 2) Sorunlar */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Tanıdık geldi mi?</h2>
        <div className={styles.grid3}>
          {problems.map((problem) => (
            <article key={problem.title} className={styles.card}>
              <span className={styles.icon} aria-hidden="true">
                {problem.icon}
              </span>
              <h3>{problem.title}</h3>
              <p className={styles.muted}>{problem.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 3) Nasıl çalışır */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Nasıl çalışır?</h2>
        <ol className={styles.steps}>
          {steps.map((step, index) => (
            <li key={step.title} className={styles.step}>
              <span className={styles.stepNumber}>{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p className={styles.muted}>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 4) Özellikler */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Neler yapabilirsin?</h2>
        <div className={styles.featureGrid}>
          {features.map((feature) => (
            <article key={feature.title} className={styles.card}>
              <span className={styles.icon} aria-hidden="true">
                {feature.icon}
              </span>
              <h3>{feature.title}</h3>
              <p className={styles.muted}>{feature.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 5) Gizlilik */}
      <section className={`${styles.section} ${styles.privacy}`}>
        <h2 className={styles.sectionTitle}>Gizliliğin önce gelir</h2>
        <ul className={styles.privacyList}>
          {privacyPoints.map((point) => (
            <li key={point}>
              <span aria-hidden="true">✓</span> {point}
            </li>
          ))}
        </ul>
        <p>
          <Link to="/gizlilik">Aydınlatma metnini oku →</Link>
        </p>
      </section>

      {/* 6) Son çağrı */}
      <section className={`${styles.section} ${styles.finalCta}`}>
        <h2 className={styles.sectionTitle}>Renklerini keşfetmeye hazır mısın?</h2>
        <Link to="/kayit" className={styles.primaryButton}>
          Ücretsiz başla
        </Link>
      </section>

      <footer className={styles.footer}>
        <span>© 2026 MyStyleTone · Staj projesi (demo sürümü)</span>
        <Link to="/gizlilik">Aydınlatma metni</Link>
      </footer>
    </div>
  )
}

export default LandingPage
