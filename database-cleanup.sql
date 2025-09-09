-- Gabbai CRM Database Cleanup
-- Run this in your Supabase SQL Editor to clean all data

-- Delete all members first (due to foreign key constraints)
DELETE FROM members;

-- Delete all families
DELETE FROM families;

-- Reset the ID sequences to start from 1 again
ALTER SEQUENCE families_id_seq RESTART WITH 1;
ALTER SEQUENCE members_id_seq RESTART WITH 1;

-- Verify cleanup
SELECT 'Cleanup Complete!' as status,
       (SELECT COUNT(*) FROM families) as families_count,
       (SELECT COUNT(*) FROM members) as members_count;