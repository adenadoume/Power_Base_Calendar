-- Run this in the Supabase SQL editor to create the table for Power Calendar

CREATE TABLE IF NOT EXISTS location_weeks (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  type varchar(10) NOT NULL CHECK (type IN ('athens', 'paleros')),
  start_date date NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security (allow anon read/write for this simple app)
ALTER TABLE location_weeks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all" ON location_weeks
  FOR ALL
  TO anon
  USING (true)
  WITH CHECK (true);
