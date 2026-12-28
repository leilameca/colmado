-- Mi Colmadito RD: una partida por cuenta. Pegar completo en Supabase > SQL Editor > Run.
create table if not exists public.partidas (
  user_id uuid primary key references auth.users (id) on delete cascade,
  datos text not null check (length(datos) between 2 and 200000),
  version integer not null default 1,
  equipos jsonb not null default '{}', -- última subida de cada equipo: { equipo: marca }
  actualizada timestamptz not null default now()
);

-- Cada quien ve y cambia solo lo suyo; sin cuenta no se ve nada.
alter table public.partidas enable row level security;
revoke all on table public.partidas from anon, authenticated;
grant select, insert, update on table public.partidas to authenticated;

drop policy if exists "ver la mia" on public.partidas;
create policy "ver la mia" on public.partidas for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "crear la mia" on public.partidas;
create policy "crear la mia" on public.partidas for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "cambiar la mia" on public.partidas;
create policy "cambiar la mia" on public.partidas for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Guarda solo si nadie guardó antes desde otro equipo. Devuelve la versión nueva, o 0 si hubo choque.
create or replace function public.guardar_partida(p_datos text, p_base integer, p_equipo text, p_marca text)
returns integer language plpgsql security invoker set search_path = '' as $$
declare v_nueva integer; v_yo jsonb;
begin
  v_yo := jsonb_build_object(left(p_equipo, 40), left(p_marca, 40));
  if p_base = 0 then
    insert into public.partidas as p (user_id, datos, equipos) values ((select auth.uid()), p_datos, v_yo)
      on conflict (user_id) do nothing returning p.version into v_nueva;
  else
    update public.partidas as p set datos = p_datos, version = p.version + 1, actualizada = now(),
        equipos = case when length(p.equipos::text) > 4000 then v_yo else p.equipos || v_yo end
      where p.user_id = (select auth.uid()) and p.version = p_base returning p.version into v_nueva;
  end if;
  return coalesce(v_nueva, 0);
end $$;

-- Borrar mi propia cuenta. La parte con permisos vive en un esquema que la API no publica.
create schema if not exists privado;
revoke all on schema privado from public;
grant usage on schema privado to authenticated;
create or replace function privado.borrar_mi_cuenta()
returns void language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
create or replace function public.borrar_cuenta()
returns void language sql security invoker set search_path = '' as $$
  select privado.borrar_mi_cuenta();
$$;

revoke all on function public.guardar_partida(text, integer, text, text) from public, anon;
revoke all on function public.borrar_cuenta() from public, anon;
revoke all on function privado.borrar_mi_cuenta() from public, anon;
grant execute on function public.guardar_partida(text, integer, text, text) to authenticated;
grant execute on function public.borrar_cuenta() to authenticated;
grant execute on function privado.borrar_mi_cuenta() to authenticated;