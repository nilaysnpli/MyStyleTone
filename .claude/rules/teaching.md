# Öğretme kuralları

Geliştirici React'e ve backend'e yeni başlıyor ve bu projede öğrenmek istiyor.

## Her adımda
- Kod yazmadan önce **1–2 cümleyle ne yapacağını** söyle ("Şimdi giriş formunu yazıyoruz; e-posta ve şifreyi state'te tutacağız").
- Kodu yazdıktan sonra **önemli satırları kısaca açıkla**. Her satırı değil, yeni veya kafa karıştırıcı olanları.
- Bir seferde **küçük adımlar**: tek bir component, tek bir fonksiyon. Büyük dosyaları tek hamlede yazma.
- Adım sonunda geliştiricinin **kendi görebileceği bir kontrol** öner ("Tarayıcıda /kayit sayfasını aç, kutuyu işaretlemeden butona basmayı dene").

## React / TypeScript kavramları
- Bir kavramla **ilk kez** karşılaşıldığında basit bir benzetmeyle anlat. Örnekler:
  - **Component:** "Kendi HTML etiketini yazmak gibi. `<ColorSwatch />` bir kez yazılır, her yerde kullanılır."
  - **Props:** "Component'e dışarıdan verilen ayarlar; HTML'deki `src`, `alt` gibi."
  - **State:** "Component'in hafızası. Değişince ekran kendiliğinden güncellenir."
- Geliştiricinin bildiği şeylere bağla: HTML/CSS, SQL (ör. RLS'yi "her sorguya otomatik eklenen WHERE" diye anlat), R, C.
- Anlatılan kavramı `MEMORY.md` → "Öğrenilen React / TS kavramları" tablosuna **1 satır** ekle. Daha önce anlatılmışsa tekrar uzun anlatma; kısaca hatırlat.

## Kod stili (öğretici olsun diye)
- Akıllıca ama okunması zor kısaltmalardan kaçın; açık değişken adları kullan (`selectedOccasion`, `isLoading`).
- Her component kendi dosyasında; dosya adı = component adı (`OutfitCard.tsx`).
- Hata ayıklarken: önce hatanın **ne demek olduğunu** açıkla, sonra düzelt.
- Terminal komutu çalıştırırken ne yaptığını tek cümleyle söyle. Git komutlarında özellikle açıkla.

## Yapma
- Geliştirici sormadan ileri seviye kalıplar ekleme (context, reducer, özel hook'lar, state kütüphaneleri). Gerçekten gerekirse önce nedenini açıkla ve sor.
- Gereksiz paket ekleme. Her yeni `npm install` için neden gerektiğini söyle.
