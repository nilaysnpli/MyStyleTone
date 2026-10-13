import { Routes, Route, Navigate } from 'react-router'
import NavBar from './components/NavBar'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import PrivacyPage from './pages/PrivacyPage'
import OnboardingPage from './pages/OnboardingPage'
import ColorAnalysisPage from './pages/ColorAnalysisPage'
import OutfitPage from './pages/OutfitPage'
import WardrobePage from './pages/WardrobePage'
import ProfilePage from './pages/ProfilePage'
import NotFoundPage from './pages/NotFoundPage'

function App() {
  return (
    <>
      <NavBar />

      {/* Adres → sayfa tablosu */}
      <main>
        <Routes>
          {/* Ana adres şimdilik kombin sayfasına gider; giriş kontrolü 2. haftada */}
          <Route path="/" element={<Navigate to="/kombin" replace />} />
          <Route path="/giris" element={<LoginPage />} />
          <Route path="/kayit" element={<SignupPage />} />
          <Route path="/gizlilik" element={<PrivacyPage />} />
          <Route path="/baslangic" element={<OnboardingPage />} />
          <Route path="/renk-analizi" element={<ColorAnalysisPage />} />
          <Route path="/kombin" element={<OutfitPage />} />
          <Route path="/gardirop" element={<WardrobePage />} />
          <Route path="/profil" element={<ProfilePage />} />
          {/* Yukarıdakilerin hiçbiri değilse: 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}

export default App
