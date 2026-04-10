-- ============================================================
--  Outsider Dashboard — Schema Supabase
--  Ejecutar en: Supabase > SQL Editor
-- ============================================================

-- ORDERS
create table if not exists public.orders (
  id            uuid primary key default gen_random_uuid(),
  order_code    text not null unique,
  client_name   text not null,
  client_phone  text,
  client_address text,
  product_name  text not null,
  size          text not null,
  total         numeric(10,2) default 0,
  status        text not null default 'pending'
                check (status in ('pending','transit','delivered','cancelled')),
  notes         text,
  created_at    timestamptz default now()
);

-- PRODUCTS
create table if not exists public.products (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  category   text not null,
  price      numeric(10,2) default 0,
  stock      jsonb not null default '{}',
  created_at timestamptz default now()
);

-- Row Level Security (solo lectura/escritura con service key)
alter table public.orders   enable row level security;
alter table public.products enable row level security;

-- Política: acceso total con service role (backend)
create policy "service_role_orders"   on public.orders   for all using (true);
create policy "service_role_products" on public.products for all using (true);

-- Habilitar Realtime para el frontend
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.products;
