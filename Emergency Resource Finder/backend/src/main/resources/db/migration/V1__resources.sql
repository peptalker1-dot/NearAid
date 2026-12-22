create extension if not exists postgis;
create table resources(osm_id text primary key, name text not null, category text not null, phone text, hours text,
  location geography(point,4326) not null, fetched_at timestamptz not null default now());
create index resources_location on resources using gist(location);
