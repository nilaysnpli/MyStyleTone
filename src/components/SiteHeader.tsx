import { Link } from 'react-router'
import Logo from './Logo'
import styles from './SiteHeader.module.css'

type SiteHeaderProps = {
  hideOnDesktop: boolean // giriş yapılmışsa geniş ekranda NavBar zaten logoyu gösteriyor
  showAuthLinks: boolean // giriş yapılmamışsa sağda "Giriş yap" + "Kayıt ol"
}

// Sayfanın en üstündeki logo + site adı
function SiteHeader({ hideOnDesktop, showAuthLinks }: SiteHeaderProps) {
  let className = styles.header
  if (hideOnDesktop) className += ` ${styles.mobileOnly}`
  if (showAuthLinks) className += ` ${styles.wide}`

  return (
    <header className={className}>
      <Link to="/" className={styles.brand}>
        <Logo size={26} />
        MyStyleTone
      </Link>

      {showAuthLinks && (
        <nav className={styles.authLinks}>
          <Link to="/giris" className={styles.loginLink}>
            Giriş yap
          </Link>
          <Link to="/kayit" className={styles.signupLink}>
            Kayıt ol
          </Link>
        </nav>
      )}
    </header>
  )
}

export default SiteHeader
