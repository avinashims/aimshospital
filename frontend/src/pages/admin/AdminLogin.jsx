import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { adminApi } from '../../api/client';
import './AdminPages.css';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/admin';

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await adminApi.login(email, password);
      localStorage.setItem('aims_admin_token', data.token);
      localStorage.setItem('aims_admin', JSON.stringify(data.admin));
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="admin-login">
      <form className="card admin-login__card" onSubmit={submit}>
        <h1>Admin sign in</h1>
        <p className="muted">AIMS Hospital control panel</p>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
          Sign in
        </button>
        <p style={{ marginTop: '1rem', textAlign: 'center' }}>
          <Link to="/">← Back to website</Link>
        </p>
      </form>
    </div>
  );
}