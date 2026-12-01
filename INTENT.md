# INTENT — MyStyleTone

> Bu dosya projenin **neden** var olduğunu ve **neyi yapıp neyi yapmayacağını** anlatır.
> Kapsam tartışması çıktığında ilk bakılacak yer burası.

## Tek cümlede
MyStyleTone, kullanıcının kişisel renk paletini çıkaran ve elindeki kıyafetlerle,
gideceği ortama ve hava durumuna göre kombin öneren, yapay zeka destekli bir stil asistanı web sitesidir.

## Neden?
- İnsanlar "bu gömleğin altına ne giyilir?" sorusuna hızlı ve kişisel bir cevap istiyor.
- Hangi renklerin yakıştığını bilmek, alışverişte ve kombinde daha iyi seçim yapmayı sağlar.
- Bu bir **staj MVP'si**: amaç, çalışan ve sunulabilir bir ürün yapmak ve
  bunu yaparken React + TypeScript + Supabase + AI entegrasyonunu öğrenmek.

## Kimin için?
- 18 yaş üstü, Türkçe konuşan, telefonundan kıyafet fotoğrafı çekebilen kullanıcılar.
- MVP aşamasında **sadece demo kullanıcıları**: geliştirici, staj ekibi, birkaç test kullanıcısı.
  Herkese açık yayın bu aşamanın hedefi değil.

## Kullanıcı akışı (özet)
1. Kayıt / giriş (e-posta + şifre, 18+ onayı, KVKK onayları)
2. Cinsiyet seçimi (Kadın / Erkek / Belirtmek istemiyorum) + şehir seçimi
3. Renk analizi: sohbet görünümünde sabit sorular → 4 mevsimden biri + palet + AI'ın yazdığı kişisel açıklama
4. "Kombinlemek istediğin bir şey var mı?" → **Kombin oluştur** ekranı:
   başlangıç parçası (fotoğraf veya gardıroptan) + ortam + hava durumu → kombin kartı
5. Dijital gardırop: en fazla 50 parça; yüklenen her parçayı AI otomatik etiketler

## MVP kapsamı — VAR
- E-posta + şifre ile hesap
- Cinsiyet ve şehir bilgisi (profilden değiştirilebilir)
- Soru tabanlı renk analizi (selfie **yok**)
- Tek ekranda kombin önerisi: fotoğraf / gardırop parçası + ortam + hava
- Önerilerde önce kullanıcının gardırobu kullanılır, gardıropta yoksa genel parça önerilir
- ~~İkinci kombin modu **"Alışveriş ilhamı"**: gardıroba bakmadan genel parçalar + her parça için Google arama linki (karar #38)~~ → 2026-12-01 kaldırıldı (karar #60)
- Görsel kombin kartı (ekranda gösterilir, **kaydedilmez**)
- Dijital gardırop: ekle, listele, sil (en fazla 50 parça)
- Gardırop analizi (karar #54): paletine yakın parça azsa AI'sız uyarı + istenince AI analizi (uyum sayısı, güçlü yanlar, gözden geçirilecekler, eksik parçalar + Google arama linki); sonuç kaydedilmez, puan yok
- Temel KVKK önlemleri (ayrıntılar: `.claude/rules/kvkk-privacy.md`)

## MVP kapsamı — YOK (bilinçli olarak dışarıda)
- Topluluk / paylaşım
- Kombin kartını indirme veya paylaşma
- Kombin uyum puanı
- Valiz planlayıcı
- ~~Alışveriş önerileri / ürün linkleri~~ → 2026-11-03 (karar #38): "Alışveriş ilhamı" modu **var** (parça tarifi + Google arama linki). Hâlâ **yok**: gerçek ürün/mağaza linkleri, fiyat, marka önerisi. → 2026-12-01 (karar #60): "Alışveriş ilhamı" modu **kaldırıldı**; sadece gardırop analizindeki eksik parça önerilerinde Google arama linki kalır
- Renk körlüğü modu
- Veri kazıma (scraping)
- Kombin geçmişi / favoriler
- Selfie veya yüz fotoğrafı analizi
- Tarayıcıdan kesin konum alma
- Ücretli herhangi bir servis

## Zaman kalırsa
- Google ile giriş

## Sabit kısıtlar
- **Sıfır maliyet:** tüm servisler ücretsiz katmanda kalmalı.
- **Süre:** 12 Ekim 2026'da başladı; teslim **16–18 Kasım 2026** (kesin gün sonra belli olacak).
- **Geliştirici React'e yeni başlıyor:** yapı sade ve öğretici olmalı.

## Başarı ölçütü (demo günü)
- Yeni bir kullanıcı kayıt olup 5 dakika içinde renk analizini bitirebiliyor.
- Bir kıyafet fotoğrafı yükleyip ortam ve hava durumuna uygun bir kombin kartı alabiliyor.
- Gardırobuna parça ekleyip öneride kendi parçalarını görebiliyor.
- Hesabını sildiğinde tüm verileri ve fotoğrafları gerçekten siliniyor.
