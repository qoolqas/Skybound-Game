-- Run once after gm_panel.sql. No edits to existing player saves.
begin;
create schema spire_hall;
revoke all on schema spire_hall from public,anon,authenticated,service_role;
create table spire_hall.records (
  player uuid primary key references auth.users(id) on delete cascade,
  portrait text, owned int, level int, power int default 0, floor int default 0, pulls int default 0,
  party jsonb, power_at timestamptz, floor_at timestamptz, pulls_at timestamptz,
  hidden boolean not null default false
);
create table spire_hall.photos (
  player uuid primary key references auth.users(id) on delete cascade,
  avatar bytea, thumb bytea, changed timestamptz, blocked boolean not null default false
);
create table spire_hall.board (
  player uuid primary key references spire_hall.records(player) on delete cascade,
  username text, power int, floor int, pulls int, party jsonb, level int,
  power_rank bigint, floor_rank bigint, pulls_rank bigint
);
create index hall_power on spire_hall.board(power_rank);
create index hall_floor on spire_hall.board(floor_rank);
create index hall_pulls on spire_hall.board(pulls_rank);
create index hall_user on spire_hall.board(username);
create table spire_hall.clock (singleton boolean primary key default true check(singleton), refreshed timestamptz);
insert into spire_hall.clock default values;

-- Ignore invalid scores without blocking normal saves. Only Party 1 is eligible.
create function spire_hall.record_save(uid uuid, s jsonb) returns void
language plpgsql set search_path='' as $$
declare
  collection_size int;
  team jsonb:=s->'hall';
  h jsonb;
  score int:=0;
  seen int[]:='{}';
  slot int;
  hero text;
  tower int:=case when s->>'clear' ~ '^([0-9]|[1-6][0-9]|70)$' then (s->>'clear')::int else 0 end;
  summons int:=case when s#>>'{journal,total,summons}' ~ '^[0-9]{1,9}$' then (s#>>'{journal,total,summons}')::int else 0 end;
  lvl int:=case when s->>'xp' ~ '^[0-9]{1,9}$' then 1+(s->>'xp')::int/100 else 1 end;
begin
  select count(distinct item->>'heroDefinitionId') into collection_size
    from jsonb_each(case when jsonb_typeof(s->'heroes')='object' then s->'heroes' else '{}'::jsonb end) as heroes(id,item);
  if jsonb_typeof(team)='array' and pg_column_size(team)<16000 then
    if jsonb_array_length(team) between 1 and 5 then
      for h in select value from jsonb_array_elements(team) loop
        slot:=case when h->>'slot' ~ '^[0-5]$' then (h->>'slot')::int end;
        hero:=s->'parties'->0->>slot;
        if slot is null or slot=any(seen) or hero is null
          or (s->'heroes'->hero->>'heroDefinitionId') is distinct from (h->>'id')
          or (s->'heroes'->hero->>'level') is distinct from (h->>'level')
          or coalesce(h->>'id','') !~ '^[a-z0-9-]{1,40}$'
          or coalesce(h->>'level','') !~ '^[1-9][0-9]{0,2}$'
          or coalesce(h->>'power','') !~ '^[1-9][0-9]{0,6}$'
          or jsonb_typeof(h->'gear') is distinct from 'array'
          or s->'parties'->0->>slot in (select s->'parties'->0->>i from unnest(seen) i)
        then score:=0;exit;end if;
        seen:=array_append(seen,slot);
        score:=score+(h->>'power')::int;
      end loop;
    end if;
  end if;
  insert into spire_hall.records as r(player,owned,portrait,level,power,floor,pulls,party,power_at,floor_at,pulls_at)
    values(uid,collection_size,left(s->'heroes'->(s->>'avatar')->>'heroDefinitionId',40),lvl,score,tower,summons,
      case when score>0 then team end,now(),now(),now())
  on conflict(player) do update set
    portrait=excluded.portrait,owned=collection_size,level=lvl,
    party=case when score>=r.power and score>0 then team else r.party end,
    power_at=case when score>r.power then now() else r.power_at end,
    floor_at=case when tower>r.floor then now() else r.floor_at end,
    pulls_at=case when summons>r.pulls then now() else r.pulls_at end,
    power=greatest(score,r.power),floor=greatest(tower,r.floor),pulls=greatest(summons,r.pulls)
  where r.owned is distinct from collection_size or r.portrait is distinct from excluded.portrait or r.level<>lvl or score>r.power
    or tower>r.floor or summons>r.pulls or (score=r.power and score>0 and r.party is distinct from team);
end $$;
create function spire_hall.on_save() returns trigger language plpgsql security definer set search_path='' as $$
begin
  perform spire_hall.record_save(new.user_id,new.snapshot);
  return new;
end $$;
create trigger spire_hall_save after insert or update of snapshot on public.player_saves
  for each row execute function spire_hall.on_save();
do $$ declare r record; begin
  for r in select user_id,snapshot from public.player_saves loop
    perform spire_hall.record_save(r.user_id,r.snapshot);
  end loop;
end $$;

