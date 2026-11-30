-- MyCampus: profili e ruoli
-- Chiunque si registri ottiene un profilo. Il ruolo dice cosa può fare:
--   student   guarda luoghi, percorsi ed eventi e si iscrive agli eventi
--   moderator inserisce e verifica i luoghi, scrive percorsi ed eventi
--   admin     tutto quello del moderatore, più categorie, campus, cancellazioni e ruoli

create type public.user_role as enum ('student', 'moderator', 'admin');

create table public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  display_name    text,
  language        text not null default 'en' check (language in ('en', 'it')),
  notify_by_email boolean not null default false, -- le email sono opt-in
  role            public.user_role not null default 'student',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

comment on column public.profiles.role is
  'Si cambia solo con set_user_role (o a mano nello Studio per il primo admin).';

-- Supabase di default dà accesso completo alle tabelle nuove: togliamo tutto e
-- ridiamo solo il necessario. La colonna role resta fuori, così nessuno si promuove da solo.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name, language, notify_by_email) on public.profiles to authenticated;

-- Le funzioni di supporto stanno in uno schema che l'API non espone:
-- le usano le policy e i trigger, non l'app.
create schema private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create function private.is_moderator() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('moderator', 'admin')
  );
$$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Tiene aggiornato updated_at; la riusano anche i percorsi.
create function private.set_updated_at() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function private.is_moderator(), private.is_admin(), private.set_updated_at() from public;
grant execute on function private.is_moderator(), private.is_admin() to authenticated;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- Ognuno vede e modifica solo il proprio profilo; gli admin li vedono tutti.
alter table public.profiles enable row level security;

create policy "Ognuno legge il proprio profilo" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));

create policy "Ognuno modifica il proprio profilo" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Appena qualcuno si registra gli creiamo il profilo, da studente.
-- Il nome si può passare già alla registrazione:
--   supabase.auth.signUp({ email, password, options: { data: { display_name } } })
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''));
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Dall'app i ruoli si cambiano solo da qui, e solo da admin.
-- Un admin non può togliersi il ruolo da solo: così ne resta sempre almeno uno.
create function public.set_user_role(target_user uuid, new_role public.user_role)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not (select private.is_admin()) then
    raise exception 'Only admins can change roles' using errcode = '42501';
  end if;
  if target_user = (select auth.uid()) and new_role <> 'admin' then
    raise exception 'Admins cannot remove their own admin role' using errcode = 'P0001';
  end if;

  update public.profiles set role = new_role where id = target_user;
  if not found then
    raise exception 'User not found' using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.set_user_role(uuid, public.user_role) from public, anon, authenticated;
grant execute on function public.set_user_role(uuid, public.user_role) to authenticated;
