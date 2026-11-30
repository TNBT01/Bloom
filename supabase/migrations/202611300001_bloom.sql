-- Private data; all visitor access goes through the Edge Function.
create table public.bloom_gifts (
  id uuid primary key default gen_random_uuid(),
  config jsonb not null,
  audio_bytes integer not null check (audio_bytes between 0 and 5000000),
  audio_path text,
  state text not null default 'pending' check (state in ('pending','ready')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '72 hours')
);
create index bloom_gifts_expiry on public.bloom_gifts (expires_at);
alter table public.bloom_gifts enable row level security;
revoke all on public.bloom_gifts from anon, authenticated;
grant select,insert,update,delete on public.bloom_gifts to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('bloom-audio','bloom-audio',false,5000000,array['audio/mpeg','audio/mp4','audio/wav','audio/ogg','audio/aac'])
on conflict (id) do nothing;

-- Atomic capacity reservation: includes pending and expired records until physical deletion.
create or replace function public.bloom_reserve(p_config jsonb,p_bytes integer,p_extension text)
returns setof public.bloom_gifts language plpgsql security definer set search_path = '' as $$
declare v_id uuid := gen_random_uuid(); v_row public.bloom_gifts;
begin
  perform pg_catalog.pg_advisory_xact_lock(74239201);
  if p_bytes is null or p_bytes < 0 or p_bytes > 5000000 or (p_bytes > 0 and (p_extension is null or p_extension not in ('mp3','m4a','wav','ogg','aac'))) then raise exception 'invalid_audio'; end if;
  if (select coalesce(sum(audio_bytes),0) from public.bloom_gifts) + p_bytes > 800000000 then raise exception 'storage_capacity'; end if;
  if (select count(*) from public.bloom_gifts) >= 1200 then raise exception 'gift_capacity'; end if;
  if (select count(*) from public.bloom_gifts where created_at > now() - interval '1 hour') >= 60 then raise exception 'hourly_capacity'; end if;
  insert into public.bloom_gifts(id,config,audio_bytes,audio_path) values(v_id,p_config,p_bytes,case when p_bytes>0 then v_id::text || '.' || p_extension else null end) returning * into v_row;
  return next v_row;
end; $$;
revoke all on function public.bloom_reserve(jsonb,integer,text) from public,anon,authenticated;
grant execute on function public.bloom_reserve(jsonb,integer,text) to service_role;

-- Finalize after upload; a pending reservation cannot be revived after its cleanup deadline.
create or replace function public.bloom_finalize(p_id uuid) returns setof public.bloom_gifts
language sql security definer set search_path = '' as $$
  update public.bloom_gifts set state='ready',expires_at=now()+interval '72 hours'
  where id=p_id and state='pending' and created_at > now()-interval '15 minutes' returning *;
$$;
revoke all on function public.bloom_finalize(uuid) from public,anon,authenticated;
grant execute on function public.bloom_finalize(uuid) to service_role;
