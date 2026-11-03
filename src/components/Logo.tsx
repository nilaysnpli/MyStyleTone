// Logo: askı + altında renk paleti gibi 3 yuvarlak.
// Aynı çizim public/favicon.svg'de de var (sekme simgesi) — biri değişirse diğeri de değişmeli.

type LogoProps = {
  size: number // yükseklik (px); genişlik orana göre hesaplanır
}

function Logo({ size }: LogoProps) {
  return (
    <svg
      width={(size * 48) / 44}
      height={size}
      viewBox="0 0 48 44"
      fill="none"
      aria-hidden="true" // yanında "MyStyleTone" yazısı var; ekran okuyucu ikisini de okumasın
    >
      {/* Askı: kanca + omuzlar. currentColor = çevresindeki yazı rengi */}
      <path
        d="M24 15 V12.5 A3.5 3.5 0 1 0 20.5 9 M24 15 L5 27 H43 Z"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Palet: lacivert, kamel, gri — gardıropta en sık renkler */}
      <circle cx="14" cy="37" r="4.5" fill="#34466b" />
      <circle cx="24" cy="37" r="4.5" fill="#c19a6b" />
      <circle cx="34" cy="37" r="4.5" fill="#9a9590" />
    </svg>
  )
}

export default Logo
