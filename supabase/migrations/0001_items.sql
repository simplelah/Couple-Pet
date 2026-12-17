create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 500),
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create index items_user_id_idx on public.items (user_id);

alter table public.items enable row level security;

create policy "own items: select" on public.items for select to authenticated using ((select auth.uid()) = user_id);
create policy "own items: insert" on public.items for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own items: update" on public.items for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own items: delete" on public.items for delete to authenticated using ((select auth.uid()) = user_id);
