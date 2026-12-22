-- Run after leaderboard.sql as the same project owner in Supabase SQL Editor.
begin;
create extension if not exists pg_cron;
select cron.schedule('skybound-hall-refresh','*/15 * * * *','select spire_hall.refresh();');
commit;
select jobname,schedule,active from cron.job where jobname='skybound-hall-refresh';
