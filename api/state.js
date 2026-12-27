import { sql } from '@vercel/postgres';

/**
 * Serverless API สำหรับดึงและบันทึกข้อมูล EduTech Portal บน Vercel Postgres
 * - GET  /api/state  -> ดึงข้อมูลล่าสุดทั้งหมด
 * - POST /api/state  -> บันทึก/อัปเดตข้อมูลทั้งหมด
 */
export default async function handler(req, res) {
  // รองรับ CORS กรณีทดสอบข้ามโดเมน
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    // ตรวจสอบว่ามีตารางพร้อมใช้งานแล้วหรือยัง
    await sql`
      CREATE TABLE IF NOT EXISTS portal_state (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `;

    if (req.method === 'GET') {
      const { rows } = await sql`
        SELECT data, updated_at FROM portal_state WHERE id = 'main' LIMIT 1;
      `;

      if (!rows.length) {
        return res.status(200).json({ ok: true, data: null });
      }
      return res.status(200).json({
        ok: true,
        data: rows[0].data,
        updatedAt: rows[0].updated_at
      });
    }

    if (req.method === 'POST') {
      const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      if (!payload || typeof payload !== 'object') {
        return res.status(400).json({ ok: false, error: 'Invalid JSON payload' });
      }

      const jsonStr = JSON.stringify(payload);
      await sql`
        INSERT INTO portal_state (id, data, updated_at)
        VALUES ('main', ${jsonStr}::jsonb, NOW())
        ON CONFLICT (id)
        DO UPDATE SET data = EXCLUDED.data, updated_at = NOW();
      `;

      return res.status(200).json({ ok: true, savedAt: new Date().toISOString() });
    }

    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  } catch (err) {
    console.error('Vercel Postgres API error:', err);
    return res.status(500).json({ ok: false, error: err.message });
  }
}
