# SEWA'S COLLECTIONS

Premium cinematic fashion showroom for ladies' bags, handbags, purses and unisex shoes.

## Configure Supabase

Set the project URL, publishable key and official WhatsApp number in `js/config.js`:

```js
window.SEWA_CONFIG = Object.freeze({
  SUPABASE_URL: "https://your-project.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "your-publishable-key",
  WHATSAPP_NUMBER: "2348012345678"
});
```

Never place a Supabase service-role key or administrator password in frontend files.

## Database schema

Run this SQL in the Supabase SQL Editor:

```sql
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null check (category in ('Bags', 'Purses', 'Shoes', 'Accessories')),
  description text,
  price numeric not null default 0,
  main_image text,
  gallery_images jsonb not null default '[]'::jsonb,
  sizes jsonb not null default '[]'::jsonb,
  colours jsonb not null default '[]'::jsonb,
  specifications jsonb not null default '{}'::jsonb,
  is_available boolean not null default true,
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create index if not exists products_category_idx on public.products(category);
create index if not exists products_published_idx on public.products(is_published);
create index if not exists products_featured_idx on public.products(is_featured);
create index if not exists products_new_arrival_idx on public.products(is_new_arrival);

alter table public.products enable row level security;
alter table public.admin_users enable row level security;

create policy "Public can read published products"
on public.products for select
to anon, authenticated
using (is_published = true and is_available = true);

create policy "Administrators can read all products"
on public.products for select
to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Administrators can insert products"
on public.products for insert
to authenticated
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Administrators can update products"
on public.products for update
to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Administrators can delete products"
on public.products for delete
to authenticated
using (exists (select 1 from public.admin_users a where a.user_id = auth.uid()));

create policy "Administrators can read admin registry"
on public.admin_users for select
to authenticated
using (user_id = auth.uid());
```

## Storage setup

In Supabase Storage:

1. Create a public bucket named `product-images`.
2. Add storage policies so only authorized administrators can insert, update and delete objects.
3. Allow public read access for storefront images.

Provision administrator accounts in Supabase Authentication. After creating a user, add their Auth UUID to `public.admin_users`. Do not expose or create public administrator registration.

## Running locally

Serve the folder with any static HTTP server, for example:

```powershell
python -m http.server 8080
```

Open `http://localhost:8080/`. The admin login is at `/admin/login.html`.

## Deploying to Vercel

The Git repository keeps the website inside the `sewas-collections` folder.
The repository-root `vercel.json` publishes that folder as the static site.
In Vercel Project Settings, leave **Root Directory** set to the repository root
and redeploy after pushing changes. Alternatively, set **Root Directory** to
`sewas-collections` and leave the output directory at its default.

## Demo mode

When Supabase credentials are missing or production data is unavailable, the storefront automatically uses a built-in catalogue of realistic Nigerian fashion products.

Demo administrator credentials:

- Email: `admin@sewascollections.demo`
- Password: `SewaDemo2026!`

Demo login and demo product changes are local development features only. Demo products are saved in browser `localStorage`; these saves are not Supabase operations. They persist across refreshes but are not shared across devices or browsers.

The supplied production Supabase authorization flow remains active whenever Supabase is configured.

In the product form, colours and sizes can be selected from common options or entered as custom values. Each colour can have its own swatch and uploaded product image; size availability can be managed per colour/size combination. Specifications are added as simple name/value details instead of raw JSON.

## Supabase schema migration

Extend the `products` table with fields used by variants and filtering:

```sql
alter table public.products add column if not exists product_type text;
alter table public.products add column if not exists gender text;
alter table public.products add column if not exists variants jsonb not null default '[]'::jsonb;
alter table public.products add column if not exists stock integer not null default 0;
alter table public.products add column if not exists colour_images jsonb not null default '{}'::jsonb;
alter table public.products drop constraint if exists products_category_check;
alter table public.products add constraint products_category_check
  check (category in ('Bags', 'Purses', 'Shoes', 'Accessories'));

create index if not exists products_gender_idx on public.products(gender);
create index if not exists products_product_type_idx on public.products(product_type);
create index if not exists products_price_idx on public.products(price);
```
