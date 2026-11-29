create extension if not exists pgcrypto;

create type token_status as enum
  ('waiting','called','in_consultation','completed','no_show','cancelled');
create type staff_role as enum ('receptionist','doctor','nurse','admin');

create function ist_today() returns date language sql stable as $$
  select (now() at time zone 'Asia/Kolkata')::date $$;

create table hospitals (
  id uuid primary key default gen_random_uuid(),
  name text not null
);

create table departments (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references hospitals(id),
  name text not null,
  prefix text not null check (length(prefix) between 1 and 3),
  counter text not null default 'Counter 1',
  unique (hospital_id, name)
);

create table memberships (
  user_id uuid not null references auth.users(id) on delete cascade,
  hospital_id uuid not null references hospitals(id),
  role staff_role not null,
  primary key (user_id, hospital_id)
);

create table queue_counters (
  department_id uuid not null references departments(id),
  day date not null,
  last_number int not null default 0,
  primary key (department_id, day)
);

create table queue_tokens (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references hospitals(id),
  department_id uuid not null references departments(id),
  day date not null default ist_today(),
  number int not null,
  label text not null,
  patient_name text not null check (length(patient_name) between 1 and 80),
  age int check (age between 0 and 120),
  priority boolean not null default false,
  priority_reason text,
  status token_status not null default 'waiting',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  called_at timestamptz,
  first_called_at timestamptz,
  unique (department_id, day, number)
);
create index on queue_tokens (department_id, day, status, number);
create index on queue_tokens (label, day);

create table token_events (
  id bigint generated always as identity primary key,
  token_id uuid not null references queue_tokens(id),
  from_status token_status,
  to_status token_status not null,
  actor uuid references auth.users(id),
  at timestamptz not null default now()
);

