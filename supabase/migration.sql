-- SF Clock-In Database Schema
-- Run this in Supabase SQL Editor (https://supabase.com/dashboard > SQL Editor)

-- 1. Profiles table (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique,
  display_name text,
  avatar_url text,
  created_at timestamptz default now()
);

-- 2. Clock-ins (core social content)
create table public.clock_ins (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles on delete cascade not null,
  bar_id text not null,
  caption text default '',
  drinks int default 1,
  photo_url text,
  created_at timestamptz default now()
);

-- 3. Clock-in companions (who you're drinking with)
create table public.clock_in_companions (
  id uuid default gen_random_uuid() primary key,
  clock_in_id uuid references public.clock_ins on delete cascade not null,
  companion_id uuid references public.profiles on delete cascade not null,
  unique(clock_in_id, companion_id)
);

-- 4. Friendships
create table public.friendships (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles on delete cascade not null,
  friend_id uuid references public.profiles on delete cascade not null,
  status text default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz default now(),
  unique(user_id, friend_id)
);

-- 5. Favorites (bookmarked bars)
create table public.favorites (
  user_id uuid references public.profiles on delete cascade not null,
  bar_id text not null,
  created_at timestamptz default now(),
  primary key (user_id, bar_id)
);

-- Indexes for performance
create index idx_clock_ins_user on public.clock_ins(user_id);
create index idx_clock_ins_bar on public.clock_ins(bar_id);
create index idx_clock_ins_created on public.clock_ins(created_at desc);
create index idx_friendships_user on public.friendships(user_id);
create index idx_friendships_friend on public.friendships(friend_id);

-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.clock_ins enable row level security;
alter table public.clock_in_companions enable row level security;
alter table public.friendships enable row level security;
alter table public.favorites enable row level security;

-- RLS Policies

-- Profiles: anyone can read, users can update their own
create policy "Profiles are viewable by everyone" on public.profiles
  for select using (true);
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- Clock-ins: anyone can read, users can insert/delete their own
create policy "Clock-ins are viewable by everyone" on public.clock_ins
  for select using (true);
create policy "Users can insert own clock-ins" on public.clock_ins
  for insert with check (auth.uid() = user_id);
create policy "Users can delete own clock-ins" on public.clock_ins
  for delete using (auth.uid() = user_id);

-- Companions: anyone can read, clock-in owner can manage
create policy "Companions are viewable by everyone" on public.clock_in_companions
  for select using (true);
create policy "Clock-in owner can add companions" on public.clock_in_companions
  for insert with check (
    auth.uid() = (select user_id from public.clock_ins where id = clock_in_id)
  );

-- Friendships: involved users can read, users can manage their own requests
create policy "Users can view own friendships" on public.friendships
  for select using (auth.uid() = user_id or auth.uid() = friend_id);
create policy "Users can send friend requests" on public.friendships
  for insert with check (auth.uid() = user_id);
create policy "Users can update friendships sent to them" on public.friendships
  for update using (auth.uid() = friend_id);
create policy "Users can delete own friendships" on public.friendships
  for delete using (auth.uid() = user_id or auth.uid() = friend_id);

-- Favorites: users can manage their own
create policy "Users can view own favorites" on public.favorites
  for select using (auth.uid() = user_id);
create policy "Users can add favorites" on public.favorites
  for insert with check (auth.uid() = user_id);
create policy "Users can remove favorites" on public.favorites
  for delete using (auth.uid() = user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', 'User'),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture', null)
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Storage bucket for clock-in photos
insert into storage.buckets (id, name, public) values ('clock-in-photos', 'clock-in-photos', true);

-- Storage policies
create policy "Anyone can view photos" on storage.objects
  for select using (bucket_id = 'clock-in-photos');
create policy "Authenticated users can upload photos" on storage.objects
  for insert with check (bucket_id = 'clock-in-photos' and auth.role() = 'authenticated');
create policy "Users can delete own photos" on storage.objects
  for delete using (bucket_id = 'clock-in-photos' and auth.uid()::text = (storage.foldername(name))[1]);
