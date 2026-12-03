import { useEffect, useState } from 'react';
import { adminApi } from '../../api/client';

const empty = {
  department_id: '',
  name: '',
  qualifications: '',
  opd_days: '',
  opd_timings: '',
  bio: '',
  image_url: '',
  is_published: true,
};

export default function AdminDoctors() {
  const [list, setList] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  function load() {
    adminApi.doctors().then(setList).catch((e) => setError(e.message));
    adminApi.departments().then(setDepartments);
  }

  useEffect(() => {
    load();
  }, []);

  function openEdit(row) {
    setEditId(row.id);
    setForm({
      department_id: String(row.department_id),
      name: row.name,
      qualifications: row.qualifications || '',
      opd_days: row.opd_days || '',
      opd_timings: row.opd_timings || '',
      bio: row.bio || '',
      image_url: row.image_url || '',
      is_published: !!row.is_published,
    });
  }

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, department_id: Number(form.department_id) };
      await adminApi.saveDoctor(payload, editId);
      setForm(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this doctor?')) return;
    await adminApi.deleteDoctor(id);
    load();
  }

  return (
    <>
      <header className="admin-page-header">
        <h1 className="page-title">Doctors</h1>
      </header>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="crud-toolbar">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditId(null);
            setForm({ ...empty });
          }}
        >
          Add doctor
        </button>
      </div>
      {form && (
        <form className="card modal-form" onSubmit={save} style={{ marginBottom: '1.5rem' }}>
          <h2>{editId ? 'Edit' : 'New'} doctor</h2>
          <div className="form-group">
            <label>Department *</label>
            <select
              required
              value={form.department_id}
              onChange={(e) => updateField('department_id', e.target.value)}
            >
              <option value="">Select</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Name *</label>
            <input required value={form.name} onChange={(e) => updateField('name', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Qualifications</label>
            <input value={form.qualifications} onChange={(e) => updateField('qualifications', e.target.value)} />
          </div>
          <div className="form-group">
            <label>OPD days</label>
            <input value={form.opd_days} onChange={(e) => updateField('opd_days', e.target.value)} />
          </div>
          <div className="form-group">
            <label>OPD timings</label>
            <input value={form.opd_timings} onChange={(e) => updateField('opd_timings', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Bio</label>
            <textarea value={form.bio} onChange={(e) => updateField('bio', e.target.value)} />
          </div>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => updateField('is_published', e.target.checked)}
            />
            Published
          </label>
          <div style={{ marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary">
              Save
            </button>
            <button type="button" className="btn btn-ghost" style={{ marginLeft: 8 }} onClick={() => setForm(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}
      <div className="table-wrap card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Department</th>
              <th>OPD</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.department_name}</td>
                <td>
                  {row.opd_days} {row.opd_timings}
                </td>
                <td>
                  <button type="button" className="btn btn-ghost" onClick={() => openEdit(row)}>
                    Edit
                  </button>{' '}
                  <button type="button" className="btn btn-danger" onClick={() => remove(row.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}