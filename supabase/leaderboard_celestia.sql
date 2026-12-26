-- Existing Hall of Fame installations after leaderboard_ice_dragon.sql.
-- Reuse the existing triggers, grants and refresh schedule.
begin;
create or replace function spire_hall.record_save(uid uuid, s jsonb) returns void
language plpgsql set search_path='' as $$
declare
  collection_size int;
  team jsonb:=s->'hall';
  h jsonb;
  score int:=0;
  seen int[]:='{}';
  slot int;
  hero text;
  tower int:=case when s->>'clear' ~ '^(0|[1-9][0-9]?|100)$' then (s->>'clear')::int else 0 end;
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
-- Recover clears missed by the F60 trigger without changing other scores.
-- The last server save is the closest available timestamp for missed clears.
insert into spire_hall.records as r(player,floor,floor_at)
  select user_id,(snapshot->>'clear')::int,updated_at
  from public.player_saves
  where snapshot->>'clear' ~ '^(6[1-9]|[7-9][0-9]|100)$'
on conflict(player) do update set floor=excluded.floor,floor_at=excluded.floor_at
  where excluded.floor>r.floor;

select spire_hall.refresh();
commit;
