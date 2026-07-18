-- BlogPress Supabase Schema
-- Run this in the Supabase SQL Editor to create all required tables.

-- Posts
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  excerpt text,
  content text,
  featured_image_url text,
  category text,
  tags text[],
  meta_title text,
  meta_description text,
  og_image_url text,
  has_affiliate_links boolean default false,
  status text default 'draft',
  views int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  published_at timestamptz
);

-- Ad Units
create table if not exists ad_units (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  placement text not null,
  type text not null,
  content text,
  image_url text,
  link_url text,
  enabled boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Settings (key/value store)
create table if not exists settings (
  key text primary key,
  value text
);

-- Contact Messages
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text,
  message text,
  read boolean default false,
  created_at timestamptz default now()
);

-- Newsletter Subscribers
create table if not exists subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  subscribed_at timestamptz default now()
);

-- Helper function to increment post views
create or replace function increment_post_views(post_id uuid)
returns void as $$
begin
  update posts set views = views + 1 where id = post_id;
end;
$$ language plpgsql security definer;

-- Insert default settings
insert into settings (key, value) values
  ('site_title', 'BlogPress'),
  ('tagline', 'Insights, stories, and ideas'),
  ('affiliate_disclosure', 'Some of the links in our posts are affiliate links. This means if you click on the link and purchase the item, we may receive an affiliate commission at no extra cost to you.'),
  ('logo_url', ''),
  ('social_x', ''),
  ('social_instagram', ''),
  ('social_youtube', ''),
  ('analytics_id', '')
on conflict (key) do nothing;
