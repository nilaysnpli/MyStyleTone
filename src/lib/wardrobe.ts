// Gardırop veritabanı + fotoğraf deposu işlemleri tek yerde
import { supabase } from './supabaseClient'
import { capitalizeFirst } from '../logic/text'
import type { ItemTags, WardrobeItem } from '../types'

const BUCKET = 'wardrobe'
const SIGNED_URL_SECONDS = 60 * 60 // fotoğraf linkleri 1 saat geçerli

// Parçayı kaydet: fotoğraf Storage'a, etiketler wardrobe_items tablosuna.
// Dikkat: image, resizeImage'dan geçmiş (küçültülmüş, EXIF'siz) fotoğraf olmalı.
export async function saveWardrobeItem(image: Blob, tags: ItemTags): Promise<void> {
  const { data: sessionData } = await supabase.auth.getSession()
  const userId = sessionData.session?.user.id
  if (!userId) {
    throw new Error('Lütfen tekrar giriş yap.')
  }

  // 1) Id'yi biz üretiyoruz, çünkü fotoğrafın yolu bu id'yi içeriyor
  const itemId = crypto.randomUUID()
  const imagePath = `${userId}/${itemId}.jpg` // ilk klasör = kullanıcı id'si (Storage politikası)

  // 2) Fotoğrafı yükle
  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(imagePath, image, { contentType: 'image/jpeg' })
  if (uploadError) {
    console.error('Fotoğraf yüklenemedi:', uploadError.message)
    throw new Error('Fotoğraf yüklenemedi. Tekrar dener misin?')
  }

  // 3) Satırı ekle (user_id'yi veritabanı auth.uid() ile kendisi yazar)
  const { error: insertError } = await supabase.from('wardrobe_items').insert({
    id: itemId,
    image_path: imagePath,
    category: tags.category,
    color_name: capitalizeFirst(tags.color_name), // "mavi" → "Mavi"
    color_hex: tags.color_hex,
    pattern: tags.pattern,
    seasons: tags.seasons,
    description: capitalizeFirst(tags.description),
  })

  if (insertError) {
    // 4) Satır eklenemediyse yüklenen fotoğrafı geri sil: sahipsiz dosya kalmasın
    await supabase.storage.from(BUCKET).remove([imagePath])

    // Veritabanındaki limit trigger'ı "WARDROBE_LIMIT" hatası fırlatır
    if (insertError.message.includes('WARDROBE_LIMIT')) {
      throw new Error('Gardırobun dolu (50/50). Yeni parça için birini sil.')
    }
    console.error('Parça kaydedilemedi:', insertError.code, insertError.message)
    throw new Error('Parça kaydedilemedi. Tekrar dener misin?')
  }
}

// Kullanıcının tüm parçaları, en yeni en üstte. RLS sayesinde sadece kendi satırları gelir.
export async function listWardrobeItems(): Promise<WardrobeItem[]> {
  const { data: rows, error } = await supabase
    .from('wardrobe_items')
    .select('id, image_path, category, color_name, color_hex, pattern, seasons, description, created_at')
    .order('created_at', { ascending: false }) // SQL: ORDER BY created_at DESC

  if (error) {
    console.error('Gardırop okunamadı:', error.code, error.message)
    throw new Error('Gardırobun yüklenemedi. Sayfayı yenileyip tekrar dene.')
  }
  if (rows.length === 0) {
    return []
  }

  // Gizli depodaki fotoğraflar için tek istekte, 1 saat geçerli linkler
  const { data: signedUrls, error: urlError } = await supabase.storage
    .from(BUCKET)
    .createSignedUrls(
      rows.map((row) => row.image_path),
      SIGNED_URL_SECONDS,
    )
  if (urlError) {
    // Fotoğraflar gelmese de liste gösterilsin (kartta yer tutucu çıkar)
    console.error('Fotoğraf linkleri alınamadı:', urlError.message)
  }

  return rows.map((row) => ({
    ...row,
    // Bu satırın yoluna ait linki bul
    imageUrl: signedUrls?.find((signed) => signed.path === row.image_path)?.signedUrl ?? null,
  }))
}

// Parçayı sil (KVKK #8: fotoğrafı da). Sıra önemli: önce fotoğraf, sonra satır.
// Satır silinemezse kart fotoğrafsız kalır ve kullanıcı tekrar silebilir;
// tersi olsaydı listede görünmeyen, silinemeyen bir fotoğraf depoda kalırdı.
export async function deleteWardrobeItem(item: WardrobeItem): Promise<void> {
  const { error: removeError } = await supabase.storage.from(BUCKET).remove([item.image_path])
  if (removeError) {
    console.error('Fotoğraf silinemedi:', removeError.message)
    throw new Error('Parça silinemedi. Tekrar dener misin?')
  }

  // SQL: DELETE FROM wardrobe_items WHERE id = ... (RLS: sadece kendi satırın)
  const { error: deleteError } = await supabase.from('wardrobe_items').delete().eq('id', item.id)
  if (deleteError) {
    console.error('Parça silinemedi:', deleteError.code, deleteError.message)
    throw new Error('Parça silinemedi. Tekrar dener misin?')
  }
}
