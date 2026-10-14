-- MyStyleTone — profiles tablosu (her kullanıcı için 1 satır)
-- Supabase paneli → SQL Editor'de bir kez çalıştırılır.

-- 1) Tablo ------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,

  -- Başlangıç sayfasında doldurulur, o yüzden şimdilik boş olabilir
  gender text check (gender in ('female', 'male', 'unspecified')),
  city_name text,
  city_lat double precision,
  city_lon double precision,

  -- Renk analizi sonucu
  season text check (season in ('spring', 'summer', 'autumn', 'winter')),
  color_answers jsonb,
  color_explanation text,

  -- KVKK onayları: kayıt anında zorunlu (NOT NULL)
  adult_confirmed_at timestamptz not null,
  privacy_notice_ack_at timestamptz not null,
  transfer_consent_at timestamptz not null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) RLS: her sorguya otomatik "WHERE id = auth.uid()" eklenir ------------------
alter table public.profiles enable row level security;

create policy "Kullanıcı kendi profilini okur"
  on public.profiles for select
  using (id = auth.uid());

create policy "Kullanıcı kendi profilini günceller"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- INSERT politikası yok: satırı aşağıdaki trigger oluşturur.
-- DELETE politikası yok: hesap silinince CASCADE ile kendiliğinden silinir.

-- 3) Yeni kullanıcı kaydolunca profil satırını otomatik oluştur ------------------
-- Kayıt formu onayları signUp(..., options.data) ile gönderir.
-- Kutu işaretli değilse değer NULL kalır → NOT NULL kuralı kaydı reddeder.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, adult_confirmed_at, privacy_notice_ack_at, transfer_consent_at)
  values (
    new.id,
    case when (new.raw_user_meta_data ->> 'adult_confirmed') = 'true' then now() end,
    case when (new.raw_user_meta_data ->> 'privacy_notice_ack') = 'true' then now() end,
    case when (new.raw_user_meta_data ->> 'transfer_consent') = 'true' then now() end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4) Satır her güncellendiğinde updated_at'i yenile -----------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();
