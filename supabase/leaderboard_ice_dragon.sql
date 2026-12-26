-- Run after leaderboard.sql, as the same owner. Safe to rerun.
-- Times are integer hundredths of a second. No changes to player saves or cron.
begin;
alter table spire_hall.records
  add column if not exists dragon int,
  add column if not exists dragon_at timestamptz,
  add column if not exists dragon_teams jsonb,
  add column if not exists dragon_builds jsonb;
alter table spire_hall.board
  add column if not exists dragon int,
  add column if not exists dragon_rank bigint,
  add column if not exists dragon_teams jsonb,
  add column if not exists dragon_builds jsonb;
create index if not exists hall_dragon on spire_hall.board(dragon_rank);

-- Publish only the card identifiers and levels captured with the record.
create or replace function spire_hall.clean_dragon_teams(teams jsonb)
returns jsonb language plpgsql immutable strict set search_path='' as $$
declare team jsonb; hero jsonb; cards jsonb; result jsonb:='[]';
begin
  if jsonb_typeof(teams)<>'array' then return null; end if;
  if jsonb_array_length(teams)<>2 then return null; end if;
  for team in select value from jsonb_array_elements(teams) loop
    if jsonb_typeof(team)<>'array' then return null; end if;
    if jsonb_array_length(team) not between 1 and 5 then return null; end if;
    cards:='[]';
    for hero in select value from jsonb_array_elements(team) loop
      if coalesce(hero->>'id','') !~ '^[a-z0-9-]{1,40}$'
        or coalesce(hero->>'level','') !~ '^[1-9][0-9]{0,2}$' then return null; end if;
      cards:=cards || jsonb_build_object('id',hero->>'id','level',(hero->>'level')::int);
    end loop;
    result:=result || jsonb_build_array(cards);
  end loop;
  return result;
end $$;
revoke all on function spire_hall.clean_dragon_teams(jsonb) from public,anon,authenticated,service_role;

-- Called only for a valid pair of card lists. Keep the public profile fields only.
create or replace function spire_hall.dragon_builds(teams jsonb)
returns jsonb language plpgsql immutable strict set search_path='' as $$
declare
  team jsonb; h jsonb; g jsonb; gear jsonb; heroes jsonb; result jsonb:='[]';
  battle jsonb; skills jsonb;
begin
  if octet_length(teams::text)>65536 then return null; end if;
  for team in select value from jsonb_array_elements(teams) loop
    heroes:='[]';
    for h in select value from jsonb_array_elements(team) loop
      if coalesce(h->>'slot','') !~ '^[0-5]$' or coalesce(h->>'power','') !~ '^[1-9][0-9]{0,7}$'
        or coalesce(h->>'ascension','') !~ '^[0-9]{1,2}$' or coalesce(h->>'resonance','') !~ '^[0-9]{1,3}$'
        or jsonb_typeof(h->'gear') is distinct from 'array'
        or jsonb_typeof(h->'skills') is distinct from 'object'
        or jsonb_typeof(h->'battle') is distinct from 'object' then return null; end if;
      if jsonb_array_length(h->'gear')>8 then return null; end if;
      select jsonb_object_agg(key,value) into battle from jsonb_each(h->'battle')
        where key in ('hp','maxMp','physicalAtk','magicAtk','healingPower','physicalDef','magicDef','criticalRate')
          and jsonb_typeof(value)='number';
      select jsonb_object_agg(key,value) into skills from jsonb_each(h->'skills')
        where key in ('active','ultimate','passive') and jsonb_typeof(value)='number';
      if battle is null or skills is null then return null; end if;
      gear:='[]';
      for g in select value from jsonb_array_elements(h->'gear') loop
        if coalesce(g->>'slot','') !~ '^[0-7]$' or coalesce(g->>'rarity','') not in ('Normal','Rare','Epic','Unique')
          then return null; end if;
        gear:=gear || jsonb_build_object('slot',(g->>'slot')::int,'role',left(g->>'role',20),
          'setId',left(g->>'setId',40),'rarity',g->>'rarity','stats',left(g->>'stats',256));
      end loop;
      heroes:=heroes || jsonb_build_object('id',h->>'id','level',(h->>'level')::int,
        'slot',(h->>'slot')::int,'power',(h->>'power')::int,'ascension',(h->>'ascension')::int,
        'resonance',(h->>'resonance')::int,'gear',gear,'battle',battle,'skills',skills);
    end loop;
    result:=result || jsonb_build_array(heroes);
  end loop;
  return result;
