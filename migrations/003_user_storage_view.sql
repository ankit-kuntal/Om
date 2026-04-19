-- user_storage view: aggregates storage usage per user from the assets table
create or replace view user_storage as
select
  user_id,
  coalesce(sum(size_bytes), 0) as total_storage_bytes,
  count(*) as total_files
from assets
where deleted_at is null
group by user_id;
