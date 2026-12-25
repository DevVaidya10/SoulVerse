begin;
create schema soul_private;
revoke all on schema soul_private from public, anon, authenticated;

create table soul_private.circles (
 id uuid primary key default gen_random_uuid(),
 host uuid not null references auth.users on delete cascade,
 expires timestamptz not null default now()+interval '7 days'
);
create table soul_private.invites (
 token uuid primary key default gen_random_uuid(),
 circle uuid not null references soul_private.circles on delete cascade,
 expires timestamptz not null default now()+interval '1 day'
);
create table soul_private.members (
 circle uuid references soul_private.circles on delete cascade,
 person uuid references auth.users on delete cascade,
 alias text not null check(length(alias) between 1 and 30),
 tag uuid not null default gen_random_uuid(),
 primary key(circle,person), unique(circle,alias), unique(circle,tag)
);
create table soul_private.picks (
 circle uuid, actor uuid, target uuid not null, primary key(circle,actor),
 check(actor<>target),
 foreign key(circle,actor) references soul_private.members on delete cascade,
 foreign key(circle,target) references soul_private.members on delete cascade
);
create table soul_private.blocks (
 circle uuid, actor uuid, target uuid, primary key(circle,actor,target),
 check(actor<>target),
 foreign key(circle,actor) references soul_private.members on delete cascade,
 foreign key(circle,target) references soul_private.members on delete cascade
);
create table soul_private.throttle (
 person uuid primary key references auth.users on delete cascade,
 since timestamptz not null, hits int not null
);
alter table soul_private.circles enable row level security;
alter table soul_private.invites enable row level security;
alter table soul_private.members enable row level security;
alter table soul_private.picks enable row level security;
alter table soul_private.blocks enable row level security;
alter table soul_private.throttle enable row level security;
revoke all on all tables in schema soul_private from public,anon,authenticated;

-- All caller-visible identities are random per circle. No raw vote queries.
create function public.soul_circle(command text, room uuid default null,
 ticket uuid default null, nickname text default null, chosen uuid default null,
 consent boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
 me uuid:=auth.uid(); gid uuid:=room; other_person uuid; owner_id uuid;
 count_hits int; result jsonb; token_id uuid;
begin
 if me is null or not exists(select from auth.users where id=me and email_confirmed_at is not null)
 then return '{"error":"verification required"}'; end if;
 insert into soul_private.throttle as t values(me,now(),1)
 on conflict(person) do update set
 hits=case when t.since<=now()-interval '1 minute' then 1 else t.hits+1 end,
 since=case when t.since<=now()-interval '1 minute' then now() else t.since end
 returning hits into count_hits;
 if count_hits>30 then return '{"error":"slow down"}'; end if;
 if command='erase' then
 delete from soul_private.circles where host=me;
 delete from soul_private.members where person=me;
 return '{"ok":true}';
 end if;
 begin
 if command in ('create','join') then
 if consent is not true or nickname is null or length(trim(nickname)) not between 1 and 30
 or nickname ~ '[[:cntrl:]]' then return '{"error":"check consent and alias"}'; end if;
 if command='create' then
 insert into soul_private.circles(host) values(me) returning id into gid;
 else
 select circle into gid from soul_private.invites where token=ticket and expires>now();
 end if;
 end if;
 select host into owner_id from soul_private.circles where id=gid and expires>now() for update;
 if not found then return '{"error":"unavailable"}'; end if;
 if command in ('create','join') then
 if command='join' then
 delete from soul_private.invites where token=ticket and circle=gid and expires>now();
 if not found then return '{"error":"unavailable"}'; end if;
 end if;
 insert into soul_private.members(circle,person,alias) values(gid,me,trim(nickname));
 return jsonb_build_object('room',gid);
 end if;
 if not exists(select from soul_private.members where circle=gid and person=me)
 then return '{"error":"unavailable"}'; end if;
 if command='invite' and owner_id=me then
 insert into soul_private.invites(circle) values(gid) returning token into token_id;
 return jsonb_build_object('ticket',token_id);
 elsif command='leave' then
 if owner_id=me then delete from soul_private.circles where id=gid;
 else delete from soul_private.members where circle=gid and person=me; end if;
 return '{"ok":true}';
 elsif command='members' then
 select coalesce(jsonb_agg(jsonb_build_object('alias',alias,'tag',tag)),'[]') into result
 from soul_private.members m where circle=gid and person<>me
 and not exists(select from soul_private.blocks where circle=gid and actor=me and target=m.person);
 return result;
 elsif command in ('pick','block') then
 select person into other_person from soul_private.members where circle=gid and tag=chosen and person<>me;
 if not found then return '{"error":"unavailable"}'; end if;
 if command='block' then
 insert into soul_private.blocks values(gid,me,other_person) on conflict do nothing;
 delete from soul_private.picks where circle=gid and actor=me and target=other_person;
 else
 -- One sealed choice per membership prevents cycling through the list.
 insert into soul_private.picks values(gid,me,other_person) on conflict do nothing;
 end if;
 return '{"ok":true}';
 elsif command='match' then
 select jsonb_build_object('alias',m.alias,'tag',m.tag) into result
 from soul_private.picks a join soul_private.picks b
 on b.circle=a.circle and b.actor=a.target and b.target=a.actor
 join soul_private.members m on m.circle=a.circle and m.person=a.target
 where a.circle=gid and a.actor=me and not exists(
 select from soul_private.blocks where circle=gid and
 ((actor=me and target=a.target) or (actor=a.target and target=me)));
 return jsonb_build_object('match',result);
 end if;
 return '{"error":"unavailable"}';
 exception when integrity_constraint_violation then return '{"error":"unavailable"}';
 end;
end $$;
revoke all on function public.soul_circle(text,uuid,uuid,text,uuid,boolean) from public,anon,authenticated;
grant execute on function public.soul_circle(text,uuid,uuid,text,uuid,boolean) to authenticated;
commit;