-- db/002_upgrade.sql  (run ONCE, after 001)

alter table departments
  add column if not exists floor int not null default 0,
  add column if not exists room text,
  add column if not exists directions text;
alter table departments add constraint departments_prefix_unique unique (hospital_id, prefix);

alter table queue_tokens
  add column if not exists source text not null default 'desk' check (source in ('desk','self')),
  add column if not exists device_id text;
create index if not exists queue_tokens_device_idx on queue_tokens (device_id, day) where device_id is not null;

update departments set floor = 0, room = '101', counter = 'Counter 1 · Room 101',
  directions = 'From the main entrance walk straight along the corridor. Room 101 is the first door on your left.'
  where name = 'General Medicine';
update departments set floor = 0, room = '102', counter = 'Counter 2 · Room 102',
  directions = 'From the main entrance walk straight along the corridor. Room 102 is the second door on your left.'
  where name = 'Pediatrics';
update departments set floor = 1, room = '104', counter = 'Counter 3 · Room 104',
  directions = 'Take the lift or stairs next to the main entrance to Floor 1. Room 104 is the first door on your left.'
  where name = 'Orthopedics';

insert into departments (hospital_id, name, prefix, counter, floor, room, directions)
select h.id, v.name, v.prefix, v.counter, v.floor, v.room, v.directions
from hospitals h cross join (values
  ('Dental','DN','Counter 4 · Room 103',0,'103','From the main entrance walk straight along the corridor. Room 103 is the third door on your left.'),
  ('Gynecology & Maternity','GY','Counter 5 · Room 105',1,'105','Take the lift or stairs next to the main entrance to Floor 1. Room 105 is the second door on your left.'),
  ('ENT','EN','Counter 6 · Room 106',1,'106','Take the lift or stairs next to the main entrance to Floor 1. Room 106 is the third door on your left.'),
  ('Ophthalmology','OP','Counter 7 · Room 107',1,'107','Take the lift or stairs next to the main entrance to Floor 1. Room 107 is the fourth door on your left.'),
  ('Cardiology','CA','Counter 8 · Room 201',2,'201','Take the lift or stairs next to the main entrance to Floor 2. Room 201 is the first door on your left.'),
  ('Dermatology','DE','Counter 9 · Room 202',2,'202','Take the lift or stairs next to the main entrance to Floor 2. Room 202 is the second door on your left.')
) as v(name, prefix, counter, floor, room, directions)
on conflict (hospital_id, name) do nothing;

create or replace view public_departments as
select id, name, counter, floor, room, directions from departments;

create table doctors (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references departments(id) on delete cascade,
  name text not null,
  qualification text not null,
  timing text not null
);
alter table doctors enable row level security;
revoke all on doctors from anon, authenticated;

insert into doctors (department_id, name, qualification, timing)
select d.id, v.name, v.q, v.t
from departments d join (values
  ('General Medicine','Dr. Meera Nair','MBBS, MD (General Medicine)','Mon-Sat · 9:00 AM - 1:00 PM'),
  ('General Medicine','Dr. Arjun Kulkarni','MBBS, DNB (Medicine)','Mon-Sat · 2:00 PM - 5:00 PM'),
  ('Pediatrics','Dr. Kavita Rao','MBBS, MD (Pediatrics)','Mon-Sat · 9:00 AM - 1:00 PM'),
  ('Orthopedics','Dr. Rahul Deshpande','MBBS, MS (Orthopedics)','Mon, Wed, Fri · 10:00 AM - 2:00 PM'),
  ('Dental','Dr. Farhan Ali','BDS, MDS','Mon-Sat · 9:30 AM - 1:30 PM'),
  ('Gynecology & Maternity','Dr. Sunita Hegde','MBBS, MS (OBG)','Mon-Sat · 9:00 AM - 1:00 PM'),
  ('ENT','Dr. Imran Sheikh','MBBS, MS (ENT)','Tue, Thu, Sat · 10:00 AM - 2:00 PM'),
  ('Ophthalmology','Dr. Priya Menon','MBBS, MS (Ophthalmology)','Mon-Fri · 9:00 AM - 12:30 PM'),
  ('Cardiology','Dr. Vikram Shetty','MBBS, DM (Cardiology)','Mon, Wed, Fri · 10:00 AM - 1:00 PM'),
  ('Dermatology','Dr. Ananya Iyer','MBBS, MD (Dermatology)','Tue, Thu · 11:00 AM - 3:00 PM')
) as v(dept, name, q, t) on v.dept = d.name;

create view public_doctors as
select id, department_id, name, qualification, timing from doctors;
grant select on public_doctors to anon, authenticated;

