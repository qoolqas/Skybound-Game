-- Run once after player_saves.sql. All changes commit together.
begin;
create table public.gm_mail (
  id uuid primary key,
  sender text not null check (length(trim(sender)) between 1 and 48),
  subject text not null check (length(trim(subject)) between 1 and 100),
  body text not null check (length(trim(body)) between 1 and 2000),
  rewards jsonb not null check (jsonb_typeof(rewards)='object'),
  recipients uuid[], -- null = all accounts created by sent_at
  sent_at timestamptz not null default now(),
  starts_at timestamptz not null,
  expires_at timestamptz not null,
  cancelled_at timestamptz
);
create table public.gm_claims (
  mail_id uuid references public.gm_mail(id),
  player_id uuid references auth.users(id) on delete cascade,
  claimed_at timestamptz not null default now(),
  primary key(mail_id,player_id)
);
create index gm_claim_player on public.gm_claims(player_id);
create table public.gm_logs (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  operator text not null,
  action text not null,
  target uuid not null
);
alter table public.gm_mail enable row level security;
alter table public.gm_claims enable row level security;
alter table public.gm_logs enable row level security;
revoke all on public.gm_mail,public.gm_claims,public.gm_logs from public,anon,authenticated,service_role;

create function public.gm_console(op text, args jsonb, actor text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  result jsonb;
  target_id uuid := (args->>'id')::uuid;
  ids uuid[];
  item record;
  start_time timestamptz;
  days int;
  skip_rows int := greatest(0,(args->>'page')::int)*25;
begin
  case op
  when 'dashboard' then
    select jsonb_build_object(
      'accounts',(select count(*) from auth.users),
      'newPlayers',(select count(*) from auth.users where created_at>=now()-interval '24 hours'),
      'saves',count(*),'recent',count(*) filter(where updated_at>=now()-interval '24 hours'),
      'highest',max(case when snapshot->>'clear' ~ '^[0-9]{1,6}$' then (snapshot->>'clear')::int end),
      'sent',(select count(*) from public.gm_mail),
      'claims',(select count(*) from public.gm_claims)
    ) into result from public.player_saves;
  when 'players' then
    select jsonb_agg(t) into result from (
      select u.id,split_part(u.email,'@',1) as username,s.updated_at,
        s.snapshot->'clear' as floor,s.snapshot->'gems' as gems,s.snapshot->'gold' as gold
      from auth.users u left join public.player_saves s on s.user_id=u.id
      where coalesce(args->>'q','')='' or strpos(lower(split_part(u.email,'@',1)),lower(args->>'q'))>0
        or strpos(u.id::text,lower(args->>'q'))>0
      order by s.updated_at desc nulls last,u.id limit 26 offset skip_rows
    ) t;
  when 'player' then
    select jsonb_build_object('id',u.id,'username',split_part(u.email,'@',1),'created',u.created_at,
      'updated',s.updated_at,'revision',s.revision,'save',s.snapshot)
    into result from auth.users u left join public.player_saves s on s.user_id=u.id where u.id=target_id;
    if result is null then raise exception 'Player unavailable'; end if;
  when 'history' then
    select jsonb_agg(t) into result from (
      select m.*,(select count(*) from public.gm_claims c where c.mail_id=m.id) as claims,
        (select claimed_at from public.gm_claims c where c.mail_id=m.id and c.player_id=target_id) as claimed
      from public.gm_mail m where target_id is null or target_id=any(m.recipients)
        or (m.recipients is null and m.sent_at>=(select created_at from auth.users where id=target_id))
      order by m.sent_at desc,m.id limit 26 offset skip_rows
    ) t;
  when 'claims' then
    select jsonb_agg(t) into result from (
      select c.player_id,split_part(u.email,'@',1) as username,c.claimed_at
      from public.gm_claims c join auth.users u on u.id=c.player_id where c.mail_id=target_id
      order by c.claimed_at desc,c.player_id limit 26 offset skip_rows
    ) t;
  when 'logs' then
    select jsonb_agg(t) into result from (
      select * from public.gm_logs order by id desc limit 26 offset skip_rows
    ) t;
  when 'send' then
    if args->>'audience'='selected' then
      select array_agg(distinct value::uuid) into ids from jsonb_array_elements_text(args->'ids');
      if coalesce(cardinality(ids),0) not between 1 and 100 or
        (select count(*) from auth.users where id=any(ids))<>cardinality(ids)
        then raise exception 'Invalid recipients'; end if;
    elsif args->>'audience' is distinct from 'all' or args->>'confirm' is distinct from 'BROADCAST'
      then raise exception 'Invalid audience'; end if;
    days:=(args->>'days')::int;
    if days is null or days not between 1 and 90 then raise exception 'Invalid expiry'; end if;
    start_time:=greatest(now(),(args->>'start')::timestamptz);
    for item in select * from jsonb_each(args->'rewards') loop
      if item.key not in ('gold','gems','tonic','ore','stone','tomes','shards','cores','acorns','tusks','fangs','frost','ember','herbs','less','half','full')
        or jsonb_typeof(item.value)<>'number' or item.value::text !~ '^[1-9][0-9]{0,6}$'
        then raise exception 'Invalid reward'; end if;
    end loop;
    insert into public.gm_mail(id,sender,subject,body,rewards,recipients,starts_at,expires_at)
      values(target_id,args->>'sender',args->>'subject',args->>'body',args->'rewards',ids,start_time,start_time+days*interval '24 hours')
      on conflict(id) do nothing;
    if not found then return '{"duplicate":true}'; end if;
    result:=jsonb_build_object('id',target_id);
  when 'cancel' then
    update public.gm_mail set cancelled_at=now() where id=target_id and cancelled_at is null and expires_at>now();
    if not found then raise exception 'Mail unavailable'; end if;
    result:='true';
  else raise exception 'Unknown action';
  end case;
  if op in ('send','cancel','player') then
    insert into public.gm_logs(operator,action,target) values(actor,op,target_id);
  end if;
  return coalesce(result,'[]');
end $$;

create function public.spire_inbox() returns jsonb
language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(t order by t.claimed nulls first,t.starts_at desc),'[]') from (
    select m.id,m.subject,m.sender,m.body,m.rewards,m.starts_at,m.expires_at,c.claimed_at as claimed
    from public.gm_mail m join auth.users u on u.id=auth.uid()
    left join public.gm_claims c on c.mail_id=m.id and c.player_id=u.id
    where (u.id=any(m.recipients) or (m.recipients is null and u.created_at<=m.sent_at))
      and m.starts_at<=now() and m.expires_at>now() and (m.cancelled_at is null or c.claimed_at is not null)
  ) t;
