-- Jalankan sekali di Supabase → SQL Editor
create table public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 2000000),
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
revoke all on public.progress from anon;
grant select, insert, update on public.progress to authenticated;
create policy "baca milik sendiri" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "tambah milik sendiri" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "ubah milik sendiri" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
