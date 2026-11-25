import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import type { Session } from '@supabase/supabase-js'

type RequireAuthProps = {
  session: Session | null
  children: ReactNode // etiketlerin arasına yazılan sayfa
}

// Giriş yapılmışsa içindeki sayfayı gösterir, yapılmamışsa ana adrese (tanıtım sayfası) gönderir
function RequireAuth({ session, children }: RequireAuthProps) {
  if (!session) {
    return <Navigate to="/" replace />
  }
  return children
}

export default RequireAuth
