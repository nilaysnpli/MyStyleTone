# KVKK / Gizlilik kuralları

> Avukat görüşü değildir. MVP sadece demo kullanıcıları içindir. Herkese açık yayından önce hukuki inceleme şarttır.

## Uygulanan 10 önlem — her özellikte kontrol et
1. **Aydınlatma metni** (`/gizlilik`): hangi veri, hangi amaçla, nerede saklanır, ne kadar süre, kullanıcı hakları (KVKK md. 11), iletişim.
2. **Yurt dışı aktarım açık rızası:** Supabase (Almanya), Gemini (ABD), Google Gmail (ABD, doğrulama e-postası SMTP — e-posta adresi + doğrulama linki; karar #59), Netlify (ABD, site barındırma — IP) ve Open-Meteo (İsviçre, şehir arama — IP + şehir metni; hava — şehir merkez koordinatı, sunucumuz üzerinden) Türkiye dışında sayılır. Kayıtta aydınlatma onayından **ayrı**, başlangıçta **işaretsiz** kutu. Zaman damgası `profiles.transfer_consent_at` alanına yazılır.
3. **Veri minimizasyonu:** selfie yok, kesin konum yok (sadece şehir), cinsiyette "belirtmek istemiyorum" var, kombin geçmişi yok. Yeni bir alan eklemeden önce sor: *gerçekten gerekli mi?*
4. **EXIF temizleme:** Yüklenen her fotoğraf önce tarayıcıda `imageResize.ts` ile yeniden kodlanır. Ham dosya **asla** doğrudan Storage'a veya AI'a gönderilmez.
5. **Yüz uyarısı:** Her fotoğraf yükleme noktasında "Sadece kıyafeti çek, yüzün görünmesin."
6. **Tek seferlik fotoğraf saklanmaz:** Kombin için yüklenen fotoğraf sadece `suggest-outfit` isteğinde gönderilir. Storage'a, tabloya veya loglara yazılmaz. Sadece "Gardıroba ekle" ile kaydedilir.
7. **Sadece sahibi erişir:** Her tabloda RLS açık. `wardrobe` bucket'ı gizli ve klasör = `auth.uid()`. Görüntüleme kısa ömürlü signed URL ile yapılır.
8. **Silme hakkı:** Parça silinince fotoğrafı da Storage'dan silinir. "Hesabımı sil" tüm dosyaları + kullanıcıyı siler (CASCADE).
9. **Gizli anahtarlar:** `GEMINI_API_KEY` ve `service_role` sadece Edge Function secrets'ta bulunur. `.env*` git'e girmez.
10. **18+:** Kayıtta zorunlu onay kutusu, `profiles.adult_confirmed_at`.

## AI'a ne gönderilir?
| Gönderilir | Asla gönderilmez |
|---|---|
| Kıyafet fotoğrafı (küçültülmüş, EXIF'siz) | E-posta, kullanıcı id'si, isim |
| Gardırop parçalarının metin etiketleri (kombin önerisinde ve "Gardırobumu analiz et"te) | Gardırop fotoğrafları (kombin isteğinde ve gardırop analizinde) |
| Mevsim, cinsiyet seçimi, ortam, kombin isteği ve ince ayar cümlesi (her biri en fazla 200 karakter; ince ayarda önceki kartın parça adları; kaydedilmez, loglanmaz; ekranda "kişisel bilgi yazma" uyarısı) | Şehir koordinatı (sadece hava durumu metni gider: "İzmir, 18°C, yağmurlu") |

**Dış linkler:** Kombin kartında gardırobunda olmayan parçalarda ve gardırop analizindeki eksik parçalarda "🔎 İnternette ara" Google arama sayfasını yeni sekmede açar (`rel="noopener noreferrer"`). Biz veri göndermeyiz; kullanıcı basarsa kendisi gider — aydınlatma metni §5'te yazıyor.

## Loglama
- Edge Function'larda fotoğraf, base64 veri, e-posta veya AI yanıtının tamamı loglanmaz.
- Sadece hata kodu ve kısa mesaj loglanabilir.

## Yeni özellik kontrol listesi
- [ ] Yeni kişisel veri topluyor mu? Topluyorsa aydınlatma metnine eklendi mi?
- [ ] Yeni tablo varsa RLS açık ve politikası yazılı mı?
- [ ] Fotoğraf içeriyorsa resize/EXIF ve yüz uyarısı var mı?
- [ ] Hesap silindiğinde bu veri de siliniyor mu?
- [ ] AI'a giden veri yukarıdaki tabloya uyuyor mu?
