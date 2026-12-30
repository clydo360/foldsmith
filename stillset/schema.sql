create table public.shoots (
 id uuid primary key default gen_random_uuid(),
 photographer uuid not null references auth.users on delete cascade,
 title text not null check(length(title) between 1 and 80),
 filenames jsonb not null check(jsonb_array_length(filenames) between 1 and 30),
 link uuid unique,
 ready boolean not null default false,
 created_at timestamptz not null default now()
);
create index shoots_owner on public.shoots(photographer);
create table public.responses(
 id uuid primary key default gen_random_uuid(),
 shoot uuid not null references public.shoots on delete cascade,
 reviewer text not null check(length(reviewer) between 1 and 64),
 frames jsonb not null check(octet_length(frames::text)<150000),
 created_at timestamptz not null default now()
);
create index response_shoot on public.responses(shoot);
create table public.registrations(id bigint generated always as identity primary key, ts timestamptz default now());
alter table public.shoots enable row level security;
alter table public.responses enable row level security;
alter table public.registrations enable row level security;
revoke all on public.shoots,public.responses,public.registrations from public,anon,authenticated;
grant select,insert,update,delete on public.shoots,public.responses,public.registrations to service_role;
grant usage on sequence public.registrations_id_seq to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('proofs','proofs',false,1500000,array['image/jpeg']);
