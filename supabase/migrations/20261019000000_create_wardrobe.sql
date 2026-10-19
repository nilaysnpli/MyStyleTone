-- MyStyleTone — gardırop: wardrobe_items tablosu + 50 parça limiti + wardrobe fotoğraf deposu
-- Supabase paneli → SQL Editor'de bir kez çalıştırılır.

-- 1) Tablo ------------------------------------------------------------------
create table public.wardrobe_items (
  id uuid primary key default gen_random_uuid(),
  -- Varsayılan değer = giriş yapmış kullanıcı; hesap silinince parçalar da silinir
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,

  -- Storage yolu: {user_id}/{id}.jpg — ilk klasör mutlaka sahibinin id'si olmalı
  image_path text not null check (split_part(image_path, '/', 1) = user_id::text),

  -- AI etiketleri (kullanıcı kaydetmeden önce düzeltebilir)
  category text not null
    check (category in ('top', 'bottom', 'dress', 'shoes', 'outerwear', 'accessory')),
  color_name text not null,
  color_hex text not null check (color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  pattern text not null
    check (pattern in ('plain', 'striped', 'checked', 'floral', 'printed', 'other')),
  -- En az 1 değer; sadece bu listeden: <@ = "soldaki dizinin her elemanı sağdakinde var"
  seasons text[] not null
    check (cardinality(seasons) >= 1
           and seasons <@ array['all', 'spring', 'summer', 'autumn', 'winter']),
  description text not null,

  created_at timestamptz not null default now()
);

-- Gardırop listesi hep "bu kullanıcının parçaları" diye sorulur → user_id'ye indeks
create index wardrobe_items_user_id_idx on public.wardrobe_items (user_id);

-- 2) RLS: her sorguya otomatik "WHERE user_id = auth.uid()" eklenir -------------
alter table public.wardrobe_items enable row level security;

create policy "Kullanıcı kendi parçalarını okur"
  on public.wardrobe_items for select
  using (user_id = auth.uid());

create policy "Kullanıcı kendi gardırobuna parça ekler"
  on public.wardrobe_items for insert
  with check (user_id = auth.uid());

create policy "Kullanıcı kendi parçasının etiketlerini düzeltir"
  on public.wardrobe_items for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "Kullanıcı kendi parçasını siler"
  on public.wardrobe_items for delete
  using (user_id = auth.uid());

-- 3) Limit: en fazla 50 parça (frontend'de de WARDROBE_LIMIT = 50) ---------------
create function public.check_wardrobe_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.wardrobe_items where user_id = new.user_id) >= 50 then
    -- Bu metni frontend yakalayıp Türkçe mesaj gösterecek
    raise exception 'WARDROBE_LIMIT';
  end if;
  return new;
end;
$$;

create trigger wardrobe_items_limit
  before insert on public.wardrobe_items
  for each row execute function public.check_wardrobe_limit();

-- 4) Fotoğraf deposu (Storage bucket) -------------------------------------------
-- public = false: link bilen herkes göremez; sadece kısa ömürlü signed URL ile
-- Tarayıcı fotoğrafı küçültüp JPEG'e çevirir (~200 KB); 2 MB üstü reddedilir.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wardrobe', 'wardrobe', false, 2097152, array['image/jpeg']);

-- Storage dosyaları da bir tablodur (storage.objects). Aynı RLS mantığı:
-- dosya yolunun ilk klasörü = giriş yapan kullanıcının id'si olmalı.
create policy "Kullanıcı kendi fotoğraflarını görür"
  on storage.objects for select
  using (bucket_id = 'wardrobe' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Kullanıcı kendi klasörüne fotoğraf yükler"
  on storage.objects for insert
  with check (bucket_id = 'wardrobe' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Kullanıcı kendi fotoğrafını siler"
  on storage.objects for delete
  using (bucket_id = 'wardrobe' and (storage.foldername(name))[1] = auth.uid()::text);

-- UPDATE politikası yok: fotoğraf değişmez; yeni fotoğraf = yeni parça.
-- Hesap silinince fotoğrafları delete-account Edge Function'ı siler (Storage CASCADE bilmez).
