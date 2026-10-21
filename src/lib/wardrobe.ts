// Gardırop veritabanı + fotoğraf deposu işlemleri tek yerde
import { supabase } from './supabaseClient'
import type { ItemTags } from '../types'

const BUCKET = 'wardrobe'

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
    color_name: tags.color_name.trim(),
    color_hex: tags.color_hex,
    pattern: tags.pattern,
    seasons: tags.seasons,
    description: tags.description.trim(),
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
