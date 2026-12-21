-- Run once from Supabase SQL Editor.
begin;
create table public.player_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null check (revision > 0),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object' and octet_length(snapshot::text) <= 2097152),
  updated_at timestamptz not null default now()
);
alter table public.player_saves enable row level security;
revoke all on public.player_saves from public, anon, authenticated;
grant select, insert(user_id, revision, snapshot), update(revision, snapshot)
  on public.player_saves to authenticated;
create policy read_own on public.player_saves for select to authenticated
  using ((select auth.uid()) = user_id);
create policy create_own on public.player_saves for insert to authenticated
  with check ((select auth.uid()) = user_id and revision = 1);
create policy update_own on public.player_saves for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create function public.check_save_revision() returns trigger language plpgsql
  set search_path = '' as $$
begin
  if new.revision <> old.revision + 1 then
    raise exception 'Invalid save revision';
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger check_revision before update on public.player_saves
  for each row execute function public.check_save_revision();
commit;
