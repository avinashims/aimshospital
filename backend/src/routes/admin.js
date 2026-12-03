import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/async-handler.js';

const router = Router();

['get', 'post', 'put', 'patch', 'delete'].forEach((method) => {
  const original = router[method].bind(router);
  router[method] = (path, ...handlers) => {
    const wrapped = handlers.map((h) =>
      typeof h === 'function' && h.constructor.name === 'AsyncFunction' ? asyncHandler(h) : h
    );
    return original(path, ...wrapped);
  };
});

router.use(requireAuth);

// Dashboard stats
router.get('/stats', async (_req, res) => {
  const [depRows, docRows, pendingRows, totalRows] = await Promise.all([
    pool.query('SELECT COUNT(*) AS c FROM departments'),
    pool.query('SELECT COUNT(*) AS c FROM doctors'),
    pool.query("SELECT COUNT(*) AS c FROM appointments WHERE status = 'pending'"),
    pool.query('SELECT COUNT(*) AS c FROM appointments'),
  ]);
  res.json({
    departments: depRows[0][0].c,
    doctors: docRows[0][0].c,
    pendingAppointments: pendingRows[0][0].c,
    totalAppointments: totalRows[0][0].c,
  });
});

// Departments CRUD
router.get('/departments', async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM departments ORDER BY display_order, name');
  res.json(rows);
});

router.post(
  '/departments',
  body('name').trim().notEmpty(),
  body('slug').trim().notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { slug, name, short_description, description, image_url, display_order, is_published } =
      req.body;
    const [result] = await pool.query(
      `INSERT INTO departments (slug, name, short_description, description, image_url, display_order, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        name,
        short_description || null,
        description || null,
        image_url || null,
        display_order ?? 0,
        is_published !== false ? 1 : 0,
      ]
    );
    res.status(201).json({ id: result.insertId });
  }
);

router.put('/departments/:id', async (req, res) => {
  const { slug, name, short_description, description, image_url, display_order, is_published } =
    req.body;
  await pool.query(
    `UPDATE departments SET slug=?, name=?, short_description=?, description=?, image_url=?,
     display_order=?, is_published=? WHERE id=?`,
    [
      slug,
      name,
      short_description || null,
      description || null,
      image_url || null,
      display_order ?? 0,
      is_published ? 1 : 0,
      req.params.id,
    ]
  );
  res.json({ message: 'Updated' });
});

router.delete('/departments/:id', async (req, res) => {
  await pool.query('DELETE FROM departments WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// Doctors CRUD
router.get('/doctors', async (_req, res) => {
  const [rows] = await pool.query(
    `SELECT d.*, dep.name AS department_name FROM doctors d
     JOIN departments dep ON dep.id = d.department_id ORDER BY d.name`
  );
  res.json(rows);
});

router.post(
  '/doctors',
  body('name').trim().notEmpty(),
  body('department_id').isInt(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const fields = req.body;
    const [result] = await pool.query(
      `INSERT INTO doctors (department_id, name, qualifications, opd_days, opd_timings, bio, image_url, is_published)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        fields.department_id,
        fields.name,
        fields.qualifications || null,
        fields.opd_days || null,
        fields.opd_timings || null,
        fields.bio || null,
        fields.image_url || null,
        fields.is_published !== false ? 1 : 0,
      ]
    );
    res.status(201).json({ id: result.insertId });
  }
);

router.put('/doctors/:id', async (req, res) => {
  const f = req.body;
  await pool.query(
    `UPDATE doctors SET department_id=?, name=?, qualifications=?, opd_days=?, opd_timings=?,
     bio=?, image_url=?, is_published=? WHERE id=?`,
    [
      f.department_id,
      f.name,
      f.qualifications || null,
      f.opd_days || null,
      f.opd_timings || null,
      f.bio || null,
      f.image_url || null,
      f.is_published ? 1 : 0,
      req.params.id,
    ]
  );
  res.json({ message: 'Updated' });
});

router.delete('/doctors/:id', async (req, res) => {
  await pool.query('DELETE FROM doctors WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// Appointments
router.get('/appointments', async (req, res) => {
  const status = req.query.status;
  let sql = `
    SELECT a.*, d.name AS doctor_name, dep.name AS department_name
    FROM appointments a
    JOIN doctors d ON d.id = a.doctor_id
    JOIN departments dep ON dep.id = d.department_id`;
  const params = [];
  if (status) {
    sql += ' WHERE a.status = ?';
    params.push(status);
  }
  sql += ' ORDER BY a.created_at DESC';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
});

router.patch('/appointments/:id/status', async (req, res) => {
  const { status } = req.body;
  const allowed = ['pending', 'confirmed', 'cancelled', 'completed'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  await pool.query('UPDATE appointments SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ message: 'Updated' });
});

// FAQs
router.get('/faqs', async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM faqs ORDER BY display_order');
  res.json(rows);
});

router.post('/faqs', async (req, res) => {
  const { question, answer, display_order, is_published } = req.body;
  const [result] = await pool.query(
    'INSERT INTO faqs (question, answer, display_order, is_published) VALUES (?, ?, ?, ?)',
    [question, answer, display_order ?? 0, is_published !== false ? 1 : 0]
  );
  res.status(201).json({ id: result.insertId });
});

router.put('/faqs/:id', async (req, res) => {
  const { question, answer, display_order, is_published } = req.body;
  await pool.query(
    'UPDATE faqs SET question=?, answer=?, display_order=?, is_published=? WHERE id=?',
    [question, answer, display_order ?? 0, is_published ? 1 : 0, req.params.id]
  );
  res.json({ message: 'Updated' });
});

router.delete('/faqs/:id', async (req, res) => {
  await pool.query('DELETE FROM faqs WHERE id = ?', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// Site content (home hero, about, contact)
router.get('/content', async (_req, res) => {
  const [rows] = await pool.query('SELECT * FROM site_content ORDER BY content_key');
  res.json(rows);
});

router.put('/content/:key', async (req, res) => {
  const { title, body } = req.body;
  await pool.query(
    `INSERT INTO site_content (content_key, title, body) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE title=VALUES(title), body=VALUES(body)`,
    [req.params.key, title || null, body || null]
  );
  res.json({ message: 'Saved' });
});

export default router;