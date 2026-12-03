-- Shop orders. Run once in Supabase → SQL editor.
-- Only the shop's Edge Functions (service role) read and write this table; the public site cannot.
create table if not exists public.shop_orders (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  ref text not null unique,
  razorpay_order_id text not null unique,
  razorpay_payment_id text,
  status text not null default 'created' check (status in ('created', 'paid', 'failed', 'fulfilled', 'refunded')),
  paid_at timestamptz,
  name text not null,
  phone text not null,
  email text not null,
  ship text not null check (ship in ('pickup', 'courier')),
  address text not null default '',
  items jsonb not null,
  subtotal integer not null,
  shipping integer not null default 0,
  total integer not null
);
alter table public.shop_orders enable row level security;
-- No policies on purpose: anon and logged-in visitors get no access.
