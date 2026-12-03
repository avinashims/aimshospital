import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/client';

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    publicApi.departments().then(setDepartments).catch(() => {});
  }, []);

  useEffect(() => {
    const q = filter ? `department_id=${filter}` : '';
    publicApi
      .doctors(q)
      .then(setDoctors)
      .catch((e) => setError(e.message));
  }, [filter]);

  return (
    <div className="container section">
      <h1 className="page-title">Panel of doctors</h1>
      <p className="muted">Browse specialists by department.</p>
      <div className="form-group" style={{ maxWidth: 320, marginTop: '1rem' }}>
        <label htmlFor="dept-filter">Filter by department</label>
        <select id="dept-filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="table-wrap card" style={{ marginTop: '1rem', padding: 0 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Speciality</th>
              <th>Doctor</th>
              <th>Qualifications</th>
              <th>OPD days</th>
              <th>Timings</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d.id}>
                <td>{d.department_name}</td>
                <td>{d.name}</td>
                <td>{d.qualifications}</td>
                <td>{d.opd_days}</td>
                <td>{d.opd_timings}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ marginTop: '1.5rem' }}>
        <Link to="/appointment" className="btn btn-accent">
          Book with a doctor
        </Link>
      </p>
    </div>
  );
}