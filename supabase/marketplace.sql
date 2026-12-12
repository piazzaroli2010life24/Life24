-- ============================================================================
-- LIFE24h — Marketplace funcional (anúncios, pedidos em modo teste, favoritos)
-- ============================================================================
-- COMO USAR (passo único do Renato):
--   1. Abra o Supabase do LIFE24h -> SQL Editor -> New query.
--   2. Cole TODO este arquivo e clique em Run.
--   3. Pronto: web e app passam a ler/gravar anúncios e pedidos de verdade.
--
-- É seguro rodar mais de uma vez (idempotente): tabelas, políticas e seed
-- usam "if not exists" / "on conflict do nothing".
--
-- Para apagar os anúncios de demonstração depois:
--   delete from public.marketplace_listings where is_demo;
--
-- Pagamento real e etiqueta de envio ficam para a fase seguinte. Nesta fase
-- todo pedido nasce com is_test = true e status = 'teste_criado', e o banco
-- recusa qualquer outro status inserido pelo app (proteção contra pedido
-- falso "pago"). Os campos payment_provider/payment_reference/
-- shipping_label_url/tracking_code já existem para a fase do gateway.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- Anúncios
-- ----------------------------------------------------------------------------
create table if not exists public.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  -- Dono do anúncio. Só pode ser nulo em anúncio de demonstração (seed).
  seller_id uuid references auth.users (id) on delete cascade,
  seller_name text not null default 'Vendedor LIFE24h',
  title text not null check (char_length(title) between 3 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  price_cents integer not null check (price_cents > 0),
  category text not null check (category in (
    'Eletrônicos', 'Moda', 'Casa e móveis', 'Esporte e lazer',
    'Beleza', 'Brinquedos', 'Agro e indústria', 'Outros'
  )),
  condition text not null default 'Novo' check (condition in (
    'Novo', 'Usado — ótimo estado', 'Usado — bom estado', 'Usado'
  )),
  city text not null default '',
  state text not null default '' check (state = '' or char_length(state) = 2),
  image_urls text[] not null default '{}',
  status text not null default 'ativo' check (status in ('ativo', 'pausado', 'vendido')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (seller_id is not null or is_demo)
);

create index if not exists marketplace_listings_ativos_idx
  on public.marketplace_listings (status, created_at desc);
create index if not exists marketplace_listings_categoria_idx
  on public.marketplace_listings (category, status, created_at desc);
create index if not exists marketplace_listings_vendedor_idx
  on public.marketplace_listings (seller_id, created_at desc);

-- ----------------------------------------------------------------------------
-- Pedidos (modo teste nesta fase; estrutura pronta para pagamento real)
-- Taxa da plataforma: Pix 5% do valor do produto, cartão 9%.
-- O banco valida a conta: comissão + valor do vendedor = valor do produto.
-- ----------------------------------------------------------------------------
create table if not exists public.marketplace_orders (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references public.marketplace_listings (id) on delete set null,
  listing_title text not null,
  buyer_id uuid not null references auth.users (id) on delete cascade,
  -- Pode ser nulo quando a compra é de um anúncio de demonstração.
  seller_id uuid references auth.users (id) on delete set null,
  amount_cents integer not null check (amount_cents > 0),
  shipping_cents integer not null default 0 check (shipping_cents >= 0),
  platform_fee_cents integer not null check (platform_fee_cents >= 0),
  seller_amount_cents integer not null check (seller_amount_cents >= 0),
  fee_percent numeric(5, 2) not null,
  payment_method text not null check (payment_method in ('pix', 'cartao')),
  status text not null default 'teste_criado' check (status in (
    'teste_criado', 'aguardando_pagamento', 'pago', 'enviado', 'entregue', 'cancelado'
  )),
  is_test boolean not null default true,
  -- Fase seguinte (gateway + etiqueta): preenchidos pelo servidor, nunca pelo app.
  payment_provider text,
  payment_reference text,
  shipping_label_url text,
  tracking_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (payment_method = 'pix' and fee_percent = 5)
    or (payment_method = 'cartao' and fee_percent = 9)
  ),
  check (platform_fee_cents = round(amount_cents * fee_percent / 100)::integer),
  check (seller_amount_cents = amount_cents - platform_fee_cents),
  check (seller_id is null or buyer_id <> seller_id)
);

create index if not exists marketplace_orders_comprador_idx
  on public.marketplace_orders (buyer_id, created_at desc);
create index if not exists marketplace_orders_vendedor_idx
  on public.marketplace_orders (seller_id, created_at desc);

