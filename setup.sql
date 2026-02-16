-- Run these commands in your Supabase SQL Editor

-- Create table for Bookmarks
create table bookmarks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  title text not null,
  url text not null,
  created_at timestamptz default now()
);

-- Enable RLS
alter table bookmarks enable row level security;

-- Policies
create policy "Individuals can create bookmarks." on bookmarks for
    insert with check (auth.uid() = user_id);

create policy "Individuals can view their own bookmarks. " on bookmarks for
    select using (auth.uid() = user_id);

create policy "Individuals can delete their own bookmarks." on bookmarks for
    delete using (auth.uid() = user_id);

-- Enable Realtime for table
alter publication supabase_realtime add table bookmarks;
