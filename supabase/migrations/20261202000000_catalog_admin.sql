-- MS Sports Akola catalog and administrator authorization.
-- Create Auth users in Supabase first, then insert their UUID into public.admin_users.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_catalog_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_catalog_admin() from public;
-- Public read policies call this function too; anon has auth.uid() = NULL, so it returns false.
grant execute on function public.is_catalog_admin() to anon, authenticated;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  parent_id uuid references public.categories(id) on delete restrict,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (parent_id is null or parent_id <> id)
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  description text not null default '' check (char_length(description) <= 4000),
  price numeric(12,2) check (price is null or price >= 0),
  category_id uuid not null references public.categories(id) on delete restrict,
  subcategory_id uuid references public.categories(id) on delete restrict,
  stock integer not null default 0 check (stock >= 0),
  sizes text[] not null default '{}',
  is_visible boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (sizes <@ array['35 inch', '36 inch']::text[]),
  check (subcategory_id is null or subcategory_id <> category_id)
);

create or replace function public.validate_product_category_hierarchy()
returns trigger language plpgsql set search_path = '' as $$
declare parent_category_id uuid; child_parent_id uuid;
begin
  select parent_id into parent_category_id from public.categories where id = new.category_id;
  if not found or parent_category_id is not null then
    raise exception 'Product category must be a top-level category';
  end if;
  if new.subcategory_id is not null then
    select parent_id into child_parent_id from public.categories where id = new.subcategory_id;
    if not found or child_parent_id is distinct from new.category_id then
      raise exception 'Product subcategory must belong to its selected category';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists products_category_hierarchy on public.products;
create trigger products_category_hierarchy before insert or update of category_id, subcategory_id on public.products
for each row execute function public.validate_product_category_hierarchy();

create or replace function public.touch_product_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;
drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
for each row execute function public.touch_product_updated_at();

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null unique,
  alt_text text,
  position integer not null default 0 check (position >= 0),
  created_at timestamptz not null default now(),
  check (storage_path like product_id::text || '/%')
);
create index if not exists product_images_product_position_idx on public.product_images(product_id, position);

alter table public.admin_users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;

drop policy if exists "admins read own admin row" on public.admin_users;
create policy "admins read own admin row" on public.admin_users for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "public read active categories" on public.categories;
create policy "public read active categories" on public.categories for select to anon, authenticated using (is_active or (select public.is_catalog_admin()));
drop policy if exists "admins manage categories" on public.categories;
create policy "admins manage categories" on public.categories for all to authenticated using ((select public.is_catalog_admin())) with check ((select public.is_catalog_admin()));

drop policy if exists "public read visible products" on public.products;
create policy "public read visible products" on public.products for select to anon, authenticated using (
  (
    is_visible
    and exists (select 1 from public.categories c where c.id = category_id and c.is_active)
    and (subcategory_id is null or exists (select 1 from public.categories sc where sc.id = subcategory_id and sc.is_active))
  )
  or (select public.is_catalog_admin())
);
drop policy if exists "admins manage products" on public.products;
create policy "admins manage products" on public.products for all to authenticated using ((select public.is_catalog_admin())) with check ((select public.is_catalog_admin()));

drop policy if exists "public read product images" on public.product_images;
create policy "public read product images" on public.product_images for select to anon, authenticated using (
  exists (select 1 from public.products p where p.id = product_id and p.is_visible)
  or (select public.is_catalog_admin())
);
drop policy if exists "admins manage product images" on public.product_images;
create policy "admins manage product images" on public.product_images for all to authenticated using ((select public.is_catalog_admin())) with check ((select public.is_catalog_admin()));

grant select on public.categories, public.products, public.product_images to anon, authenticated;
grant select on public.admin_users to authenticated;
grant insert, update, delete on public.categories, public.products, public.product_images to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public read product image objects" on storage.objects;
create policy "public read product image objects" on storage.objects for select to anon, authenticated using (bucket_id = 'product-images');
drop policy if exists "admins upload product image objects" on storage.objects;
create policy "admins upload product image objects" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and (select public.is_catalog_admin()));
drop policy if exists "admins update product image objects" on storage.objects;
create policy "admins update product image objects" on storage.objects for update to authenticated using (bucket_id = 'product-images' and (select public.is_catalog_admin())) with check (bucket_id = 'product-images' and (select public.is_catalog_admin()));
drop policy if exists "admins delete product image objects" on storage.objects;
create policy "admins delete product image objects" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and (select public.is_catalog_admin()));

-- No credentials are stored in this migration. Bootstrap only known administrator IDs:
-- insert into public.admin_users (user_id) values ('SUPABASE_AUTH_USER_UUID');
