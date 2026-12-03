import { useEffect, useState } from 'react';
import { adminApi } from '../../api/client';

const statuses = ['', 'pending', 'confirmed', 'cancelled', 'completed'];

export default function AdminAppointments() {
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [error, setError] = useState('');

  function load(status = filter) {
    adminApi
      .appointments(status || undefined)
      .then(setList)
      .catch((e) => setError(e.message));
  }

  useEffect(() => {
    load(filter);
  }, [filter]);

  async function setStatus(id, status) {
    await adminApi.setAppointmentStatus(id, status);
    load(filter);
  }

  return (
    <>
      <header className="admin-page-header">
        <h1 className="page-title">Appointments</h1>
      </header>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="form-group" style={{ maxWidth: 220 }}>
        <label>Status filter</label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          {statuses.map((s) => (
            <option key={s || 'all'} value={s}>
              {s || 'All'}
            </option>
          ))}
        </select>
      </div>
      <div className="table-wrap card" style={{ marginTop: '1rem' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Phone</th>
              <th>Doctor</th>
              <th>Date</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((row) => (
              <tr key={row.id}>
                <td>{row.patient_name}</td>
                <td>{row.patient_phone}</td>
                <td>
                  {row.doctor_name}
                  <br />
                  <span className="muted" style={{ fontSize: '0.8rem' }}>
                    {row.department_name}
                  </span>
                </td>
                <td>
                  {row.preferred_date}
                  {row.preferred_time ? ` ${row.preferred_time}` : ''}
                </td>
                <td>{row.status}</td>
                <td>
                  {row.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setStatus(row.id, 'confirmed')}
                      >
                        Confirm
                      </button>{' '}
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => setStatus(row.id, 'cancelled')}
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}