-- Want to Try (bookmarked bars to visit)
create table public.want_to_try (
  user_id uuid references public.profiles on delete cascade not null,
  bar_id text not null,
  created_at timestamptz default now(),
  primary key (user_id, bar_id)
);

alter table public.want_to_try enable row level security;

create policy "Users can view own want_to_try" on public.want_to_try
  for select using (auth.uid() = user_id);
create policy "Users can add want_to_try" on public.want_to_try
  for insert with check (auth.uid() = user_id);
create policy "Users can remove want_to_try" on public.want_to_try
  for delete using (auth.uid() = user_id);
