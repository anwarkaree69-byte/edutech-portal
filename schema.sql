-- ตารางสำหรับเก็บสถานะรวมของ EduTech Portal (ผู้ใช้, แอป, บริบทโรงเรียน, แบรนด์, Audit Log)
CREATE TABLE IF NOT EXISTS portal_state (
  id TEXT PRIMARY KEY,
  data JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- สร้างแถวเริ่มต้นสำหรับเก็บข้อมูลหลักของระบบ
INSERT INTO portal_state (id, data)
VALUES ('main', '{}'::jsonb)
ON CONFLICT (id) DO NOTHING;