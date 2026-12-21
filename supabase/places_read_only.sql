-- Voya's public catalogue. Apply only to public.places in the Voya project.
-- The app stores trips locally. Browser roles only need these public guide columns.
begin;
alter table public.places enable row level security;
revoke all privileges on table public.places from public, anon, authenticated;
-- Remove any earlier column grants as well.
do $$
declare columns_list text;
begin
  select string_agg(quote_ident(attname), ', ') into columns_list
    from pg_attribute where attrelid = 'public.places'::regclass
      and attnum > 0 and not attisdropped;
  execute format('revoke all privileges (%s) on public.places from public, anon, authenticated', columns_list);
end $$;
grant select (id, name, country, category, image, description, attractions,
              best_time, recommended_duration, cuisine, tips)
  on public.places to anon, authenticated;
drop policy if exists voya_read_guides on public.places;
create policy voya_read_guides on public.places for select to anon, authenticated using (true);

-- Roll back if another role still grants browser writes or access to other columns.
do $$
declare browser_role text;
begin
  foreach browser_role in array array['anon','authenticated'] loop
    if has_table_privilege(browser_role, 'public.places', 'DELETE, TRUNCATE')
       or has_any_column_privilege(browser_role, 'public.places', 'INSERT, UPDATE')
       or exists (
         select 1 from pg_attribute where attrelid = 'public.places'::regclass
         and attnum > 0 and not attisdropped
         and attname not in ('id','name','country','category','image','description',
                             'attractions','best_time','recommended_duration','cuisine','tips')
         and has_column_privilege(browser_role, 'public.places', attname, 'SELECT')
       )
    then raise exception 'Check inherited permissions for %', browser_role;
    end if;
  end loop;
end $$;
commit;
