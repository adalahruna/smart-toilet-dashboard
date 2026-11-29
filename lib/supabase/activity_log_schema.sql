-- ============================================
-- ACTIVITY LOG TABLE - SMART TOILET DASHBOARD
-- ============================================
-- Jalankan SQL ini di Supabase SQL Editor untuk membuat activity log table

-- Tabel untuk menyimpan semua activity history
CREATE TABLE IF NOT EXISTS activity_log (
  id BIGSERIAL PRIMARY KEY,
  room_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  description TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index untuk query yang cepat (dengan IF NOT EXISTS untuk menghindari duplicate)
CREATE INDEX IF NOT EXISTS idx_activity_log_room_id ON activity_log(room_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON activity_log(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_log_room_created ON activity_log(room_id, created_at DESC);

-- Enable Realtime untuk activity_log
ALTER PUBLICATION supabase_realtime ADD TABLE activity_log;

-- Enable RLS
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- Drop existing policies first (if they exist) to avoid conflicts
DROP POLICY IF EXISTS "Allow public read access on activity_log" ON activity_log;
DROP POLICY IF EXISTS "Allow authenticated insert on activity_log" ON activity_log;

-- Policy untuk allow public read
CREATE POLICY "Allow public read access on activity_log"
ON activity_log FOR SELECT
USING (true);

-- Policy untuk allow authenticated insert
CREATE POLICY "Allow authenticated insert on activity_log"
ON activity_log FOR INSERT
WITH CHECK (true);

-- View untuk latest activities (last 50)
CREATE OR REPLACE VIEW latest_activity_log AS
SELECT 
  id,
  room_id,
  event_type,
  description,
  metadata,
  created_at
FROM activity_log
ORDER BY created_at DESC
LIMIT 50;

-- Function untuk insert activity log dengan deduplication
-- (Prevent duplicate events dalam 5 detik)
CREATE OR REPLACE FUNCTION log_activity(
  p_room_id TEXT,
  p_event_type TEXT,
  p_description TEXT,
  p_metadata JSONB DEFAULT NULL
)
RETURNS BIGINT AS $$
DECLARE
  v_last_event_time TIMESTAMPTZ;
  v_id BIGINT;
BEGIN
  -- Check last event of same type dalam 5 detik
  SELECT created_at INTO v_last_event_time
  FROM activity_log
  WHERE room_id = p_room_id 
    AND event_type = p_event_type
  ORDER BY created_at DESC
  LIMIT 1;
  
  -- Jika ada event baru dalam 5 detik, skip
  IF v_last_event_time IS NOT NULL 
     AND (NOW() - v_last_event_time) < INTERVAL '5 seconds' THEN
    RETURN -1;  -- Duplicate skipped
  END IF;
  
  -- Insert baru
  INSERT INTO activity_log (room_id, event_type, description, metadata)
  VALUES (p_room_id, p_event_type, p_description, p_metadata)
  RETURNING id INTO v_id;
  
  RETURN v_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Event Type Examples:
-- ============================================
-- "room_enter"       - Orang masuk toilet
-- "room_exit"        - Orang keluar toilet
-- "alert_triggered"  - Alert kebersihan triggered
-- "alert_dismissed"  - Alert kebersihan dismissed
-- "sanitize_marked"  - Sanitasi tercatat
-- "system_online"    - Sistem online
-- "system_offline"   - Sistem offline
-- "data_reset"       - Reset counter/data

-- ============================================
-- Usage Examples:
-- ============================================
-- SELECT log_activity('toilet_a', 'room_enter', 'Pengunjung pertama masuk', 
--   '{"visitor_count": 1}'::jsonb);
-- 
-- SELECT log_activity('toilet_a', 'alert_triggered', 'Cleanliness < 60%',
--   '{"score": 55}'::jsonb);
