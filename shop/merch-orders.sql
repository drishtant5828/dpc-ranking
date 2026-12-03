-- Merch orders captured on the website before payment on the Razorpay Payment Page.
-- Run once in Supabase → SQL Editor. The website can only ADD rows; nobody can read them from the site.
create table if not exists public.merch_orders (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  ref text not null unique check (ref ~ '^DPC-[A-Z0-9]{5,8}$'),
  name text not null check (length(name) between 2 and 80),
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 120),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 10),
  delivery text not null check (delivery in ('pickup', 'delivery')),
  address text not null default '' check (length(address) <= 300),
  pin text not null default '' check (pin ~ '^([1-9][0-9]{5})?$'),
  total integer not null check (total between 0 and 100000),
  status text not null default 'awaiting_payment' check (status in ('awaiting_payment', 'paid', 'fulfilled', 'cancelled')),
  notes text not null default ''
);
alter table public.merch_orders enable row level security;
drop policy if exists "site can add merch orders" on public.merch_orders;
create policy "site can add merch orders" on public.merch_orders
  for insert to anon with check (status = 'awaiting_payment' and notes = '');
grant insert (ref, name, phone, email, items, delivery, address, pin, total) on public.merch_orders to anon;
-- No select/update/delete for the public: only you (in the dashboard) can see and change orders.
