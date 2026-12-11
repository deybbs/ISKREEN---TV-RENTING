-- =====================================================================
-- ISKREEN — TV Renting System · PUP Calauan Campus
-- Supabase (PostgreSQL) back end, for hosting the website on GitHub Pages.
--
-- HOW TO USE: Supabase dashboard → SQL Editor → New query → paste this whole
-- file → Run. Safe to run again (it updates the functions, keeps the data).
--
-- Design: all tables live in the private schema "iskreen", which the public API
-- cannot read or write. The website can only call ONE function,
-- public.iskreen_api(p_action, p_token, p_data), which checks the login session
-- and every rule (approval, booking clashes, admin-only actions) before
-- touching the data. Passwords are hashed with bcrypt (pgcrypto).
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;
create schema if not exists iskreen;

-- ---------------------------------------------------------------- tables
create table if not exists iskreen.users (
  id                   serial primary key,
  name                 text not null,
  username             text not null,
  email                text,
  id_no                text,
  password_hash        text not null,
  role                 text not null default 'user'    check (role in ('user','admin')),
  type                 text not null default 'Student' check (type in ('Student','Professor','Admin')),
  status               text not null default 'pending' check (status in ('pending','approved','rejected')),
  reject_reason        text,
  must_change_password boolean not null default false,
  reset_requested_at   timestamptz,
  created_at           timestamptz not null default now(),
  approved_at          timestamptz
);
create unique index if not exists users_username_uq on iskreen.users (lower(username));
create unique index if not exists users_email_uq    on iskreen.users (lower(email));
create unique index if not exists users_id_no_uq    on iskreen.users (upper(id_no));

create table if not exists iskreen.tvs (
  id            serial primary key,
  name          text not null,
  price_per_day integer not null default 100 check (price_per_day > 0),
  units         integer not null default 1   check (units > 0),
  screen        text not null default 'city',
  created_at    timestamptz not null default now()
);
alter table iskreen.tvs add column if not exists specs text not null default '';

create table if not exists iskreen.rentals (
  id            serial primary key,
  user_id       integer references iskreen.users(id) on delete set null,
  tv_id         integer references iskreen.tvs(id)   on delete set null,
  rent_date     date not null,
  days          integer not null default 1 check (days between 1 and 30),
  start_time    time not null,
  end_time      time not null,
  price_per_day integer not null,
  status        text not null default 'active' check (status in ('active','returned','cancelled')),
  paid          boolean not null default false,
  picked_up     boolean not null default false,
  refund_due    boolean not null default false,
  paid_at       timestamptz,
  picked_up_at  timestamptz,
  returned_at   timestamptz,
  cancelled_at  timestamptz,
  cancelled_by  text check (cancelled_by in ('user','admin')),
  cancel_reason text,
  created_at    timestamptz not null default now(),
  check (end_time > start_time)
);
create index if not exists rentals_tv_status_date on iskreen.rentals (tv_id, status, rent_date);
create index if not exists rentals_user on iskreen.rentals (user_id);