create function spire_hall.refresh() returns void language plpgsql set search_path='' as $$
begin
  -- Serialize scheduled and manual refreshes, then publish all three lists together.
  update spire_hall.clock set refreshed=now();
  delete from spire_hall.board b where not exists (
    select 1 from spire_hall.records r join auth.users u on u.id=r.player
    where r.player=b.player and not hidden and u.email ~* '^[a-z0-9_]{3,20}@skybound[.]invalid$');
  insert into spire_hall.board as b
    select player,lower(split_part(u.email,'@',1)),power,floor,pulls,party,level,
      case when power>0 then row_number() over(order by power desc,power_at,player) end,
      case when floor>0 then row_number() over(order by floor desc,floor_at,player) end,
      case when pulls>0 then row_number() over(order by pulls desc,pulls_at,player) end
    from spire_hall.records r join auth.users u on u.id=r.player
    where not hidden and u.email ~* '^[a-z0-9_]{3,20}@skybound[.]invalid$'
  on conflict(player) do update set username=excluded.username,power=excluded.power,
    floor=excluded.floor,pulls=excluded.pulls,party=excluded.party,level=excluded.level,
    power_rank=excluded.power_rank,floor_rank=excluded.floor_rank,pulls_rank=excluded.pulls_rank
  where b is distinct from excluded;
end $$;
select spire_hall.refresh();

-- Private avatar storage. Only compressed 256px and 64px square WebP images.
create function spire_hall.webp(encoded text, edge int, max_bytes int) returns bytea
language plpgsql immutable set search_path='' as $$
declare img bytea;
begin
  if length(encoded)>max_bytes*2 then raise exception 'Image too large';end if;
  img:=decode(encoded,'base64');
  if img is null or length(img) not between 30 and max_bytes
    or substr(img,1,4)<>'RIFF'::bytea or substr(img,9,8)<>'WEBPVP8 '::bytea
    or substr(img,24,3)<>decode('9d012a','hex')
    or get_byte(img,26)+256*get_byte(img,27)<>edge
    or get_byte(img,28)+256*get_byte(img,29)<>edge
    then raise exception 'Invalid avatar';end if;
  return img;
end $$;
create function public.spire_photo(mode text, avatar_data text default null, thumb_data text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); photo spire_hall.photos;
begin
  if uid is null then raise exception 'Login required';end if;
  if mode in ('upload','remove') then
    insert into spire_hall.photos(player) values(uid) on conflict do nothing;
    select * into photo from spire_hall.photos where player=uid for update;
    if mode='upload' then
      if photo.blocked then raise exception 'Uploads disabled';end if;
      if photo.changed>now()-interval '5 minutes' then raise exception 'Wait five minutes';end if;
      update spire_hall.photos set avatar=spire_hall.webp(avatar_data,256,40960),
        thumb=spire_hall.webp(thumb_data,64,5120),changed=now() where player=uid;
    else
      update spire_hall.photos set avatar=null,thumb=null where player=uid;
    end if;
  end if;
  select * into photo from spire_hall.photos where player=uid;
  return jsonb_build_object('photo',encode(photo.avatar,'base64'),'blocked',coalesce(photo.blocked,false));
end $$;

create function public.spire_ranking(category text, batch int default 0, profile text default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
  if category is null or category not in ('power','floor','pulls') or batch is null or batch not between 0 and 4 then raise exception 'Invalid page';end if;
  if profile is not null then
    select jsonb_build_object('username',b.username,'portrait',r.portrait,'photo',encode(p.avatar,'base64'),
      'owned',r.owned,'level',b.level,'power',b.power,'floor',b.floor,'pulls',b.pulls,'party',b.party)
      into result from spire_hall.board b join spire_hall.records r using(player)
      left join spire_hall.photos p using(player)
      where b.username=profile and not r.hidden and
        (b.player=auth.uid() or least(power_rank,floor_rank,pulls_rank)<=100);
    return result;
  end if;
  with ranks as (
    select b.player,b.username,b.party,case category when 'power' then b.power_rank when 'floor' then b.floor_rank else b.pulls_rank end as place,
      case category when 'power' then b.power when 'floor' then b.floor else b.pulls end as score
    from spire_hall.board b
  )
  select jsonb_build_object('updated',(select refreshed from spire_hall.clock),
    'more',batch<4 and coalesce(bool_or(place=20*batch+21),false),
    'rows',coalesce(jsonb_agg(jsonb_build_object('username',q.username,'place',place,'score',score,'owned',r.owned,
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

create function public.gm_hall(op text,args jsonb,actor text) returns jsonb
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
        b.power_rank,b.floor_rank,b.pulls_rank,b.power,b.floor,b.pulls,
        case when uid is not null then b.party end as party
      from spire_hall.records r join auth.users u on u.id=r.player
      left join spire_hall.board b using(player) left join spire_hall.photos p using(player)
      where (uid is null or r.player=uid) and (args->>'category'<>'photos' or p.avatar is not null or p.blocked)
        and strpos(lower(split_part(u.email,'@',1)),lower(coalesce(args->>'q','')))>0
      order by case args->>'category' when 'floor' then floor_rank when 'pulls' then pulls_rank
        when 'power' then power_rank end nulls last,r.player
      limit 26 offset greatest(0,(args->>'page')::int)*25
    ) t;
    return result;
  else raise exception 'Unknown action';end if;
  insert into public.gm_logs(operator,action,target) values(actor,op,uid);
  return 'true';
end $$;
revoke all on all functions in schema spire_hall from public,anon,authenticated,service_role;
revoke all on function public.spire_photo(text,text,text),public.spire_ranking(text,int,text),public.gm_hall(text,jsonb,text)
  from public,anon,authenticated,service_role;
grant execute on function public.spire_photo(text,text,text) to authenticated;
grant execute on function public.spire_ranking(text,int,text) to anon,authenticated;
grant execute on function public.gm_hall(text,jsonb,text) to service_role;
notify pgrst,'reload schema';
commit;
