import { Link, NavLink } from 'react-router'
import Logo from './Logo'
import styles from './NavBar.module.css'

// NavLink bu fonksiyonu çağırır: açık sayfanın bağlantısıysa isActive = true olur
function linkClass({ isActive }: { isActive: boolean }) {
  return isActive ? `${styles.link} ${styles.active}` : styles.link
}

// Telefonda altta, geniş ekranda üstte duran ana menü
function NavBar() {
  return (
    <nav className={styles.nav}>
      <Link to="/kombin" className={styles.brand}>
        <Logo size={28} />
        MyStyleTone
      </Link>

      <div className={styles.links}>
        <NavLink to="/kombin" className={linkClass}>
          <span className={styles.icon} aria-hidden="true">✨</span>
          Kombin
        </NavLink>
        <NavLink to="/gardirop" className={linkClass}>
          <span className={styles.icon} aria-hidden="true">👕</span>
          Gardırop
        </NavLink>
        <NavLink to="/profil" className={linkClass}>
          <span className={styles.icon} aria-hidden="true">👤</span>
          Profil
        </NavLink>
      </div>
    </nav>
  )
}

export default NavBar
