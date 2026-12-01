# Kapsam ve maliyet kuralları

## Kapsam
- Sadece `INTENT.md` → "MVP kapsamı — VAR" listesindekiler ve `ROADMAP.md`'deki görevler yapılır.
- Şunlar **yapılmaz**: topluluk/paylaşım, kart indirme/paylaşma, kombin uyum puanı, valiz planlayıcı, gerçek ürün/mağaza linkleri, fiyat, marka önerisi, ayrı alışveriş/ilham modu (karar #60 ile kaldırıldı; kombinde gardırobunda olmayan parça ve gardırop analizindeki eksik parça için Google arama linki serbest), renk körlüğü modu, veri kazıma (scraping), kombin geçmişi/favoriler, selfie analizi, tarayıcı konumu.
- Yeni bir fikir "küçük" görünse bile kendiliğinden ekleme. Kullanıcıya **tek cümleyle** öner, onay gelirse önce `MEMORY.md` karar kaydına yaz.
- Takvim sıkışırsa: önce "zaman kalırsa" listesi, sonra cila işleri kesilir. Çekirdek akış (renk analizi → kombin kartı → gardırop) kesilmez.

## Maliyet
- Ücretli servis, ücretli plan veya kredi kartı isteyen bir şey **önerilmez**.
- Yeni bir npm paketi ya da harici API önermeden önce: ücretsiz mi, kayıt/anahtar istiyor mu, ticari olmayan kullanım şartı var mı? Bunları söyle.
- Gemini çağrı bütçesine uy (`TRD.md` §9): renk analizi 1, parça ekleme 1, "Öner" 1, kombin ince ayarı 1 (karar #40), gardırop analizi 1 (karar #54, sadece butonla). Bunun dışında AI çağrısı ekleme.