-- ----------------------------------------------------------------------------
-- Favoritos
-- ----------------------------------------------------------------------------
create table if not exists public.marketplace_favorites (
  user_id uuid not null references auth.users (id) on delete cascade,
  listing_id uuid not null references public.marketplace_listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

-- ----------------------------------------------------------------------------
-- updated_at automático
-- ----------------------------------------------------------------------------
create or replace function public.marketplace_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists marketplace_listings_updated_at on public.marketplace_listings;
create trigger marketplace_listings_updated_at
  before update on public.marketplace_listings
  for each row execute function public.marketplace_set_updated_at();

drop trigger if exists marketplace_orders_updated_at on public.marketplace_orders;
create trigger marketplace_orders_updated_at
  before update on public.marketplace_orders
  for each row execute function public.marketplace_set_updated_at();

-- ----------------------------------------------------------------------------
-- RLS — anúncios: leitura pública dos ativos; dono gerencia os seus.
-- ----------------------------------------------------------------------------
alter table public.marketplace_listings enable row level security;
alter table public.marketplace_orders enable row level security;
alter table public.marketplace_favorites enable row level security;

drop policy if exists "marketplace listings leitura publica" on public.marketplace_listings;
create policy "marketplace listings leitura publica"
  on public.marketplace_listings for select
  using (status = 'ativo' or seller_id = auth.uid());

drop policy if exists "marketplace listings dono cria" on public.marketplace_listings;
create policy "marketplace listings dono cria"
  on public.marketplace_listings for insert
  to authenticated
  with check (seller_id = auth.uid() and is_demo = false);

drop policy if exists "marketplace listings dono edita" on public.marketplace_listings;
create policy "marketplace listings dono edita"
  on public.marketplace_listings for update
  to authenticated
  using (seller_id = auth.uid())
  with check (seller_id = auth.uid() and is_demo = false);

drop policy if exists "marketplace listings dono apaga" on public.marketplace_listings;
create policy "marketplace listings dono apaga"
  on public.marketplace_listings for delete
  to authenticated
  using (seller_id = auth.uid());

-- Pedidos: comprador cria (só em modo teste); comprador e vendedor veem.
-- Sem política de update/delete para o app: mudança de status virá do
-- servidor na fase do pagamento real.
drop policy if exists "marketplace orders participantes veem" on public.marketplace_orders;
create policy "marketplace orders participantes veem"
  on public.marketplace_orders for select
  to authenticated
  using (buyer_id = auth.uid() or seller_id = auth.uid());

drop policy if exists "marketplace orders comprador cria teste" on public.marketplace_orders;
create policy "marketplace orders comprador cria teste"
  on public.marketplace_orders for insert
  to authenticated
  with check (
    buyer_id = auth.uid()
    and is_test = true
    and status = 'teste_criado'
  );

-- Favoritos: cada um gerencia os seus.
drop policy if exists "marketplace favorites dono" on public.marketplace_favorites;
create policy "marketplace favorites dono"
  on public.marketplace_favorites for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

grant select on public.marketplace_listings to anon, authenticated;
grant insert, update, delete on public.marketplace_listings to authenticated;
grant select, insert on public.marketplace_orders to authenticated;
grant select, insert, delete on public.marketplace_favorites to authenticated;

-- ----------------------------------------------------------------------------
-- Storage: bucket público "marketplace" para fotos dos anúncios.
-- Leitura pública; cada vendedor só escreve na pasta com o próprio id.
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('marketplace', 'marketplace', true)
on conflict (id) do nothing;

drop policy if exists "marketplace fotos leitura publica" on storage.objects;
create policy "marketplace fotos leitura publica"
  on storage.objects for select
  using (bucket_id = 'marketplace');

drop policy if exists "marketplace fotos dono envia" on storage.objects;
create policy "marketplace fotos dono envia"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'marketplace'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "marketplace fotos dono apaga" on storage.objects;
create policy "marketplace fotos dono apaga"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'marketplace'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ----------------------------------------------------------------------------
-- Seed de demonstração (is_demo = true). Pode apagar depois com:
--   delete from public.marketplace_listings where is_demo;
-- ----------------------------------------------------------------------------
insert into public.marketplace_listings
  (id, seller_id, seller_name, title, description, price_cents, category,
   condition, city, state, image_urls, status, is_demo)
values
  ('11111111-1111-4111-8111-111111111111', null, 'Loja demonstração',
   'Fone sem fio Pulse', 'Fone bluetooth com estojo de carga. Anúncio de demonstração do LIFE24h.',
   24990, 'Eletrônicos', 'Novo', 'Itajubá', 'MG',
   array['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85'],
   'ativo', true),
  ('22222222-2222-4222-8222-222222222222', null, 'Loja demonstração',
   'Câmera instantânea', 'Câmera instantânea em ótimo estado, acompanha filme. Anúncio de demonstração do LIFE24h.',
   38900, 'Eletrônicos', 'Usado — ótimo estado', 'Itajubá', 'MG',
   array['https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=85'],
   'ativo', true),
  ('33333333-3333-4333-8333-333333333333', null, 'Loja demonstração',
   'Tênis urbano', 'Tênis confortável para o dia a dia. Anúncio de demonstração do LIFE24h.',
   19990, 'Moda', 'Novo', 'Pouso Alegre', 'MG',
   array['https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85'],
   'ativo', true),
  ('44444444-4444-4444-8444-444444444444', null, 'Loja demonstração',
   'Cadeira de escritório', 'Cadeira giratória com regulagem de altura. Anúncio de demonstração do LIFE24h.',
   45000, 'Casa e móveis', 'Usado — bom estado', 'Itajubá', 'MG',
   array['https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=900&q=85'],
   'ativo', true),
  ('55555555-5555-4555-8555-555555555555', null, 'Loja demonstração',
   'Relógio clássico', 'Relógio de pulso clássico, pulseira de couro. Anúncio de demonstração do LIFE24h.',
   27900, 'Moda', 'Novo', 'Santa Rita do Sapucaí', 'MG',
   array['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85'],
   'ativo', true),
  ('66666666-6666-4666-8666-666666666666', null, 'Loja demonstração',
   'Mochila para viagem', 'Mochila espaçosa com compartimento para notebook. Anúncio de demonstração do LIFE24h.',
   15990, 'Esporte e lazer', 'Novo', 'Itajubá', 'MG',
   array['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=85'],
   'ativo', true)
on conflict (id) do nothing;
