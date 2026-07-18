-- BlogPress Row Level Security Policies
-- Run this AFTER creating the tables from supabase-schema.sql

-- ═══ POSTS ═══
alter table posts enable row level security;

-- Public: can read published posts
create policy "Public can read published posts"
  on posts for select
  using (status = 'published');

-- Authenticated: full access to all posts (including drafts)
create policy "Admin can do everything with posts"
  on posts for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ═══ AD UNITS ═══
alter table ad_units enable row level security;

-- Public: can read enabled ads
create policy "Public can read enabled ads"
  on ad_units for select
  using (enabled = true);

-- Authenticated: full access
create policy "Admin can do everything with ads"
  on ad_units for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ═══ SETTINGS ═══
alter table settings enable row level security;

-- Public: can read all settings
create policy "Public can read settings"
  on settings for select
  using (true);

-- Authenticated: can write settings
create policy "Admin can write settings"
  on settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ═══ MESSAGES ═══
alter table messages enable row level security;

-- Public: can insert messages (contact form)
create policy "Public can submit messages"
  on messages for insert
  with check (true);

-- Authenticated: can read and update messages
create policy "Admin can manage messages"
  on messages for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- ═══ SUBSCRIBERS ═══
alter table subscribers enable row level security;

-- Public: can insert (subscribe)
create policy "Public can subscribe"
  on subscribers for insert
  with check (true);

-- Authenticated: can read subscribers
create policy "Admin can read subscribers"
  on subscribers for select
  using (auth.role() = 'authenticated');
