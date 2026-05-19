
-- Create native PostgreSQL users table
CREATE TABLE gb_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text NOT NULL UNIQUE,
  password_hash text,
  salt text,
  anon_credential text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Drop old FK constraints that pointed to profiles
ALTER TABLE journal_entries DROP CONSTRAINT journal_entries_user_id_fkey;
ALTER TABLE mood_entries DROP CONSTRAINT mood_entries_user_id_fkey;

-- Ensure unique constraint on mood_entries exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'mood_entries_user_id_date_key'
  ) THEN
    ALTER TABLE mood_entries ADD CONSTRAINT mood_entries_user_id_date_key UNIQUE(user_id, date);
  END IF;
END$$;
