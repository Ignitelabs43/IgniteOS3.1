-- Run this once in your Supabase project's SQL Editor (left sidebar -> SQL Editor -> New query).
-- This creates the single table Ignite OS uses to store everything (products,
-- customers, orders, inventory movements, purchase orders, customer insights).

create table if not exists ignite_store (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Keep updated_at current on every write.
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists ignite_store_updated_at on ignite_store;
create trigger ignite_store_updated_at
  before update on ignite_store
  for each row execute function set_updated_at();

-- Row Level Security: since this is an internal team tool (not public-facing),
-- we allow the anon key full read/write access to this one table only.
-- The anon key is safe to ship in the app because it can ONLY touch this table.
alter table ignite_store enable row level security;

drop policy if exists "Allow all access to ignite_store" on ignite_store;
create policy "Allow all access to ignite_store"
  on ignite_store
  for all
  using (true)
  with check (true);
