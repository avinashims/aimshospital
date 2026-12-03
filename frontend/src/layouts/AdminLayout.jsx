import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import './AdminLayout.css';
import '../pages/admin/AdminPages.css';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/departments', label: 'Departments' },
  { to: '/admin/doctors', label: 'Doctors' },
  { to: '/admin/appointments', label: 'Appointments' },
  { to: '/admin/faqs', label: 'FAQs' },
  { to: '/admin/content', label: 'Site content' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem('aims_admin') || '{}');

  function logout() {
    localStorage.removeItem('aims_admin_token');
    localStorage.removeItem('aims_admin');
    navigate('/admin/login');
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">AIMS Admin</div>
        <nav className="admin-nav">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => (isActive ? 'admin-nav__link active' : 'admin-nav__link')}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar__foot">
          <p className="admin-user">{admin.name || admin.email}</p>
          <Link to="/" className="admin-nav__link">
            View website
          </Link>
          <button type="button" className="btn btn-ghost admin-logout" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>
      <div className="admin-main">
        <Outlet />
      </div>
    </div>
  );
}