import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../api/client';
import './AdminPages.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminApi.stats().then(setStats).catch(() => {});
  }, []);

  return (
    <>
      <header className="admin-page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="muted">Overview of hospital website data.</p>
      </header>
      {stats && (
        <div className="stat-grid">
          <div className="card stat-card">
            <strong>{stats.departments}</strong>
            <span className="muted">Departments</span>
          </div>
          <div className="card stat-card">
            <strong>{stats.doctors}</strong>
            <span className="muted">Doctors</span>
          </div>
          <div className="card stat-card">
            <strong>{stats.pendingAppointments}</strong>
            <span className="muted">Pending appointments</span>
          </div>
          <div className="card stat-card">
            <strong>{stats.totalAppointments}</strong>
            <span className="muted">Total appointments</span>
          </div>
        </div>
      )}
      <p style={{ marginTop: '2rem' }}>
        <Link to="/admin/appointments" className="btn btn-primary">
          Manage appointments
        </Link>
      </p>
    </>
  );
}