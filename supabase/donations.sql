begin;
create schema if not exists spire_support;
revoke all on schema spire_support from public, anon, authenticated;
create table if not exists spire_support.notes (
  id uuid primary key,
  submitted timestamptz not null default clock_timestamp(),
  nickname text check (length(nickname) between 1 and 32),
  message text not null check (length(message)<=240),
  status text not null default 'pending' check(status in ('pending','confirmed','rejected')),
  reviewed timestamptz, reviewer text
);
create index if not exists notes_time on spire_support.notes(submitted desc);
create index if not exists notes_status on spire_support.notes(status,submitted desc);
alter table spire_support.notes add column if not exists amount integer check (amount > 0);
alter table spire_support.notes add column if not exists manual_ref text unique;
alter table spire_support.notes enable row level security;

-- Null nickname means anonymous. No account identifier or payment details are stored.
create or replace function public.spire_donate(ticket uuid, nickname text, message text)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform pg_advisory_xact_lock(7280141);
  if exists(select 1 from spire_support.notes n where n.id=ticket) then return; end if;
  if exists(select 1 from spire_support.notes n where n.submitted > now()-interval '1 minute' offset 59)
    then raise exception 'Busy'; end if;
  insert into spire_support.notes(id,nickname,message)
    values(ticket,regexp_replace($2,'^[[:space:]]+|[[:space:]]+$','','g'),btrim($3));
end $$;

drop function if exists public.spire_supporters();
create or replace function public.spire_supporters(batch integer default 0)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object(
    'recent',coalesce((select jsonb_agg(r) from (
      select nickname,message,amount from spire_support.notes where status='confirmed'
      order by submitted desc,id limit 11 offset 10::bigint*greatest(0,batch)) r),'[]'),
    'top',coalesce((select jsonb_agg(t) from (
      select nickname,sum(amount) as total from spire_support.notes
      where status='confirmed' and nickname is not null and amount is not null
      group by nickname order by total desc,max(submitted) desc,nickname limit 11 offset 10::bigint*greatest(0,batch)) t),'[]'))
$$;

create or replace function public.gm_donations(op text,args jsonb,actor text)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
  if op='donations' then
    return (select coalesce(jsonb_agg(r),'[]') from (
      select * from spire_support.notes
      where (args->>'status'='all' or status=coalesce(args->>'status','pending'))
        and submitted >= coalesce((args->>'start')::timestamptz,'-infinity')
        and submitted < coalesce((args->>'end')::timestamptz,'infinity')
      order by submitted desc,id limit 26 offset 25*coalesce((args->>'page')::int,0)
    ) r);
  elsif op='manualDonation' then
    if coalesce(args->>'amount','') !~ '^[1-9][0-9]*$'
      or coalesce(args->>'reference','') !~ '^[^[:space:]]{1,128}$'
      or not isfinite(coalesce((args->>'paid')::timestamptz,'infinity'))
      or (args->>'paid')::timestamptz > clock_timestamp()
      then raise exception 'Invalid manual donation'; end if;
    insert into spire_support.notes(id,submitted,manual_ref,nickname,message,amount,status,reviewed,reviewer)
      values(gen_random_uuid(),(args->>'paid')::timestamptz,args->>'reference',null,'',
        (args->>'amount')::integer,'confirmed',now(),actor);
    return 'true';
  elsif op='reviewDonation' and args->>'status' in ('confirmed','rejected','pending') then
    if args->>'status'='confirmed' and coalesce(args->>'amount','') !~ '^[1-9][0-9]*$'
      then raise exception 'Positive rupiah amount required'; end if;
    update spire_support.notes set
      amount=case when args->>'status'='confirmed' then (args->>'amount')::integer else null end,
      status=args->>'status',reviewed=now(),reviewer=actor
      where id=(args->>'id')::uuid and status=args->>'previous';
    if not found then raise exception 'Refresh donations'; end if;
    return 'true';
  end if;
  raise exception 'Invalid action';
end $$;
revoke all on function public.spire_donate(uuid,text,text),public.spire_supporters(integer),public.gm_donations(text,jsonb,text) from public,anon,authenticated;
grant execute on function public.spire_donate(uuid,text,text),public.spire_supporters(integer) to anon,authenticated;
grant execute on function public.gm_donations(text,jsonb,text) to service_role;
commit;
