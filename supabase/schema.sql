-- ============================================================================
-- USERAMA — Moda Feminina
-- Schema PostgreSQL + Bucket de Imagens (Supabase)
-- ============================================================================

create table if not exists public.products (
  id             text primary key,
  slug           text not null unique,
  name           text not null,
  category       text not null check (category in ('roupas', 'sapatos')),
  price          numeric(10, 2) not null check (price > 0),
  original_price numeric(10, 2) check (original_price is null or original_price > price),
  description    text not null default '',
  composition    text not null default '',
  care           text not null default '',
  images         text[] not null default '{}',
  sizes          text[] not null default '{}',
  colors         jsonb not null default '[]'::jsonb,
  featured       boolean not null default false,
  is_new         boolean not null default true,
  stock          integer not null default 0 check (stock >= 0),
  created_at     timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_featured_idx on public.products (featured) where featured = true;
create index if not exists products_created_at_idx on public.products (created_at desc);
create index if not exists products_price_idx on public.products (price);

-- Defesa em profundidade: RLS habilitado sem políticas públicas + menor privilégio
alter table public.products enable row level security;

revoke all on table public.products from public, anon, authenticated;
grant select, insert, update, delete on table public.products to service_role;

-- Bucket público para leitura de fotos por URL direta; escrita apenas pelo servidor
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
