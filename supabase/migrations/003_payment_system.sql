-- ============================================================================
-- DX STORE - Additive Migration 003: Payment System & Product Display Fields
-- Safe & Idempotent: Preserves all existing tables, products, categories,
-- orders, customers, and admin users. Run in Supabase SQL Editor.
-- ============================================================================

-- 1. Optional storefront display columns on public.products
alter table public.products
  add column if not exists rating numeric(3, 2) check (rating is null or (rating >= 0 and rating <= 5));

alter table public.products
  add column if not exists sold_count integer default 0 check (sold_count is null or sold_count >= 0);

alter table public.products
  add column if not exists promo_badge text default '';

-- 2. Extend orders payment_method constraint to support Nagad, Rocket, Upay, bKash, and COD
do $$
declare
  c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.orders'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%payment_method%'
  loop
    execute format('alter table public.orders drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.orders
  add constraint orders_payment_method_check
  check (payment_method in ('cod', 'bkash', 'nagad', 'rocket', 'upay'));

-- 3. Add advance delivery charge COD breakdown & payment screenshot columns
alter table public.orders
  add column if not exists advance_amount numeric(12, 2) default 0 check (advance_amount is null or advance_amount >= 0);

alter table public.orders
  add column if not exists remaining_cod_amount numeric(12, 2) default 0 check (remaining_cod_amount is null or remaining_cod_amount >= 0);

alter table public.orders
  add column if not exists payment_screenshot_url text;

-- 4. Refresh track_order RPC safely (omits sensitive PII and private screenshot URL)
drop function if exists public.track_order(text);
create or replace function public.track_order(p_query text)
returns table (
  id text,
  customer_name text,
  phone text,
  email text,
  address text,
  district text,
  thana text,
  notes text,
  items jsonb,
  subtotal numeric,
  delivery_charge numeric,
  total numeric,
  advance_amount numeric,
  remaining_cod_amount numeric,
  payment_method text,
  payment_status text,
  payment_phone_number text,
  transaction_id text,
  payment_screenshot_url text,
  order_status text,
  timeline jsonb,
  created_at timestamptz,
  updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  with clean as (
    select
      coalesce(trim(p_query), '') as raw_q,
      regexp_replace(coalesce(trim(p_query), ''), '[^0-9]', '', 'g') as digits_q
  )
  select
    o.id,
    o.customer_name,
    case
      when char_length(o.phone) >= 6 then left(o.phone, 3) || '*****' || right(o.phone, 3)
      else '***'
    end as phone,
    ''::text as email,
    o.district as address,
    o.district,
    ''::text as thana,
    null::text as notes,
    o.items,
    o.subtotal,
    o.delivery_charge,
    o.total,
    coalesce(o.advance_amount, 0) as advance_amount,
    coalesce(o.remaining_cod_amount, o.total) as remaining_cod_amount,
    o.payment_method,
    o.payment_status,
    null::text as payment_phone_number,
    case
      when o.transaction_id is not null and char_length(o.transaction_id) >= 4
        then left(o.transaction_id, 2) || '****' || right(o.transaction_id, 2)
      else null
    end as transaction_id,
    null::text as payment_screenshot_url,
    o.order_status,
    o.timeline,
    o.created_at,
    o.updated_at
  from public.orders o, clean c
  where char_length(c.raw_q) >= 5
    and (
      lower(o.id) = lower(c.raw_q)
      or (
        char_length(c.digits_q) >= 10
        and regexp_replace(o.phone, '[^0-9]', '', 'g') = c.digits_q
      )
    )
  order by o.created_at desc
  limit 1;
$$;

revoke all on function public.track_order(text) from public;
grant execute on function public.track_order(text) to anon, authenticated;

-- 5. Private storage bucket for payment proof screenshots
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'payment-screenshots',
  'payment-screenshots',
  false,
  5242880, -- 5 MB
  array['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Customers can upload payment screenshots" on storage.objects;
create policy "Customers can upload payment screenshots"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'payment-screenshots');

drop policy if exists "Admins can view payment screenshots" on storage.objects;
create policy "Admins can view payment screenshots"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'payment-screenshots' and public.is_admin());

drop policy if exists "Admins can delete payment screenshots" on storage.objects;
create policy "Admins can delete payment screenshots"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'payment-screenshots' and public.is_admin());

-- Ensure table-level grants match RLS policies
grant usage on schema public to anon, authenticated;
grant select on public.products, public.categories, public.store_settings to anon, authenticated;
grant insert on public.orders to anon, authenticated;
grant select, update, delete on public.orders to authenticated;
grant insert, update, delete on public.products, public.categories, public.store_settings to authenticated;
grant select on public.admin_users to authenticated;
