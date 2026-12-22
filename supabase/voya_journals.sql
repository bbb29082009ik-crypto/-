create table public.voya_journals (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision uuid not null default gen_random_uuid(),
  entries jsonb not null default '{}'::jsonb
    check (jsonb_typeof(entries) = 'object' and octet_length(entries::text) <= 4194304)
);

alter table public.voya_journals enable row level security;
revoke all on public.voya_journals from public, anon, authenticated;
grant select, insert, update (revision, entries) on public.voya_journals to authenticated;

create policy journal_read on public.voya_journals for select to authenticated
  using ((select auth.uid()) = user_id);
create policy journal_create on public.voya_journals for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy journal_save on public.voya_journals for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
