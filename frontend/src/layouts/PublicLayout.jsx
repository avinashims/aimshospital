import { Link, NavLink, Outlet } from 'react-router-dom';
import './PublicLayout.css';

const nav = [
  { to: '/', label: 'Home', end: true },
  { to: '/departments', label: 'Departments' },
  { to: '/doctors', label: 'Doctors' },
  { to: '/appointment', label: 'Book Appointment' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {
  return (
    <div className="site">
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="logo">
            <span className="logo__mark">AIMS</span>
            <span className="logo__sub">Multispeciality Hospital</span>
          </Link>
          <nav className="site-nav">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <Link to="/appointment" className="btn btn-accent hide-mobile">
            Book Visit
          </Link>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container site-footer__inner">
          <p>© {new Date().getFullYear()} AIMS Multispeciality Hospital. All rights reserved.</p>
          <Link to="/admin/login" className="footer-admin">
            Admin
          </Link>
        </div>
      </footer>
    </div>
  );
}