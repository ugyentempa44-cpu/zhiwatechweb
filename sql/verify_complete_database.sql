-- ZhiwaTech complete database verification. Every object must show PRESENT.
select required_object,
case when to_regclass(required_object) is null then 'MISSING' else 'PRESENT' end as status
from (values
 ('public.profiles'),('public.listings'),('public.listing_media'),
 ('public.content_items'),('public.content_media'),('public.team_members'),
 ('public.inquiries'),('public.site_settings'),('public.hero_slides'),
 ('storage.buckets'),('storage.objects')
) x(required_object)
order by required_object;

-- Verify all expected public tables and columns.
select table_name,column_name,data_type,is_nullable,column_default
from information_schema.columns
where table_schema='public' and table_name in
('profiles','listings','listing_media','content_items','content_media','team_members','inquiries','site_settings','hero_slides')
order by table_name,ordinal_position;

-- Verify permanent media bucket.
select id,name,public,file_size_limit,allowed_mime_types
from storage.buckets where id='site-media';

-- Verify RLS policies.
select schemaname,tablename,policyname,roles,cmd
from pg_policies
where schemaname in('public','storage') and tablename in
('listings','listing_media','content_items','content_media','team_members','inquiries','site_settings','hero_slides','objects')
order by schemaname,tablename,policyname;

-- Version must show version 7, complete true and hero_slides true.
select setting_key,setting_value from public.site_settings
where setting_key='database_version';
