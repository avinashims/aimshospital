import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbDir = process.env.DATABASE_DIR || path.join(__dirname, '../../database');
const skipCreate = process.env.DB_SKIP_CREATE === 'true';
const schemaFile = skipCreate ? 'schema-tables.sql' : 'schema.sql';
const schemaPath = path.join(dbDir, schemaFile);

function mysqlSslOption() {
  if (process.env.DB_SSL !== 'true') return undefined;
  return { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false' };
}

async function main() {
  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    ssl: mysqlSslOption(),
  };

  if (skipCreate) {
    config.database = process.env.DB_NAME || 'aims_hospital';
  }

  const connection = await mysql.createConnection(config);

  const schema = fs.readFileSync(schemaPath, 'utf8');
  await connection.query(schema);

  if (!skipCreate) {
    await connection.changeUser({ database: process.env.DB_NAME || 'aims_hospital' });
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@aimshospital.local';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  const hash = await bcrypt.hash(adminPassword, 10);

  const [existing] = await connection.query('SELECT id FROM admins WHERE email = ?', [adminEmail]);
  if (!existing.length) {
    await connection.query(
      'INSERT INTO admins (email, password_hash, name) VALUES (?, ?, ?)',
      [adminEmail, hash, 'System Admin']
    );
    console.log(`Admin created: ${adminEmail} / ${adminPassword}`);
  }

  const [deptCount] = await connection.query('SELECT COUNT(*) AS c FROM departments');
  if (deptCount[0].c === 0) {
    await connection.query(
      `INSERT INTO departments (slug, name, short_description, display_order) VALUES
       ('cardiology', 'Cardiology', 'Comprehensive cardiac care and interventional cardiology.', 1),
       ('ent', 'ENT', 'Ear, nose & throat services with modern technology.', 2),
       ('orthopedics', 'Orthopedics', 'Bone & joint care and rehabilitation.', 3),
       ('paediatrics', 'Paediatrics & Neonatology', 'Care for children and newborns.', 4)`
    );

    const [depts] = await connection.query('SELECT id, slug FROM departments');
    const bySlug = Object.fromEntries(depts.map((d) => [d.slug, d.id]));

    await connection.query(
      `INSERT INTO doctors (department_id, name, qualifications, opd_days, opd_timings) VALUES
       (?, 'Dr. Sample Cardiologist', 'M.D., D.M. (Cardiology)', 'Mon–Sat', '10 am – 4 pm'),
       (?, 'Dr. Sample ENT', 'M.S. (ENT)', 'Mon–Sat', '10 am – 2 pm'),
       (?, 'Dr. Sample Orthopedic', 'M.S. (Orthopedics)', 'Mon–Fri', '11 am – 5 pm')`,
      [bySlug.cardiology, bySlug.ent, bySlug.orthopedics]
    );

    await connection.query(
      `INSERT INTO faqs (question, answer, display_order) VALUES
       ('How can I book an appointment?', 'Use the Book Appointment page on this website or call our reception.', 1),
       ('What are emergency contact numbers?', 'Call our 24x7 helpline listed on the Contact page.', 2)`
    );

    await connection.query(
      `INSERT INTO site_content (content_key, title, body) VALUES
       ('home_hero', 'AIMS Multispeciality Hospital', 'Compassionate care across specialties — departments, expert doctors, and easy appointment booking.'),
       ('contact', 'Contact Us', 'Phone: +91 00000 00000\\nEmail: info@aimshospital.local\\nAddress: Your City, India')`
    );
    console.log('Sample departments, doctors, FAQs, and content seeded.');
  }

  await connection.end();
  console.log('Database setup complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});