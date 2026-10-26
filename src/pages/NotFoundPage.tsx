import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <section>
      <h1>Sayfa bulunamadı</h1>
      <p>Aradığın sayfa yok ya da taşınmış olabilir.</p>
      {/* "/" → HomeRedirect kişiyi doğru yere gönderir (giriş, başlangıç, renk analizi veya kombin) */}
      <Link to="/">Ana sayfaya dön</Link>
    </section>
  )
}

export default NotFoundPage
