import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import type { Session } from '@supabase/supabase-js'

type RequireAuthProps = {
  session: Session | null
  children: ReactNode // etiketlerin arasına yazılan sayfa
}

// Giriş yapılmışsa içindeki sayfayı gösterir, yapılmamışsa /giris'e gönderir
function RequireAuth({ session, children }: RequireAuthProps) {
  if (!session) {
    return <Navigate to="/giris" replace />
  }
  return children
}

export default RequireAuth
