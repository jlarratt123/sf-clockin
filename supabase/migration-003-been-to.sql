-- Been To (manually marked bars you've visited)
create table public.been_to (
  user_id uuid references public.profiles on delete cascade not null,
  bar_id text not null,
  created_at timestamptz default now(),
  primary key (user_id, bar_id)
);

alter table public.been_to enable row level security;

create policy "Users can view own been_to" on public.been_to
  for select using (auth.uid() = user_id);
create policy "Users can add been_to" on public.been_to
  for insert with check (auth.uid() = user_id);
create policy "Users can remove been_to" on public.been_to
  for delete using (auth.uid() = user_id);

-- Auto-mark been_to when user clocks in
create or replace function public.auto_mark_been_to()
returns trigger as $$
begin
  insert into public.been_to (user_id, bar_id)
  values (new.user_id, new.bar_id)
  on conflict (user_id, bar_id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_clock_in_mark_been
  after insert on public.clock_ins
  for each row execute function public.auto_mark_been_to();
