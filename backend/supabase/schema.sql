-- Run this in your Supabase project's SQL Editor.
-- Stores one encrypted-at-rest JSON snapshot per user with strict Row Level Security.

create table if not exists public.user_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_snapshots enable row level security;

create policy "Users can read their own snapshot"
  on public.user_snapshots for select
  using (auth.uid() = user_id);

create policy "Users can insert their own snapshot"
  on public.user_snapshots for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own snapshot"
  on public.user_snapshots for update
  using (auth.uid() = user_id);

create policy "Users can delete their own snapshot"
  on public.user_snapshots for delete
  using (auth.uid() = user_id);

-- Allows a signed-in user to delete their own account from inside the app
-- (required by Apple App Store Guideline 5.1.1(v) and Google Play).
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;
