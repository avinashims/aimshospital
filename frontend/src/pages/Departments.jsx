import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/client';

export default function Departments() {
  const [list, setList] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    publicApi
      .departments()
      .then(setList)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="container section">
      <h1 className="page-title">Clinical departments</h1>
      <p className="muted">Specialized care across medical disciplines.</p>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="grid-3" style={{ marginTop: '1.5rem' }}>
        {list.map((dep) => (
          <Link key={dep.id} to={`/departments/${dep.slug}`} className="card dept-card">
            <h3>{dep.name}</h3>
            <p className="muted">{dep.short_description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}