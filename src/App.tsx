import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabaseClient'
import NavBar from './components/NavBar'
import SiteHeader from './components/SiteHeader'
import RequireAuth from './components/RequireAuth'
import HomeRedirect from './components/HomeRedirect'
import LandingPage from './pages/LandingPage'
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
  // Oturum: giriş yapılmışsa dolu, yapılmamışsa null
  const [session, setSession] = useState<Session | null>(null)
  // İlk kontrol bitene kadar hiçbir sayfa gösterilmez (yanlış yönlendirmeyi önler)
  const [isCheckingSession, setIsCheckingSession] = useState(true)

  // Uygulama açılınca bir kez çalışır: Supabase'e "oturum değişirse haber ver" der
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      setIsCheckingSession(false)
    })

    // Uygulama kapanırken dinlemeyi bırak
    return () => data.subscription.unsubscribe()
  }, [])

  if (isCheckingSession) {
    return <p>Yükleniyor…</p>
  }

  return (
    <>
      {/* Logo + site adı: herkese; giriş yapılmışsa sadece telefonda */}
      <SiteHeader hideOnDesktop={session !== null} showAuthLinks={session === null} />

      {/* Menü sadece giriş yapmış kullanıcıya görünür */}
      {session && <NavBar />}

      {/* Adres → sayfa tablosu */}
      <main>
        <Routes>
          {/* Ana adres: giriş yapmışsa profiline göre doğru sayfaya, yapmamışsa tanıtım sayfası */}
          <Route path="/" element={session ? <HomeRedirect /> : <LandingPage />} />

          {/* Herkese açık sayfalar (giriş yapmışsa ana adrese gider, oradan yönlendirilir) */}
          <Route path="/giris" element={session ? <Navigate to="/" replace /> : <LoginPage />} />
          <Route path="/kayit" element={session ? <Navigate to="/" replace /> : <SignupPage />} />
          <Route path="/gizlilik" element={<PrivacyPage />} />

          {/* Sadece giriş yapmış kullanıcının sayfaları */}
          <Route path="/baslangic" element={<RequireAuth session={session}><OnboardingPage /></RequireAuth>} />
          <Route path="/renk-analizi" element={<RequireAuth session={session}><ColorAnalysisPage /></RequireAuth>} />
          <Route path="/kombin" element={<RequireAuth session={session}><OutfitPage /></RequireAuth>} />
          <Route path="/gardirop" element={<RequireAuth session={session}><WardrobePage /></RequireAuth>} />
          <Route path="/profil" element={<RequireAuth session={session}><ProfilePage /></RequireAuth>} />

          {/* Yukarıdakilerin hiçbiri değilse: 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  )
}

export default App
