import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import pool from '../config/db.js';
import { asyncHandler } from '../middleware/async-handler.js';

const router = Router();

router.get(
  '/departments',
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query(
      `SELECT id, slug, name, short_description, description, image_url
       FROM departments WHERE is_published = 1 ORDER BY display_order, name`
    );
    res.json(rows);
  })
);

router.get(
  '/departments/:slug',
  asyncHandler(async (req, res) => {
    const [rows] = await pool.query(
      `SELECT id, slug, name, short_description, description, image_url
       FROM departments WHERE slug = ? AND is_published = 1`,
      [req.params.slug]
    );
    if (!rows.length) return res.status(404).json({ message: 'Department not found' });
    res.json(rows[0]);
  })
);

router.get(
  '/doctors',
  asyncHandler(async (req, res) => {
    const { department_id, department_slug } = req.query;
    let sql = `
    SELECT d.id, d.name, d.qualifications, d.opd_days, d.opd_timings, d.bio, d.image_url,
           dep.id AS department_id, dep.name AS department_name, dep.slug AS department_slug
    FROM doctors d
    JOIN departments dep ON dep.id = d.department_id
    WHERE d.is_published = 1 AND dep.is_published = 1`;
    const params = [];
    if (department_id) {
      sql += ' AND d.department_id = ?';
      params.push(department_id);
    }
    if (department_slug) {
      sql += ' AND dep.slug = ?';
      params.push(department_slug);
    }
    sql += ' ORDER BY dep.display_order, dep.name, d.name';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  })
);

router.get(
  '/faqs',
  asyncHandler(async (_req, res) => {
    const [rows] = await pool.query(
      'SELECT id, question, answer FROM faqs WHERE is_published = 1 ORDER BY display_order'
    );
    res.json(rows);
  })
);

router.get(
  '/content/:key',
  asyncHandler(async (req, res) => {
    const [rows] = await pool.query(
      'SELECT content_key, title, body FROM site_content WHERE content_key = ?',
      [req.params.key]
    );
    if (!rows.length) return res.status(404).json({ message: 'Content not found' });
    res.json(rows[0]);
  })
);

router.post(
  '/appointments',
  body('doctor_id').isInt({ min: 1 }),
  body('patient_name').trim().notEmpty(),
  body('patient_phone').trim().notEmpty(),
  body('preferred_date').isDate(),
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    const {
      doctor_id,
      patient_name,
      patient_phone,
      patient_email,
      preferred_date,
      preferred_time,
      notes,
    } = req.body;
    const [doc] = await pool.query(
      'SELECT id FROM doctors WHERE id = ? AND is_published = 1',
      [doctor_id]
    );
    if (!doc.length) return res.status(400).json({ message: 'Invalid doctor' });
    const [result] = await pool.query(
      `INSERT INTO appointments
       (doctor_id, patient_name, patient_phone, patient_email, preferred_date, preferred_time, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        doctor_id,
        patient_name,
        patient_phone,
        patient_email || null,
        preferred_date,
        preferred_time || null,
        notes || null,
      ]
    );
    res.status(201).json({ id: result.insertId, message: 'Appointment request submitted' });
  })
);

export default router;