end $$;
revoke all on function spire_hall.dragon_builds(jsonb) from public,anon,authenticated,service_role;

create or replace function spire_hall.record_dragon(uid uuid, s jsonb, achieved timestamptz)
returns void language plpgsql set search_path='' as $$
declare cs int; cards jsonb; builds jsonb;
begin
  -- Two mandatory 3s wave breaks, 120s defense and 180s hunt limits.
  if s->>'clear' ~ '^([6-9][0-9]|100)$' and jsonb_typeof(s->'dragonBestCs')='number'
     and s->>'dragonBestCs' ~ '^[0-9]{3,5}$' then
    cs:=(s->>'dragonBestCs')::int;
    if cs between 602 and 30000 then
      if not exists (select 1 from spire_hall.records where player=uid and
        (dragon is null or dragon>cs or (dragon=cs and dragon_builds is null and s ? 'dragonTeams')))
        then return; end if;
      cards:=spire_hall.clean_dragon_teams(s->'dragonTeams');
      if cards is not null then builds:=spire_hall.dragon_builds(s->'dragonTeams'); end if;
      update spire_hall.records set dragon=cs,
        dragon_at=case when dragon=cs then dragon_at else achieved end,
        dragon_teams=cards,dragon_builds=builds
        where player=uid and (dragon is null or dragon>cs
          or (dragon=cs and dragon_teams is null and cards is not null)
          or (dragon=cs and dragon_builds is null and builds is not null));
    end if;
  end if;
end $$;
revoke all on function spire_hall.record_dragon(uuid,jsonb,timestamptz) from public,anon,authenticated,service_role;

create or replace function spire_hall.on_save() returns trigger language plpgsql security definer set search_path='' as $$
begin
  perform spire_hall.record_save(new.user_id,new.snapshot);
  perform spire_hall.record_dragon(new.user_id,new.snapshot,clock_timestamp());
  return new;
end $$;

-- For saves made before migration, use the last server save timestamp.
select count(spire_hall.record_dragon(user_id,snapshot,updated_at))
  from public.player_saves where snapshot ? 'dragonBestCs';

create or replace function spire_hall.refresh() returns void language plpgsql set search_path='' as $$
begin
  -- Serialize scheduled and manual refreshes, then publish all four lists together.
  update spire_hall.clock set refreshed=now();
  delete from spire_hall.board b where not exists (
    select 1 from spire_hall.records r join auth.users u on u.id=r.player
    where r.player=b.player and not hidden and u.email ~* '^[a-z0-9_]{3,20}@skybound[.]invalid$');
  insert into spire_hall.board as b
    select player,lower(split_part(u.email,'@',1)),power,floor,pulls,party,level,
      case when power>0 then row_number() over(order by power desc,power_at,player) end,
      case when floor>0 then row_number() over(order by floor desc,floor_at,player) end,
      case when pulls>0 then row_number() over(order by pulls desc,pulls_at,player) end,
      dragon,case when dragon is not null then row_number() over(order by dragon asc nulls last,dragon_at,player) end,dragon_teams,dragon_builds
    from spire_hall.records r join auth.users u on u.id=r.player
    where not hidden and u.email ~* '^[a-z0-9_]{3,20}@skybound[.]invalid$'
  on conflict(player) do update set username=excluded.username,power=excluded.power,
    floor=excluded.floor,pulls=excluded.pulls,party=excluded.party,level=excluded.level,
    power_rank=excluded.power_rank,floor_rank=excluded.floor_rank,pulls_rank=excluded.pulls_rank,
    dragon=excluded.dragon,dragon_rank=excluded.dragon_rank,dragon_teams=excluded.dragon_teams,dragon_builds=excluded.dragon_builds
  where b is distinct from excluded;
end $$;
select spire_hall.refresh();

