create table public.voya_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  place_id bigint not null references public.places(id) on delete cascade,
  primary key (user_id, place_id)
);

alter table public.voya_favorites enable row level security;
revoke all on public.voya_favorites from public, anon, authenticated;
grant select, insert, delete on public.voya_favorites to authenticated;

create policy read_own on public.voya_favorites for select to authenticated
  using ((select auth.uid()) = user_id);
create policy add_own on public.voya_favorites for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy remove_own on public.voya_favorites for delete to authenticated
  using ((select auth.uid()) = user_id);
