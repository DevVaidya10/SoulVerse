-- Upgrade the original function without exposing its underlying tables.
begin;
create index soul_members_by_person on soul_private.members(person);
create index soul_rooms_by_host on soul_private.circles(host);
alter table soul_private.members add column sealed boolean not null default false;
update soul_private.members m set sealed=true where exists(select from soul_private.picks p where p.circle=m.circle and p.actor=m.person);
create function soul_private.seal_once() returns trigger language plpgsql set search_path='' as $seal$
begin
 update soul_private.members set sealed=true where person=new.actor and circle=new.circle and not sealed;
 if not found then return null; end if;
 return new;
end $seal$;
revoke all on function soul_private.seal_once() from public,anon,authenticated;
create trigger seal_once before insert on soul_private.picks for each row execute function soul_private.seal_once();
alter function public.soul_circle(text,uuid,uuid,text,uuid,boolean) set schema soul_private;
revoke all on function soul_private.soul_circle(text,uuid,uuid,text,uuid,boolean) from authenticated,anon,public;
create function public.soul_circle(command text, room uuid default null, ticket uuid default null,
 nickname text default null, chosen uuid default null, consent boolean default false)
 returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); result jsonb; count_hits int;
begin
 if command='rooms' then
 if me is null or not exists(select from auth.users where id=me and email_confirmed_at is not null)
 then return '{"error":"verification required"}'; end if;
 insert into soul_private.throttle as t values(me,now(),1)
 on conflict(person) do update set
 hits=case when t.since<=now()-interval '1 minute' then 1 else t.hits+1 end,
 since=case when t.since<=now()-interval '1 minute' then now() else t.since end
 returning hits into count_hits;
 if count_hits>30 then return '{"error":"slow down"}'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('room',c.id,'alias',m.alias,
 'host',c.host=me,'sealed',m.sealed)
 order by c.expires desc),'[]') into result
 from soul_private.members m join soul_private.circles c on c.id=m.circle
 where m.person=me and c.expires>now();
 return result;
 end if;
 return soul_private.soul_circle(command,room,ticket,nickname,chosen,consent);
end $$;
revoke all on function public.soul_circle(text,uuid,uuid,text,uuid,boolean) from public,anon,authenticated;
grant execute on function public.soul_circle(text,uuid,uuid,text,uuid,boolean) to authenticated;
commit;