create type sos_status as enum ('open','acknowledged','resolved');
create table sos_alerts (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references hospitals(id),
  location text not null check (length(location) between 1 and 60),
  note text check (length(note) <= 140),
  device_id text,
  status sos_status not null default 'open',
  created_at timestamptz not null default now(),
  handled_by uuid references auth.users(id),
  handled_at timestamptz
);
alter table sos_alerts enable row level security;
create policy sos_read on sos_alerts for select using (
  exists (select 1 from memberships m where m.user_id = auth.uid() and m.hospital_id = sos_alerts.hospital_id));
revoke all on sos_alerts from anon, authenticated;
grant select on sos_alerts to authenticated;

create function raise_sos(p_location text, p_note text, p_device text)
returns void language plpgsql security definer set search_path = public as $$
declare h uuid;
begin
  if length(trim(coalesce(p_location, ''))) not between 1 and 60 then raise exception 'invalid location'; end if;
  if length(coalesce(p_note, '')) > 140 then raise exception 'note too long'; end if;
  if length(coalesce(p_device, '')) not between 8 and 64 then raise exception 'invalid device'; end if;
  if exists (select 1 from sos_alerts where device_id = p_device and created_at > now() - interval '60 seconds') then
    raise exception 'please wait a minute before sending another alert';
  end if;
  if (select count(*) from sos_alerts where created_at > now() - interval '1 hour') >= 100 then
    raise exception 'too many alerts right now, please call 108 or 112';
  end if;
  select id into h from hospitals order by name limit 1;
  insert into sos_alerts (hospital_id, location, note, device_id)
  values (h, trim(p_location), nullif(trim(coalesce(p_note, '')), ''), p_device);
end $$;

create function update_sos(p_id uuid, p_status sos_status)
returns void language plpgsql security definer set search_path = public as $$
declare a sos_alerts;
begin
  select * into a from sos_alerts where id = p_id for update;
  if a.id is null or not has_role(a.hospital_id, array['receptionist','doctor','nurse','admin']) then
    raise exception 'not allowed';
  end if;
  if p_status = 'open' then raise exception 'invalid status'; end if;
  update sos_alerts set status = p_status, handled_by = auth.uid(), handled_at = now() where id = p_id;
end $$;

create function self_register(p_dept uuid, p_name text, p_age int, p_device text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare d departments; n int; t queue_tokens; pr boolean; ahead int;
begin
  select * into d from departments where id = p_dept;
  if d.id is null then raise exception 'unknown department'; end if;
  if length(trim(coalesce(p_name, ''))) not between 1 and 80 then raise exception 'please enter a valid name'; end if;
  if p_age is null or p_age not between 0 and 120 then raise exception 'please enter a valid age'; end if;
  if length(coalesce(p_device, '')) not between 8 and 64 then raise exception 'invalid device'; end if;
  if (select count(*) from queue_tokens
      where device_id = p_device and day = ist_today()
        and status in ('waiting','called','in_consultation')) >= 3 then
    raise exception 'you already have 3 active tokens, please visit the help desk';
  end if;
  if (select count(*) from queue_tokens
      where source = 'self' and day = ist_today() and hospital_id = d.hospital_id) >= 500 then
    raise exception 'online registration is full for today, please visit the help desk';
  end if;
  pr := p_age >= 60;

  insert into queue_counters (department_id, day, last_number)
  values (p_dept, ist_today(), 1)
  on conflict (department_id, day)
  do update set last_number = queue_counters.last_number + 1
  returning last_number into n;

  insert into queue_tokens (hospital_id, department_id, day, number, label, patient_name, age,
    priority, priority_reason, source, device_id)
  values (d.hospital_id, p_dept, ist_today(), n, d.prefix || '-' || lpad(n::text, 3, '0'),
    trim(p_name), p_age, pr, case when pr then 'Senior citizen (60+)' else null end, 'self', p_device)
  returning * into t;

  insert into token_events (token_id, from_status, to_status, actor)
  values (t.id, null, 'waiting', null);

  select count(*)::int into ahead from queue_tokens w
  where w.department_id = t.department_id and w.day = t.day and w.status = 'waiting' and w.id <> t.id
    and (w.priority > t.priority or (w.priority = t.priority and w.number < t.number));

  return jsonb_build_object('label', t.label, 'department', d.name, 'counter', d.counter,
    'floor', d.floor, 'room', d.room, 'priority', t.priority, 'ahead', ahead);
end $$;

revoke execute on function raise_sos(text, text, text) from public, anon;
revoke execute on function self_register(uuid, text, int, text) from public, anon;
revoke execute on function update_sos(uuid, sos_status) from public, anon;
grant execute on function raise_sos(text, text, text) to anon, authenticated;
grant execute on function self_register(uuid, text, int, text) to anon, authenticated;
grant execute on function update_sos(uuid, sos_status) to authenticated;