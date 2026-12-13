create table if not exists public.user_learning_progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  passed_lessons text[] not null default '{}'::text[],
  practice_progress jsonb not null default '{}'::jsonb
    check (jsonb_typeof(practice_progress) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.user_learning_progress enable row level security;

drop policy if exists "Learners can read their own progress" on public.user_learning_progress;
create policy "Learners can read their own progress"
  on public.user_learning_progress for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Learners can create their own progress" on public.user_learning_progress;
create policy "Learners can create their own progress"
  on public.user_learning_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Learners can update their own progress" on public.user_learning_progress;
create policy "Learners can update their own progress"
  on public.user_learning_progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on table public.user_learning_progress from anon, public;
grant select, insert, update on table public.user_learning_progress to authenticated;