$$;

create function public.spire_claim(ids uuid[], expected bigint, player uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  state jsonb;
  m record;
  item record;
  total jsonb:='{}';
  taken uuid[]:='{}';
begin
  if player is null or player is distinct from auth.uid() then raise exception 'Invalid session'; end if;
  select snapshot into state from public.player_saves where user_id=player and revision=expected for update;
  if not found then raise exception 'Save conflict'; end if;
  for m in select a.id,a.rewards from public.gm_mail a
    where a.id=any(ids) and a.starts_at<=now() and a.expires_at>now() and a.cancelled_at is null
      and (player=any(a.recipients) or (a.recipients is null and a.sent_at>=(select created_at from auth.users where id=player)))
    order by a.id for share
  loop
    insert into public.gm_claims(mail_id,player_id) values(m.id,player) on conflict do nothing;
    if found then
      taken:=array_append(taken,m.id);
      for item in select * from jsonb_each_text(m.rewards) loop
        total:=jsonb_set(total,array[item.key],to_jsonb(coalesce((total->>item.key)::bigint,0)+item.value::bigint));
      end loop;
    end if;
  end loop;
  if cardinality(taken)>0 then
    for item in select * from jsonb_each_text(total) loop
      state:=jsonb_set(state,array[item.key],to_jsonb(coalesce((state->>item.key)::bigint,0)+item.value::bigint));
    end loop;
    expected:=expected+1;
    update public.player_saves set snapshot=state,revision=expected where user_id=player;
  end if;
  return jsonb_build_object('revision',expected,'taken',taken,'rewards',total);
end $$;
revoke all on function public.gm_console(text,jsonb,text),public.spire_inbox(),public.spire_claim(uuid[],bigint,uuid)
  from public,anon,authenticated,service_role;
grant execute on function public.gm_console(text,jsonb,text) to service_role;
grant execute on function public.spire_inbox(),public.spire_claim(uuid[],bigint,uuid) to authenticated;
notify pgrst,'reload schema';
commit;