create function has_role(h uuid, r text[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from memberships
    where user_id = auth.uid() and hospital_id = h and role::text = any(r));
$$;

create function issue_token(p_dept uuid, p_name text, p_age int,
  p_priority boolean default false, p_reason text default null)
returns queue_tokens language plpgsql security definer set search_path = public as $$
declare d departments; n int; t queue_tokens; pr boolean; why text;
begin
  select * into d from departments where id = p_dept;
  if d.id is null or not has_role(d.hospital_id, array['receptionist','admin']) then
    raise exception 'not allowed';
  end if;
  if length(trim(coalesce(p_name, ''))) not between 1 and 80 then
    raise exception 'invalid name';
  end if;
  pr := coalesce(p_priority, false) or coalesce(p_age, 0) >= 60;
  if not pr then why := null;
  elsif p_reason in ('Pregnant woman','Differently-abled','Emergency / critical') then why := p_reason;
  elsif coalesce(p_age, 0) >= 60 then why := 'Senior citizen (60+)';
  else why := 'Priority'; end if;

  insert into queue_counters (department_id, day, last_number)
  values (p_dept, ist_today(), 1)
  on conflict (department_id, day)
  do update set last_number = queue_counters.last_number + 1
  returning last_number into n;

  insert into queue_tokens (hospital_id, department_id, day, number, label,
    patient_name, age, priority, priority_reason)
  values (d.hospital_id, p_dept, ist_today(), n,
    d.prefix || '-' || lpad(n::text, 3, '0'), trim(p_name), p_age, pr, why)
  returning * into t;

  insert into token_events (token_id, from_status, to_status, actor)
  values (t.id, null, 'waiting', auth.uid());
  return t;
end $$;

create function call_next(p_dept uuid)
returns queue_tokens language plpgsql security definer set search_path = public as $$
declare d departments; t queue_tokens; streak int;
begin
  select * into d from departments where id = p_dept;
  if d.id is null or not has_role(d.hospital_id, array['doctor','nurse','admin']) then
    raise exception 'not allowed';
  end if;
  perform 1 from departments where id = p_dept for no key update;
  if exists (select 1 from queue_tokens
    where department_id = p_dept and day = ist_today()
      and status in ('called','in_consultation')) then
    raise exception 'finish the current patient first';
  end if;

  select count(*) into streak from (
    select priority from queue_tokens
    where department_id = p_dept and day = ist_today() and first_called_at is not null
    order by first_called_at desc limit 3) s
  where s.priority;

  if streak = 3 then
    select * into t from queue_tokens
    where department_id = p_dept and day = ist_today()
      and status = 'waiting' and not priority
    order by number limit 1 for update skip locked;
  end if;
  if t.id is null then
    select * into t from queue_tokens
    where department_id = p_dept and day = ist_today() and status = 'waiting'
    order by priority desc, number limit 1 for update skip locked;
  end if;
  if t.id is null then raise exception 'no patients waiting'; end if;

  update queue_tokens
  set status = 'called', called_at = now(),
      first_called_at = coalesce(first_called_at, now()), updated_at = now()
  where id = t.id returning * into t;

  insert into token_events (token_id, from_status, to_status, actor)
  values (t.id, 'waiting', 'called', auth.uid());
  return t;
end $$;

create function move_token(p_token uuid, p_to token_status)
returns queue_tokens language plpgsql security definer set search_path = public as $$
declare t queue_tokens; old token_status;
begin
  select * into t from queue_tokens where id = p_token for update;
  if t.id is null then raise exception 'not found'; end if;
  old := t.status;
  if not (
    (old='called' and p_to='in_consultation' and has_role(t.hospital_id, array['doctor','admin'])) or
    (old='called' and p_to='no_show' and has_role(t.hospital_id, array['doctor','nurse','admin'])) or
    (old='in_consultation' and p_to='completed' and has_role(t.hospital_id, array['doctor','admin'])) or
    (old='waiting' and p_to='cancelled' and has_role(t.hospital_id, array['receptionist','admin'])) or
    (old='no_show' and p_to='waiting' and has_role(t.hospital_id, array['receptionist','admin']))
  ) then raise exception 'invalid transition or permission'; end if;
  update queue_tokens set status = p_to, updated_at = now()
  where id = p_token returning * into t;
  insert into token_events (token_id, from_status, to_status, actor)
  values (t.id, old, p_to, auth.uid());
  return t;
end $$;

create function track_token(p_label text)
returns table (label text, department text, counter text, status token_status, ahead int)
language sql stable security definer set search_path = public as $$
  select q.label, d.name, d.counter, q.status,
    case when q.status = 'waiting' then (
      select count(*)::int from queue_tokens w
      where w.department_id = q.department_id and w.day = q.day
        and w.status = 'waiting' and w.id <> q.id
        and (w.priority > q.priority or (w.priority = q.priority and w.number < q.number)))
    else 0 end
  from queue_tokens q join departments d on d.id = q.department_id
  where q.day = ist_today() and q.label = upper(trim(p_label))
  order by q.created_at desc limit 1;
$$;

create function admin_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare h uuid; res jsonb;
begin
  select hospital_id into h from memberships
  where user_id = auth.uid() and role = 'admin' limit 1;
  if h is null then raise exception 'not allowed'; end if;
  select jsonb_build_object(
    'issued', count(*),
    'waiting', count(*) filter (where status = 'waiting'),
    'active', count(*) filter (where status in ('called','in_consultation')),
    'completed', count(*) filter (where status = 'completed'),
    'no_show', count(*) filter (where status = 'no_show'),
    'cancelled', count(*) filter (where status = 'cancelled'),
    'priority_served', count(*) filter (where priority and status = 'completed'),
    'avg_wait_min', (select round(avg(extract(epoch from first_called_at - created_at) / 60)::numeric, 1)
      from queue_tokens
      where hospital_id = h and day = ist_today() and first_called_at is not null)
  ) into res
  from queue_tokens where hospital_id = h and day = ist_today();
  res := res || jsonb_build_object('departments', (
    select coalesce(jsonb_agg(jsonb_build_object(
      'name', d.name, 'counter', d.counter,
      'total', (select count(*) from queue_tokens q where q.department_id = d.id and q.day = ist_today()),
      'waiting', (select count(*) from queue_tokens q where q.department_id = d.id and q.day = ist_today() and q.status = 'waiting')
    ) order by d.name), '[]'::jsonb)
    from departments d where d.hospital_id = h));
  return res;
end $$;

alter table hospitals enable row level security;
alter table departments enable row level security;
alter table memberships enable row level security;
alter table queue_counters enable row level security;
alter table queue_tokens enable row level security;
alter table token_events enable row level security;

create policy own_membership on memberships for select using (user_id = auth.uid());
create policy dept_read on departments for select using (
  exists (select 1 from memberships m where m.user_id = auth.uid() and m.hospital_id = departments.hospital_id));
create policy tokens_read on queue_tokens for select using (
  exists (select 1 from memberships m where m.user_id = auth.uid() and m.hospital_id = queue_tokens.hospital_id));
create policy events_read on token_events for select using (
  exists (select 1 from queue_tokens q join memberships m on m.hospital_id = q.hospital_id
    where q.id = token_events.token_id and m.user_id = auth.uid()));

create view display_queue as
select q.id, d.name as department, d.counter, q.label, q.status, q.priority, q.created_at
from queue_tokens q join departments d on d.id = q.department_id
where q.day = ist_today() and q.status in ('waiting','called','in_consultation');

create view public_departments as select id, name, counter from departments;

revoke all on all tables in schema public from anon, authenticated;
grant select on memberships, departments, queue_tokens, token_events to authenticated;
grant select on display_queue, public_departments to anon, authenticated;

revoke execute on all functions in schema public from public, anon;
grant execute on function issue_token(uuid, text, int, boolean, text) to authenticated;
grant execute on function call_next(uuid) to authenticated;
grant execute on function move_token(uuid, token_status) to authenticated;
grant execute on function admin_stats() to authenticated;
grant execute on function track_token(text) to anon, authenticated;

insert into hospitals (name) values ('Demo Govt Hospital');
insert into departments (hospital_id, name, prefix, counter)
select h.id, v.name, v.prefix, v.counter
from hospitals h cross join (values
  ('General Medicine','G','Counter 1 · Room 101'),
  ('Pediatrics','P','Counter 2 · Room 102'),
  ('Orthopedics','OR','Counter 3 · Room 104')
) as v(name, prefix, counter);

insert into memberships (user_id, hospital_id, role)
select u.id, h.id, 'receptionist' from auth.users u, hospitals h where u.email = 'reception@demo.com';
insert into memberships (user_id, hospital_id, role)
select u.id, h.id, 'doctor' from auth.users u, hospitals h where u.email = 'doctor@demo.com';
insert into memberships (user_id, hospital_id, role)
select u.id, h.id, 'admin' from auth.users u, hospitals h where u.email = 'admin@demo.com';