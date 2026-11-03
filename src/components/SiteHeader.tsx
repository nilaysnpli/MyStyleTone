import { Link } from 'react-router'
import Logo from './Logo'
import styles from './SiteHeader.module.css'

type SiteHeaderProps = {
  hideOnDesktop: boolean // giriş yapılmışsa geniş ekranda NavBar zaten logoyu gösteriyor
}

// Sayfanın en üstündeki logo + site adı
function SiteHeader({ hideOnDesktop }: SiteHeaderProps) {
  const className = hideOnDesktop ? `${styles.header} ${styles.mobileOnly}` : styles.header

  return (
    <header className={className}>
      <Link to="/" className={styles.brand}>
        <Logo size={26} />
        MyStyleTone
      </Link>
    </header>
  )
}

export default SiteHeader