create table if not exists iskreen.notifications (
  id         serial primary key,
  user_id    integer not null references iskreen.users(id) on delete cascade,
  message    text not null,
  is_read    boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user on iskreen.notifications (user_id, is_read);

create table if not exists iskreen.settings (
  name  text primary key,
  value text not null
);
insert into iskreen.settings (name, value) values
  ('contact_place', 'ISKREEN Desk, Admin Office'),
  ('contact_hours', 'Monday – Friday, 8:00 AM – 5:00 PM'),
  ('contact_info',  '')
on conflict (name) do nothing;

create table if not exists iskreen.login_attempts (
  id           serial primary key,
  ip           text not null,
  login        text not null,
  attempted_at timestamptz not null default now()
);
create index if not exists login_attempts_login on iskreen.login_attempts (login, attempted_at);
create index if not exists login_attempts_ip    on iskreen.login_attempts (ip, attempted_at);

-- Login sessions. Only a SHA-256 hash of each token is stored.
create table if not exists iskreen.sessions (
  token_hash text primary key,
  user_id    integer not null references iskreen.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

-- Keep the tables private: nothing in the public API can touch them directly.
revoke all on schema iskreen from public, anon, authenticated;
revoke all on all tables in schema iskreen from public, anon, authenticated;
alter table iskreen.users enable row level security;
alter table iskreen.tvs enable row level security;
alter table iskreen.rentals enable row level security;
alter table iskreen.notifications enable row level security;
alter table iskreen.settings enable row level security;
alter table iskreen.login_attempts enable row level security;
alter table iskreen.sessions enable row level security;

-- ---------------------------------------------------------------- small helpers
create or replace function iskreen.fail(p_msg text, p_status int default 400) returns void
language plpgsql as $$
begin
  raise exception using message = p_msg, hint = p_status::text;
end $$;

-- Philippine date and time (the app's clock)
create or replace function iskreen.today() returns date language sql stable as
$$ select (now() at time zone 'Asia/Manila')::date $$;
create or replace function iskreen.now_time() returns time language sql stable as
$$ select (now() at time zone 'Asia/Manila')::time $$;

create or replace function iskreen.ms(t timestamptz) returns bigint language sql immutable as
$$ select (extract(epoch from t) * 1000)::bigint $$;

create or replace function iskreen.nice_date(d date) returns text language sql immutable as
$$ select to_char(d, 'Mon FMDD, YYYY') $$;
create or replace function iskreen.nice_time(t time) returns text language sql immutable as
$$ select to_char(t, 'FMHH12:MI AM') $$;
create or replace function iskreen.peso(n int) returns text language sql immutable as
$$ select '₱' || to_char(n, 'FM999,999,990') $$;

create or replace function iskreen.hash_token(p_token text) returns text
language sql immutable set search_path = extensions as
$$ select encode(digest(coalesce(p_token, ''), 'sha256'), 'hex') $$;

create or replace function iskreen.client_ip() returns text language plpgsql stable as $$
declare h json;
begin
  begin
    h := current_setting('request.headers', true)::json;
  exception when others then h := null;
  end;
  return coalesce(nullif(btrim(split_part(h->>'x-forwarded-for', ',', 1)), ''), 'unknown');
end $$;

create or replace function iskreen.notify(p_user int, p_msg text) returns void language sql as
$$ insert into iskreen.notifications (user_id, message) values (p_user, p_msg) $$;

-- ---------------------------------------------------------------- sessions
create or replace function iskreen.user_from_token(p_token text) returns iskreen.users
language plpgsql as $$
declare v iskreen.users;
begin
  if p_token is null or p_token = '' then return v; end if;
  select u.* into v
    from iskreen.sessions s join iskreen.users u on u.id = s.user_id
   where s.token_hash = iskreen.hash_token(p_token) and s.expires_at > now() and u.status = 'approved';
  if v.id is not null then
    update iskreen.sessions set expires_at = now() + interval '30 days' where token_hash = iskreen.hash_token(p_token);
  end if;
  return v;
end $$;

create or replace function iskreen.require_user(p_token text) returns iskreen.users
language plpgsql as $$
declare v iskreen.users;
begin
  v := iskreen.user_from_token(p_token);
  if v.id is null then perform iskreen.fail('Please log in again.', 401); end if;
  return v;
end $$;

create or replace function iskreen.require_admin(p_token text) returns iskreen.users
language plpgsql as $$
declare v iskreen.users;
begin
  v := iskreen.require_user(p_token);
  if v.role <> 'admin' then perform iskreen.fail('Only the Admin can do that.', 403); end if;
  return v;
end $$;

-- ---------------------------------------------------------------- JSON shapes (what script.js expects)
create or replace function iskreen.user_json(u iskreen.users) returns jsonb language sql stable as $$
  select jsonb_build_object(
    'id', u.id::text, 'name', u.name, 'username', u.username, 'email', coalesce(u.email, ''),
    'idNo', u.id_no, 'role', u.role, 'type', u.type, 'status', u.status,
    'rejectReason', u.reject_reason, 'mustChangePassword', u.must_change_password,
    'resetRequested', iskreen.ms(u.reset_requested_at), 'created', iskreen.ms(u.created_at))
$$;

create or replace function iskreen.rental_json(r iskreen.rentals, p_full boolean) returns jsonb language sql stable as $$
  select jsonb_build_object(
    'id', r.id::text, 'tvId', r.tv_id::text, 'date', to_char(r.rent_date, 'YYYY-MM-DD'), 'days', r.days,
    'start', to_char(r.start_time, 'HH24:MI'), 'end', to_char(r.end_time, 'HH24:MI'), 'status', r.status)
  || case when p_full then jsonb_build_object(
    'userId', r.user_id::text, 'price', r.price_per_day, 'paid', r.paid, 'pickedUp', r.picked_up,
    'refundDue', r.refund_due, 'cancelledBy', r.cancelled_by, 'cancelReason', r.cancel_reason,
    'created', iskreen.ms(r.created_at))
  else jsonb_build_object('userId', null) end
$$;

-- Everything the page needs. Students see other people's bookings only as times (no names).
create or replace function iskreen.state(me iskreen.users) returns jsonb language plpgsql as $$
declare is_admin boolean;
begin
  if me.id is null then return jsonb_build_object('user', null); end if;
  is_admin := me.role = 'admin';
  return jsonb_build_object(
    'user', (select iskreen.user_json(u) from iskreen.users u where u.id = me.id),
    'users', coalesce((select jsonb_agg(iskreen.user_json(u) order by u.created_at, u.id)
                         from iskreen.users u where is_admin or u.id = me.id), '[]'::jsonb),
    'tvs', coalesce((select jsonb_agg(jsonb_build_object('id', t.id::text, 'name', t.name, 'price', t.price_per_day,
                                                         'units', t.units, 'screen', t.screen, 'specs', t.specs) order by t.id)
                       from iskreen.tvs t), '[]'::jsonb),
    'rentals', coalesce((select jsonb_agg(iskreen.rental_json(r, is_admin or r.user_id = me.id) order by r.created_at desc, r.id desc)
                           from iskreen.rentals r where is_admin or r.user_id = me.id or r.status = 'active'), '[]'::jsonb),
    'notifications', coalesce((select jsonb_agg(jsonb_build_object('id', n.id::text, 'userId', me.id::text, 'text', n.message,
                                                                   'ts', iskreen.ms(n.created_at), 'read', n.is_read)
                                                order by n.created_at desc, n.id desc)
                                 from (select * from iskreen.notifications where user_id = me.id
                                        order by created_at desc, id desc limit 100) n), '[]'::jsonb),
    'settings', coalesce((select jsonb_object_agg(name, value) from iskreen.settings), '{}'::jsonb));
end $$;

-- ---------------------------------------------------------------- validation
create or replace function iskreen.validate_user_fields(p_username text, p_email text, p_id_no text, p_type text, p_required boolean)
returns void language plpgsql as $$
begin
  if p_username !~ '^[A-Za-z0-9._-]{3,50}$' then
    perform iskreen.fail('Username needs 3+ characters (letters, numbers, . _ -).');
  end if;
  if (p_required or p_email <> '') and p_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then
    perform iskreen.fail('Please enter a valid email.');
  end if;
  if (p_required or p_id_no <> '') and (length(p_id_no) < 4 or length(p_id_no) > 40) then
    perform iskreen.fail('Please enter the full ' || case when p_type = 'Student' then 'student number.' else 'employee ID.' end);
  end if;
end $$;

create or replace function iskreen.check_unique(p_username text, p_email text, p_id_no text, p_except int default 0)
returns void language plpgsql as $$
declare r record; v_note text;
begin
  for r in select username, email, id_no, status from iskreen.users
            where id <> p_except
              and (lower(username) = lower(p_username) or lower(email) = lower(p_email) or upper(id_no) = upper(p_id_no)) loop
    v_note := case when r.status = 'rejected' then ' It was not approved before — please contact the Admin.' else '' end;
    if p_username <> '' and lower(r.username) = lower(p_username) then perform iskreen.fail('That username is already taken.'); end if;
    if p_email <> '' and lower(r.email) = lower(p_email) then perform iskreen.fail('That email already has an account.' || v_note); end if;
    if p_id_no <> '' and upper(r.id_no) = upper(p_id_no) then perform iskreen.fail('That ID number already has an account.' || v_note); end if;
  end loop;
end $$;

-- Password rule: 8+ characters with at least one letter and one number.
create or replace function iskreen.check_password(p text) returns void language plpgsql as $$
begin
  if length(coalesce(p, '')) < 8 or p !~ '[A-Za-z]' or p !~ '[0-9]' then
    perform iskreen.fail('Password needs at least 8 characters, with letters and numbers.');
  end if;
end $$;

create or replace function iskreen.find_user(p_id int) returns iskreen.users language plpgsql as $$
declare v iskreen.users;
begin
  select * into v from iskreen.users where id = p_id;
  if v.id is null then perform iskreen.fail('User not found.', 404); end if;
  return v;
end $$;

create or replace function iskreen.find_rental(p_id int) returns iskreen.rentals language plpgsql as $$
declare v iskreen.rentals;
begin
  select * into v from iskreen.rentals where id = p_id;
  if v.id is null then perform iskreen.fail('Rental not found.', 404); end if;
  return v;
end $$;

create or replace function iskreen.units_in_use_now(p_tv int) returns int language sql stable as $$
  select count(*)::int from iskreen.rentals
   where tv_id = p_tv and status = 'active'
     and rent_date <= iskreen.today() and iskreen.today() <= rent_date + (days - 1)
     and start_time <= iskreen.now_time() and iskreen.now_time() < end_time
$$;

create or replace function iskreen.temp_password() returns text language plpgsql as $$
declare chars text := 'abcdefghjkmnpqrstuvwxyz23456789'; v text := '';
begin
  for i in 1..8 loop
    v := v || substr(chars, 1 + floor(random() * length(chars))::int, 1);
  end loop;
  return v;
end $$;

-- ---------------------------------------------------------------- the one public entry point
create or replace function public.iskreen_api(p_action text, p_token text default null, p_data jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = iskreen, public, extensions
as $$
declare
  d jsonb := coalesce(p_data, '{}'::jsonb);
  me iskreen.users;
  u iskreen.users;
  r iskreen.rentals;
  tv iskreen.tvs;
  v_msg text; v_hint text;
  v_login text; v_pass text; v_role text; v_ip text; v_token text;
  v_name text; v_username text; v_email text; v_id_no text; v_type text; v_reason text; v_new text;
  v_date date; v_start time; v_end time; v_price int; v_units int; v_id int; v_step text; v_temp text;
  v_tv_name text; v_last date;
begin
  case p_action
  -- ============================================================ session
  when 'state' then
    return iskreen.state(iskreen.user_from_token(p_token));

  when 'login' then
    v_login := btrim(coalesce(d->>'login', ''));
    v_pass := coalesce(d->>'password', '');
    v_role := case when d->>'role' = 'admin' then 'admin' else 'user' end;
    v_ip := iskreen.client_ip();
    if v_login = '' or v_pass = '' then perform iskreen.fail('Please enter your username and password.'); end if;
    if (select count(*) from login_attempts where login = lower(v_login) and attempted_at > now() - interval '15 minutes') >= 5
       or (select count(*) from login_attempts where ip = v_ip and attempted_at > now() - interval '15 minutes') >= 20 then
      perform iskreen.fail('Too many wrong passwords. Please wait 15 minutes and try again.', 429);
    end if;
    select * into u from users where lower(username) = lower(v_login) or lower(email) = lower(v_login) limit 1;
    if u.id is null or u.password_hash <> crypt(v_pass, u.password_hash) then
      insert into login_attempts (ip, login) values (v_ip, lower(v_login));
      return jsonb_build_object('error', 'Wrong username or password.', 'status', 400);   -- keep the attempt (no rollback)
    end if;
    delete from login_attempts where login = lower(v_login) or attempted_at < now() - interval '1 day';
    if u.status = 'pending' then perform iskreen.fail('Your account is still waiting for Admin approval. Please check back later.'); end if;
    if u.status = 'rejected' then
      v_reason := rtrim(coalesce(u.reject_reason, ''), ' .');
      perform iskreen.fail('Your account was not approved' || case when v_reason <> '' then ': ' || v_reason || '.' else '.' end || ' Please contact the Admin.');
    end if;
    if u.role <> v_role then
      perform iskreen.fail(case when v_role = 'admin' then 'This account is not an Admin account.' else 'This is an Admin account. Choose “Admin” below.' end);
    end if;
    v_token := encode(gen_random_bytes(32), 'hex');
    delete from sessions where expires_at < now();
    insert into sessions (token_hash, user_id, expires_at) values (iskreen.hash_token(v_token), u.id, now() + interval '30 days');
    return iskreen.state(u) || jsonb_build_object('token', v_token);

  when 'logout' then
    delete from sessions where token_hash = iskreen.hash_token(p_token);
    return jsonb_build_object('ok', true);

  when 'signup' then
    v_name := btrim(coalesce(d->>'name', ''));
    v_username := btrim(coalesce(d->>'username', ''));
    v_email := btrim(coalesce(d->>'email', ''));
    v_id_no := upper(btrim(coalesce(d->>'idNo', '')));
    v_type := case when d->>'type' = 'Professor' then 'Professor' else 'Student' end;
    v_pass := coalesce(d->>'password', '');
    if v_name = '' or v_username = '' or v_email = '' or v_id_no = '' or v_pass = '' then perform iskreen.fail('Please fill in all fields.'); end if;
    perform iskreen.validate_user_fields(v_username, v_email, v_id_no, v_type, true);
    perform iskreen.check_password(v_pass);
    perform iskreen.check_unique(v_username, v_email, v_id_no);
    insert into users (name, username, email, id_no, password_hash, role, type, status)
    values (v_name, v_username, v_email, v_id_no, crypt(v_pass, gen_salt('bf', 10)), 'user', v_type, 'pending');
    return jsonb_build_object('ok', true);

  when 'requestReset' then
    v_login := btrim(coalesce(d->>'login', ''));
    if v_login = '' then perform iskreen.fail('Enter your username, email or ID number.'); end if;
    update users set reset_requested_at = now()
     where (lower(username) = lower(v_login) or lower(email) = lower(v_login) or upper(id_no) = upper(v_login))
       and role = 'user' and status = 'approved';
    return jsonb_build_object('ok', true);   -- same answer either way, so it can't be used to find accounts

  when 'changePassword' then
    me := iskreen.require_user(p_token);
    if me.password_hash <> crypt(coalesce(d->>'old', ''), me.password_hash) then perform iskreen.fail('Current password is incorrect.'); end if;
    v_new := coalesce(d->>'new', '');
    perform iskreen.check_password(v_new);
    if me.password_hash = crypt(v_new, me.password_hash) then perform iskreen.fail('Please choose a different password from your current one.'); end if;
    update users set password_hash = crypt(v_new, gen_salt('bf', 10)), must_change_password = false, reset_requested_at = null where id = me.id;
    select * into me from users where id = me.id;
    return iskreen.state(me);

  when 'readNotifications' then
    me := iskreen.require_user(p_token);
    update notifications set is_read = true where user_id = me.id and not is_read;
    return iskreen.state(me);

  -- ============================================================ renting
  when 'rent' then
    me := iskreen.require_user(p_token);
    if me.must_change_password then perform iskreen.fail('Please set a new password first.', 403); end if;
    begin
      v_date := (d->>'date')::date;
    exception when others then v_date := null;
    end;
    if v_date is null then perform iskreen.fail('Please pick a valid date.'); end if;
    if v_date < iskreen.today() then perform iskreen.fail('Please pick today or a future date.'); end if;
    if coalesce(d->>'start', '') !~ '^([01]\d|2[0-3]):(00|30)$' or coalesce(d->>'end', '') !~ '^([01]\d|2[0-3]):(00|30)$' then
      perform iskreen.fail('Please choose a start and end time.');
    end if;
    v_start := (d->>'start')::time;
    v_end := (d->>'end')::time;
    if v_start < '07:00' or v_end > '21:00' then perform iskreen.fail('Rental hours are 7:00 AM – 9:00 PM.'); end if;
    if v_end <= v_start then perform iskreen.fail('End time must be after the start time.'); end if;
    if v_date = iskreen.today() and v_start < iskreen.now_time() - interval '30 minutes' then perform iskreen.fail('That start time has already passed.'); end if;
    -- Lock the TV row so two people can't grab the same time at once.
    select * into tv from tvs where id = (d->>'tvId')::int for update;
    if tv.id is null then perform iskreen.fail('That TV no longer exists.', 404); end if;
    if (select count(*) from rentals
         where tv_id = tv.id and status = 'active'
           and rent_date <= v_date and v_date <= rent_date + (days - 1)
           and start_time < v_end and v_start < end_time) >= tv.units then
      perform iskreen.fail('Already booked at that time. Please choose another time.', 409);
    end if;
    insert into rentals (user_id, tv_id, rent_date, days, start_time, end_time, price_per_day)
    values (me.id, tv.id, v_date, 1, v_start, v_end, tv.price_per_day);
    perform iskreen.notify(me.id, format('Your rental of %s is confirmed for %s, %s – %s. Total: %s.',
      tv.name, iskreen.nice_date(v_date), iskreen.nice_time(v_start), iskreen.nice_time(v_end), iskreen.peso(tv.price_per_day)));
    return iskreen.state(me);

  when 'cancelRental' then
    me := iskreen.require_user(p_token);
    r := iskreen.find_rental((d->>'id')::int);
    if me.role <> 'admin' and r.user_id is distinct from me.id then perform iskreen.fail('You can only cancel your own bookings.', 403); end if;
    if r.status <> 'active' then perform iskreen.fail('This booking is already ' || r.status || '.'); end if;
    if r.picked_up then perform iskreen.fail('This TV was already picked up. Return it to the ISKREEN desk instead.'); end if;
    v_reason := nullif(left(btrim(coalesce(d->>'reason', '')), 255), '');
    update rentals set status = 'cancelled', cancelled_at = now(), cancelled_by = case when me.role = 'admin' then 'admin' else 'user' end,
                       cancel_reason = v_reason, refund_due = paid
     where id = r.id;
    select name into v_tv_name from tvs where id = r.tv_id;
    v_tv_name := coalesce(v_tv_name, 'your TV');
    if r.user_id is not null then
      perform iskreen.notify(r.user_id,
        case when me.role = 'admin'
          then format('Your booking of %s on %s was cancelled by the Admin%s.', v_tv_name, iskreen.nice_date(r.rent_date), coalesce(' (' || v_reason || ')', ''))
          else format('You cancelled your booking of %s on %s.', v_tv_name, iskreen.nice_date(r.rent_date)) end
        || case when r.paid then ' Your payment of ' || iskreen.peso(r.price_per_day * r.days) || ' will be refunded at the ISKREEN desk.' else '' end);
    end if;
    return iskreen.state(me);

  when 'rentalStep' then
    me := iskreen.require_admin(p_token);
    r := iskreen.find_rental((d->>'id')::int);
    v_step := coalesce(d->>'step', '');
    select name into v_tv_name from tvs where id = r.tv_id;
    v_tv_name := coalesce(v_tv_name, 'your TV');
    if v_step = 'paid' and not r.paid and r.status <> 'cancelled' then
      update rentals set paid = true, paid_at = now() where id = r.id;
      if r.user_id is not null then perform iskreen.notify(r.user_id, format('Payment of %s for %s received. Thank you!', iskreen.peso(r.price_per_day * r.days), v_tv_name)); end if;
    elsif v_step = 'pickup' and r.status = 'active' and not r.picked_up then
      update rentals set picked_up = true, picked_up_at = now() where id = r.id;
      v_last := r.rent_date + (r.days - 1);
      if r.user_id is not null then perform iskreen.notify(r.user_id, format('You picked up %s. Please return it by %s, %s.', v_tv_name, iskreen.nice_date(v_last), iskreen.nice_time(r.end_time))); end if;
    elsif v_step = 'return' and r.status = 'active' and r.picked_up then
      update rentals set status = 'returned', returned_at = now() where id = r.id;
      if r.user_id is not null then perform iskreen.notify(r.user_id, format('Thanks for returning %s. See you again!', v_tv_name)); end if;
    elsif v_step = 'refunded' and r.status = 'cancelled' and r.refund_due then
      update rentals set refund_due = false, paid = false where id = r.id;
      if r.user_id is not null then perform iskreen.notify(r.user_id, format('Your refund of %s for %s has been given back.', iskreen.peso(r.price_per_day * r.days), v_tv_name)); end if;
    elsif v_step = 'undo' then
      -- Reverse the newest step: returned -> picked up -> paid
      if r.status = 'cancelled' then perform iskreen.fail('Cancelled bookings can''t be undone.'); end if;
      if r.status = 'returned' then
        update rentals set status = 'active', returned_at = null where id = r.id;
      elsif r.picked_up and (not r.paid or coalesce(r.picked_up_at, '-infinity') >= coalesce(r.paid_at, '-infinity')) then
        update rentals set picked_up = false, picked_up_at = null where id = r.id;
      elsif r.paid then
        update rentals set paid = false, paid_at = null where id = r.id;
      else
        perform iskreen.fail('There is nothing to undo.');
      end if;
    else
      perform iskreen.fail('That step was already done or is not allowed yet.');
    end if;
    return iskreen.state(me);

  -- ============================================================ TVs (admin)
  when 'saveTv' then
    me := iskreen.require_admin(p_token);
    v_id := coalesce(nullif(d->>'id', '')::int, 0);
    v_name := btrim(coalesce(d->>'name', ''));
    v_price := coalesce(nullif(d->>'price', '')::int, 0);
    v_units := coalesce(nullif(d->>'units', '')::int, 0);
    if v_name = '' or length(v_name) > 60 then perform iskreen.fail('Enter the TV model name (up to 60 characters).'); end if;
    if v_price < 1 then perform iskreen.fail('Enter a price greater than 0.'); end if;
    if v_units < 1 then perform iskreen.fail('Enter at least 1 unit.'); end if;
    if v_id > 0 then
      if v_units < iskreen.units_in_use_now(v_id) then
        perform iskreen.fail(iskreen.units_in_use_now(v_id) || ' unit(s) are in use right now.');
      end if;
      update tvs set name = v_name, price_per_day = v_price, units = v_units,
                     specs = left(btrim(coalesce(d->>'specs', '')), 1000),
                     screen = case when d->>'screen' in ('city','mountain','wave','sunset') then d->>'screen' else 'city' end
       where id = v_id;
    else
      insert into tvs (name, price_per_day, units, specs, screen)
      values (v_name, v_price, v_units, left(btrim(coalesce(d->>'specs', '')), 1000), case when d->>'screen' in ('city','mountain','wave','sunset') then d->>'screen' else 'city' end);
    end if;
    return iskreen.state(me);

  when 'deleteTv' then
    me := iskreen.require_admin(p_token);
    if exists (select 1 from rentals where tv_id = (d->>'id')::int and status = 'active') then
      perform iskreen.fail('This TV has active rentals. Mark them returned or cancel them first.');
    end if;
    delete from tvs where id = (d->>'id')::int;
    return iskreen.state(me);

  -- ============================================================ users (admin)
  when 'addUser' then
    me := iskreen.require_admin(p_token);
    v_name := btrim(coalesce(d->>'name', ''));
    v_username := btrim(coalesce(d->>'username', ''));
    v_email := btrim(coalesce(d->>'email', ''));
    v_id_no := upper(btrim(coalesce(d->>'idNo', '')));
    v_pass := coalesce(d->>'password', '');
    v_type := case when d->>'type' = 'Professor' then 'Professor' else 'Student' end;
    if v_name = '' or v_username = '' or v_pass = '' then perform iskreen.fail('Name, username and password are required.'); end if;
    perform iskreen.validate_user_fields(v_username, v_email, v_id_no, v_type, false);
    perform iskreen.check_password(v_pass);
    perform iskreen.check_unique(v_username, v_email, v_id_no);
    insert into users (name, username, email, id_no, password_hash, role, type, status, must_change_password, approved_at)
    values (v_name, v_username, nullif(v_email, ''), nullif(v_id_no, ''), crypt(v_pass, gen_salt('bf', 10)), 'user', v_type, 'approved', true, now());
    return iskreen.state(me);

  when 'updateUser' then
    me := iskreen.require_admin(p_token);
    u := iskreen.find_user((d->>'id')::int);
    if u.role = 'admin' then perform iskreen.fail('Admin accounts can''t be edited here.'); end if;
    v_name := btrim(coalesce(d->>'name', ''));
    v_email := btrim(coalesce(d->>'email', ''));
    v_id_no := upper(btrim(coalesce(d->>'idNo', '')));
    v_type := case when d->>'type' = 'Professor' then 'Professor' else 'Student' end;
    if v_name = '' then perform iskreen.fail('Enter the full name.'); end if;
    perform iskreen.validate_user_fields(u.username, v_email, v_id_no, v_type, false);
    perform iskreen.check_unique('', v_email, v_id_no, u.id);
    update users set name = v_name, email = nullif(v_email, ''), id_no = nullif(v_id_no, ''), type = v_type where id = u.id;
    return iskreen.state(me);

  when 'resetPassword' then
    me := iskreen.require_admin(p_token);
    u := iskreen.find_user((d->>'id')::int);
    if u.role = 'admin' then perform iskreen.fail('Use Settings to change the Admin password.'); end if;
    v_temp := iskreen.temp_password();
    update users set password_hash = crypt(v_temp, gen_salt('bf', 10)), must_change_password = true, reset_requested_at = null where id = u.id;
    delete from sessions where user_id = u.id;
    perform iskreen.notify(u.id, 'Your password was reset by the Admin. Please set a new one now.');
    return iskreen.state(me) || jsonb_build_object('tempPassword', v_temp);

  when 'approveUser' then
    me := iskreen.require_admin(p_token);
    u := iskreen.find_user((d->>'id')::int);
    if u.status = 'approved' then perform iskreen.fail('This account is already approved.'); end if;
    update users set status = 'approved', reject_reason = null, approved_at = now() where id = u.id;
    perform iskreen.notify(u.id, format('Welcome to ISKREEN, %s! Your account has been approved. You can now rent a TV for your class.', u.name));
    return iskreen.state(me);

  when 'rejectUser' then
    me := iskreen.require_admin(p_token);
    u := iskreen.find_user((d->>'id')::int);
    if u.status <> 'pending' then perform iskreen.fail('Only accounts waiting for approval can be rejected.'); end if;
    v_reason := left(btrim(coalesce(d->>'reason', '')), 255);
    if v_reason = '' then perform iskreen.fail('Please give a reason so the student knows what to fix.'); end if;
    update users set status = 'rejected', reject_reason = v_reason where id = u.id;
    return iskreen.state(me);

  when 'deleteUser' then
    me := iskreen.require_admin(p_token);
    u := iskreen.find_user((d->>'id')::int);
    if u.role = 'admin' then perform iskreen.fail('Admin accounts can''t be removed here.'); end if;
    if exists (select 1 from rentals where user_id = u.id and status = 'active') then
      perform iskreen.fail('This user still has an active rental.');
    end if;
    delete from users where id = u.id;
    return iskreen.state(me);

  -- ============================================================ settings (admin)
  when 'saveSettings' then
    me := iskreen.require_admin(p_token);
    if btrim(coalesce(d->>'contact_place', '')) = '' then perform iskreen.fail('Enter where students can find the Admin.'); end if;
    insert into settings (name, value) values
      ('contact_place', left(btrim(coalesce(d->>'contact_place', '')), 255)),
      ('contact_hours', left(btrim(coalesce(d->>'contact_hours', '')), 255)),
      ('contact_info',  left(btrim(coalesce(d->>'contact_info', '')), 255))
    on conflict (name) do update set value = excluded.value;
    return iskreen.state(me);

  else
    perform iskreen.fail('Unknown action.', 404);
  end case;
  return null;
exception
  when unique_violation then
    return jsonb_build_object('error', 'That username, email or ID number is already used.', 'status', 409);
  when invalid_text_representation then
    return jsonb_build_object('error', 'Some of the details sent were not valid.', 'status', 400);
  when raise_exception then
    get stacked diagnostics v_msg = message_text, v_hint = pg_exception_hint;
    return jsonb_build_object('error', v_msg, 'status', coalesce(nullif(v_hint, '')::int, 400));
  when others then
    return jsonb_build_object('error', 'Something went wrong on the server (' || SQLERRM || ').', 'status', 500);
end $$;

-- Only the entry point can be called from the website.
revoke all on all functions in schema iskreen from public, anon, authenticated;
revoke all on function public.iskreen_api(text, text, jsonb) from public;
grant execute on function public.iskreen_api(text, text, jsonb) to anon, authenticated;

-- ---------------------------------------------------------------- starting data (only if empty)
do $$
declare
  a int; j int; m int; c int; t32 int; t43 int; t50 int; t55 int;
begin
  if exists (select 1 from iskreen.users) then return; end if;

  insert into iskreen.users (name, username, email, id_no, password_hash, role, type, status, must_change_password, approved_at) values
    ('Admin', 'admin', 'admin@iskreen.local', null, extensions.crypt('admin123', extensions.gen_salt('bf', 10)), 'admin', 'Admin', 'approved', true, now())
    returning id into a;
  insert into iskreen.users (name, username, email, id_no, password_hash, type, status, approved_at) values
    ('Juan Dela Cruz', 'juan', 'juan@iskreen.local', '2023-00101-CL-0', extensions.crypt('1234', extensions.gen_salt('bf', 10)), 'Student', 'approved', now())
    returning id into j;
  insert into iskreen.users (name, username, email, id_no, password_hash, type, status, approved_at) values
    ('Maria Santos', 'maria', 'maria@iskreen.local', '2023-00102-CL-0', extensions.crypt('1234', extensions.gen_salt('bf', 10)), 'Student', 'approved', now())
    returning id into m;
  insert into iskreen.users (name, username, email, id_no, password_hash, type, status, approved_at) values
    ('Carlos Reyes', 'carlos', 'carlos@iskreen.local', 'EMP-0103', extensions.crypt('1234', extensions.gen_salt('bf', 10)), 'Professor', 'approved', now())
    returning id into c;

  insert into iskreen.tvs (name, screen) values ('Smart TV 32"', 'city')     returning id into t32;
  insert into iskreen.tvs (name, screen) values ('Smart TV 43"', 'mountain') returning id into t43;
  insert into iskreen.tvs (name, screen) values ('Smart TV 50"', 'wave')     returning id into t50;
  insert into iskreen.tvs (name, screen) values ('Smart TV 55"', 'sunset')   returning id into t55;

  insert into iskreen.rentals (user_id, tv_id, rent_date, start_time, end_time, price_per_day, status, paid, picked_up, created_at) values
    (c, t50, iskreen.today() - 9, '08:00', '12:00', 100, 'returned', true, true,  now() - interval '216 hours'),
    (j, t32, iskreen.today() - 6, '13:00', '17:00', 100, 'returned', true, true,  now() - interval '144 hours'),
    (c, t32, iskreen.today() - 1, '09:00', '11:30', 100, 'returned', true, true,  now() - interval '24 hours'),
    (m, t55, iskreen.today() + 1, '10:00', '15:00', 100, 'active',   true, false, now() - interval '2 hours'),
    (j, t43, iskreen.today() + 1, '07:30', '12:00', 100, 'active',   false, false, now() - interval '1 hour');

  insert into iskreen.notifications (user_id, message, is_read, created_at) values
    (j, 'Your rental of Smart TV 43" is confirmed. Good luck with your class!', false, now() - interval '1 hour'),
    (j, 'Thanks for returning Smart TV 32". See you again!', true, now() - interval '3 days');
end $$;
