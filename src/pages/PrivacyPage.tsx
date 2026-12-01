import styles from './PrivacyPage.module.css'

// Değişirse sadece burayı güncelle
const DATA_CONTROLLER_NAME = 'Nilay'
const CONTACT_EMAIL = 'mystyletone.destek@gmail.com'
const LAST_UPDATED = '1 Aralık 2026'

// KVKK md. 10 aydınlatma metni (taslak — avukat görüşü değildir)
function PrivacyPage() {
  return (
    <article className={styles.page}>
      <h1>Aydınlatma metni</h1>
      <p className={styles.meta}>Son güncelleme: {LAST_UPDATED}</p>

      <p className={styles.notice}>
        MyStyleTone şu an bir staj projesi ve <strong>demo sürümüdür</strong>. Bu metin herkese açık
        yayından önce hukuki olarak incelenecektir.
      </p>

      <h2>1. Veri sorumlusu</h2>
      <p>
        6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında veri sorumlusu, MyStyleTone'u
        geliştiren <strong>{DATA_CONTROLLER_NAME}</strong>'dır. İletişim:{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </p>

      <h2>2. Hangi verilerini işliyoruz?</h2>
      <ul>
        <li>
          <strong>Hesap bilgileri:</strong> e-posta adresin ve şifren (şifren şifrelenmiş olarak
          saklanır, kimse okuyamaz).
        </li>
        <li>
          <strong>Onaylar:</strong> 18 yaşından büyük olduğunu onayladığın, bu metni okuduğun ve yurt
          dışı aktarıma rıza verdiğin tarih ve saat.
        </li>
        <li>
          <strong>Profil:</strong> cinsiyet seçimin (Kadın / Erkek / Belirtmek istemiyorum) ve
          seçtiğin şehir (adı ve şehir merkezinin koordinatı).
        </li>
        <li>
          <strong>Renk analizi:</strong> sorulara verdiğin cevaplar (damar, saç, göz ve ten rengi gibi),
          sonuçta çıkan mevsim ve yapay zekânın yazdığı kısa açıklama.
        </li>
        <li>
          <strong>Gardırop:</strong> eklediğin kıyafet fotoğrafları (küçültülmüş ve konum gibi gizli
          bilgileri temizlenmiş) ve yapay zekânın bu kıyafetler için oluşturduğu etiketler (renk,
          kategori gibi).
        </li>
        <li>
          <strong>Kombin için yüklenen fotoğraf:</strong> sadece o anki öneri için yapay zekâya
          gönderilir; <strong>hiçbir yere kaydedilmez</strong>.
        </li>
        <li>
          <strong>Kombin isteğin:</strong> "Ne için giyiniyorsun?" ve "İnce ayar yap" kutularına yazdığın
          cümleler, sadece o anki öneri için yapay zekâya gönderilir; <strong>hiçbir yere kaydedilmez</strong>. Bu kutuya
          isim, adres veya sağlık bilgisi gibi kişisel bilgiler yazmamanı rica ederiz.
        </li>
        <li>
          <strong>Teknik veriler:</strong> siteyi kullanırken internet bağlantının IP adresi, hizmet
          sağlayıcıların sunucu kayıtlarında görülebilir.
        </li>
      </ul>
      <p>
        <strong>Toplamadıklarımız:</strong> yüz fotoğrafı (selfie), kesin konum (GPS), adın ve
        soyadın, telefon numaran, kombin geçmişin.
      </p>

      <h2>3. Neden işliyoruz?</h2>
      <ul>
        <li>Hesabını oluşturmak ve giriş yapmanı sağlamak,</li>
        <li>sana yakışan renkleri bulmak (renk analizi),</li>
        <li>dijital gardırobunu tutmak,</li>
        <li>hava durumuna, ortama ve renklerine uygun kombin önermek,</li>
        <li>istediğinde gardırobunu renk paletine göre değerlendirmek (gardırop analizi; sonuç kaydedilmez).</li>
      </ul>
      <p>Verilerin reklam, pazarlama veya satış için kullanılmaz.</p>

      <h2>4. Hukuki sebep</h2>
      <p>
        Hesap ve uygulama özellikleri için verilerin, kullandığın hizmetin sunulması için gerekli
        olduğundan işlenir (KVKK md. 5/2-c). Yurt dışındaki sunuculara aktarım ise kayıt sırasında
        verdiğin <strong>açık rızaya</strong> dayanır (KVKK md. 9).
      </p>

      <h2>5. Verilerin kime ve nereye aktarılır?</h2>
      <p>Uygulama aşağıdaki hizmet sağlayıcıları kullanır. Hepsi Türkiye dışındadır:</p>
      <ul>
        <li>
          <strong>Supabase — Almanya (Frankfurt):</strong> hesabın, profilin, renk analizi sonucun ve
          gardırop fotoğrafların burada saklanır.
        </li>
        <li>
          <strong>Google Gemini — ABD:</strong> yapay zekâ hizmeti. Kıyafet fotoğrafları, gardırobundaki
          parçaların etiketleri (renk, kategori gibi; kombin önerisinde ve gardırop analizinde fotoğrafları
          gönderilmez), renk
          analizi sonucun (renk tipin, ör. İlkbahar), cinsiyet seçimin, seçtiğin ortam ve hava durumu
          metni (ör. "İzmir, 18°C, yağmurlu") gönderilir. E-postan, kullanıcı numaran ve adın{' '}
          <strong>gönderilmez</strong>. Ücretsiz katman kullanıldığı için Google, gönderilen içeriği
          kendi hizmetlerini geliştirmek için kullanabilir; bu yüzden fotoğraflarda yüzünün
          görünmemesini istiyoruz.
        </li>
        <li>
          <strong>Google Gmail — ABD:</strong> e-posta gönderimi. Kayıt olduğunda hesabını doğrulaman
          için gönderilen e-posta, projenin Gmail adresi (mystyletone.destek@gmail.com) üzerinden
          gider; bu sırada e-posta adresin ve e-postanın içeriği (doğrulama linki) Google'ın
          sunucularından geçer.
        </li>
        <li>
          <strong>Netlify — ABD:</strong> sitenin barındırıldığı yer. Siteyi açtığında IP adresini
          görür.
        </li>
        <li>
          <strong>Open-Meteo — İsviçre:</strong> şehir arama ve hava durumu. Şehir ararken yazdığın
          metni ve IP adresini görür. Kombin önerisinde hava durumu için seçtiğin şehrin merkez
          koordinatı, bizim sunucumuz üzerinden gönderilir (bu istekte senin IP adresin görünmez).
        </li>
      </ul>
      <p>
        Kombin kartında gardırobunda olmayan parçaların ve gardırop analizindeki eksik parça
        önerilerinin altındaki <strong>🔎 İnternette ara</strong> linki, Google'da yeni bir
        sekmede arama açar. Biz Google'a hiçbir veri göndermeyiz; linke basarsan Google'a kendin
        gidersin ve arama metni (ör. "Kamel trençkot") ile IP adresin Google'a ulaşır. Orada
        Google'ın kendi gizlilik politikası geçerlidir.
      </p>

      <h2>6. Ne kadar saklıyoruz?</h2>
      <p>
        Verilerin, <strong>hesabını silene kadar</strong> saklanır. Gardıroptan bir parçayı silersen
        fotoğrafı da hemen silinir. Profil sayfasındaki "Hesabımı sil" ile hesabın, profilin ve tüm
        fotoğrafların kalıcı olarak silinir.
      </p>

      <h2>7. Hakların (KVKK md. 11)</h2>
      <p>Bana başvurarak şunları isteyebilirsin:</p>
      <ul>
        <li>kişisel verilerinin işlenip işlenmediğini öğrenmek,</li>
        <li>işlendiyse buna ilişkin bilgi istemek,</li>
        <li>işlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenmek,</li>
        <li>yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilmek,</li>
        <li>eksik veya yanlış işlenmişse düzeltilmesini istemek,</li>
        <li>silinmesini veya yok edilmesini istemek,</li>
        <li>düzeltme veya silme işlemlerinin, verilerin aktarıldığı üçüncü kişilere bildirilmesini istemek,</li>
        <li>
          yalnızca otomatik sistemlerle analiz edilmesi sonucu aleyhine bir sonuç çıkmasına itiraz
          etmek,
        </li>
        <li>kanuna aykırı işlenmesi sebebiyle zarara uğrarsan zararın giderilmesini talep etmek.</li>
      </ul>
      <p>
        Başvurunu <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> adresine, hesabında kayıtlı
        e-posta adresinden yazabilirsin. Başvurun en geç 30 gün içinde cevaplanır.
      </p>

      <h2>8. Yaş sınırı</h2>
      <p>MyStyleTone sadece 18 yaşından büyükler içindir.</p>
    </article>
  )
}

export default PrivacyPage
