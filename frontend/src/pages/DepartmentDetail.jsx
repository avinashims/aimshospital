import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { publicApi } from '../api/client';

export default function DepartmentDetail() {
  const { slug } = useParams();
  const [dept, setDept] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    publicApi
      .department(slug)
      .then(setDept)
      .catch((e) => setError(e.message));
    publicApi
      .doctors(`department_slug=${encodeURIComponent(slug)}`)
      .then(setDoctors)
      .catch(() => {});
  }, [slug]);

  if (error) {
    return (
      <div className="container section">
        <div className="alert alert-error">{error}</div>
        <Link to="/departments">← Back to departments</Link>
      </div>
    );
  }

  if (!dept) {
    return (
      <div className="container section">
        <p className="muted">Loading…</p>
      </div>
    );
  }

  return (
    <div className="container section">
      <Link to="/departments" className="muted">
        ← All departments
      </Link>
      <h1 className="page-title">{dept.name}</h1>
      {dept.short_description && <p className="muted">{dept.short_description}</p>}
      {dept.description && (
        <div className="card" style={{ marginTop: '1.5rem', whiteSpace: 'pre-wrap' }}>
          {dept.description}
        </div>
      )}
      <h2 style={{ marginTop: '2rem', fontSize: '1.25rem' }}>Doctors in this department</h2>
      {doctors.length === 0 ? (
        <p className="muted">No doctors listed yet.</p>
      ) : (
        <div className="table-wrap" style={{ marginTop: '1rem' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Qualifications</th>
                <th>OPD days</th>
                <th>Timings</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((d) => (
                <tr key={d.id}>
                  <td>{d.name}</td>
                  <td>{d.qualifications}</td>
                  <td>{d.opd_days}</td>
                  <td>{d.opd_timings}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p style={{ marginTop: '1.5rem' }}>
        <Link to="/appointment" className="btn btn-primary">
          Book appointment
        </Link>
      </p>
    </div>
  );
}