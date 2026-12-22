-- S.mart backend schema for Supabase (Postgres)
-- Run this whole file in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null check (char_length(name) between 1 and 120),
  category text not null check (category in ('Individual Cards','Booster Packs','Card Collection','Handmade Products')),
  price integer not null check (price >= 0),
  unit text not null default '',
  image_url text not null default 'assets/image-placeholder.svg',
  description text not null default '',
  auth text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (char_length(customer_name) between 1 and 80),
  class_name text null check (class_name is null or char_length(class_name) <= 30),
  contact text null check (contact is null or char_length(contact) <= 30),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 10),
  total_amount integer not null check (total_amount >= 0),
  status text not null default 'Pending' check (status in ('Pending','Confirmed','Completed','Cancelled')),
  created_at timestamptz not null default now()
);
create table if not exists public.site_settings (
  key text primary key,
  value text not null default ''
);

alter table public.admin_users enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.site_settings enable row level security;

create or replace function public.is_smart_admin() returns boolean
language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.admin_users where user_id = auth.uid()); $$;
revoke all on function public.is_smart_admin() from public;
grant execute on function public.is_smart_admin() to authenticated;

-- Public visitors can read active catalogue rows only.
drop policy if exists "Public read active products" on public.products;
create policy "Public read active products" on public.products for select to anon, authenticated using (is_active or public.is_smart_admin());
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all to authenticated using (public.is_smart_admin()) with check (public.is_smart_admin());

-- Public order requests can be inserted; only admins can read/update/delete.
drop policy if exists "Public submit order requests" on public.orders;
create policy "Public submit order requests" on public.orders for insert to anon, authenticated with check (status = 'Pending' and char_length(customer_name) between 1 and 80 and total_amount >= 0);
drop policy if exists "Admins manage orders" on public.orders;
create policy "Admins manage orders" on public.orders for all to authenticated using (public.is_smart_admin()) with check (public.is_smart_admin());

-- Site settings are readable publicly; only admins may change them.
drop policy if exists "Public read site settings" on public.site_settings;
create policy "Public read site settings" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings" on public.site_settings for all to authenticated using (public.is_smart_admin()) with check (public.is_smart_admin());

-- Admin membership itself is private; no browser-side self-enrolment policy.
drop policy if exists "Admins can view admin list" on public.admin_users;
create policy "Admins can view admin list" on public.admin_users for select to authenticated using (public.is_smart_admin());

-- Public image bucket. Upload/update/delete restricted to signed-in allowlisted admins.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('product-images','product-images',true,5242880,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif'];
drop policy if exists "Public view product images" on storage.objects;
create policy "Public view product images" on storage.objects for select to anon, authenticated using (bucket_id='product-images');
drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects for insert to authenticated with check (bucket_id='product-images' and public.is_smart_admin());
drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects for update to authenticated using (bucket_id='product-images' and public.is_smart_admin()) with check (bucket_id='product-images' and public.is_smart_admin());
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects for delete to authenticated using (bucket_id='product-images' and public.is_smart_admin());

-- Starter settings
insert into public.site_settings(key,value) values
('hero_title','Your next card starts here.'),
('hero_subtitle','Browse Pokémon cards, booster packs, and handmade Pokémon accessories in one simple catalogue. Fixed selling prices.'),
('founder_name','Shuvro M Roy'),('whatsapp_number','01743786512'),
('store_notice','Only for students under Class 8, and only within RCESC.'),
('schedule_text','Friday & Saturday: CLOSED'),
('authenticity_text','We will clearly identify whether each item is genuine or an unofficial replica.')
on conflict(key) do nothing;

-- IMPORTANT: After creating an admin user in Authentication > Users, copy its UUID and run:
-- insert into public.admin_users(user_id) values ('PASTE_AUTH_USER_UUID_HERE');
-- Never expose the Supabase service_role key in website files.