create or replace function public.spire_ranking(category text, batch int default 0, profile text default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
  if category is null or category not in ('power','floor','pulls','dragon') or batch is null or batch not between 0 and 4 then raise exception 'Invalid page';end if;
  if profile is not null then
    select jsonb_build_object('username',b.username,'portrait',r.portrait,'photo',encode(p.avatar,'base64'),
      'owned',r.owned,'level',b.level,'power',b.power,'floor',b.floor,'pulls',b.pulls,'dragon',b.dragon,'dragonTeams',b.dragon_teams,
      'dragonBuilds',case when category='dragon' then b.dragon_builds end,'party',b.party)
      into result from spire_hall.board b join spire_hall.records r using(player)
      left join spire_hall.photos p using(player)
      where b.username=profile and not r.hidden and
        (b.player=auth.uid() or least(power_rank,floor_rank,pulls_rank,dragon_rank)<=100);
    return result;
  end if;
  with ranks as (
    select b.player,b.username,b.party,b.dragon_teams,case category when 'power' then b.power_rank when 'floor' then b.floor_rank when 'dragon' then b.dragon_rank else b.pulls_rank end as place,
      case category when 'power' then b.power when 'floor' then b.floor when 'dragon' then b.dragon else b.pulls end as score
    from spire_hall.board b
  )
  select jsonb_build_object('updated',(select refreshed from spire_hall.clock),
    'more',batch<4 and coalesce(bool_or(place=20*batch+21),false),
    'rows',coalesce(jsonb_agg(jsonb_build_object('username',q.username,'place',place,'score',score,'owned',r.owned,
      'dragonTeams',case when category='dragon' then q.dragon_teams end,
      'party',case when category='power' then (
        select jsonb_agg(jsonb_build_object('id',hero->>'id','level',hero->'level') order by pos)
        from jsonb_array_elements(q.party) with ordinality as heroes(hero,pos)
      ) end,
      'mine',coalesce(q.player=auth.uid(),false),'portrait',r.portrait,'photo',encode(p.thumb,'base64'))
      order by place) filter(where place<=20*batch+20 or q.player=auth.uid()),'[]')) into result
    from ranks q join spire_hall.records r using(player) left join spire_hall.photos p using(player)
    where not r.hidden and place is not null and (place between 20*batch+1 and 20*batch+21 or q.player=auth.uid());
  return result;
end $$;

create or replace function public.gm_hall(op text,args jsonb,actor text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid:=(args->>'id')::uuid; result jsonb;
begin
  if op='refreshHall' then
    perform spire_hall.refresh();
    uid:='00000000-0000-0000-0000-000000000000';
  elsif op in ('hideRank','showRank') then
    update spire_hall.records set hidden=(op='hideRank') where player=uid;
    if not found then raise exception 'Missing player';end if;
    perform spire_hall.refresh();
  elsif op in ('blockPhoto','allowPhoto','removePhoto') then
    insert into spire_hall.photos(player) values(uid) on conflict do nothing;
    update spire_hall.photos set avatar=null,thumb=null,
      blocked=case when op='removePhoto' then blocked else op='blockPhoto' end where player=uid;
  elsif op='hall' then
    select coalesce(jsonb_agg(t),'[]') into result from (
      select r.player as id,split_part(u.email,'@',1) as username,r.hidden,p.blocked,r.portrait,
        encode(case when uid is null then p.thumb else p.avatar end,'base64') as photo,
        b.power_rank,b.floor_rank,b.pulls_rank,b.dragon_rank,b.dragon,b.power,b.floor,b.pulls,
        case when uid is not null then b.party end as party
      from spire_hall.records r join auth.users u on u.id=r.player
      left join spire_hall.board b using(player) left join spire_hall.photos p using(player)
      where (uid is null or r.player=uid) and (args->>'category'<>'photos' or p.avatar is not null or p.blocked)
        and strpos(lower(split_part(u.email,'@',1)),lower(coalesce(args->>'q','')))>0
      order by case args->>'category' when 'floor' then floor_rank when 'pulls' then pulls_rank
        when 'dragon' then dragon_rank when 'power' then power_rank end nulls last,r.player
      limit 26 offset greatest(0,(args->>'page')::int)*25
    ) t;
    return result;
  else raise exception 'Unknown action';end if;
  insert into public.gm_logs(operator,action,target) values(actor,op,uid);
  return 'true';
end $$;
-- CREATE OR REPLACE preserves the existing RPC grants.
notify pgrst,'reload schema';
commit;
