import { useEffect, useState } from 'react';
import { adminApi } from '../../api/client';

const empty = {
  slug: '',
  name: '',
  short_description: '',
  description: '',
  image_url: '',
  display_order: 0,
  is_published: true,
};

export default function AdminDepartments() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  function load() {
    adminApi.departments().then(setList).catch((e) => setError(e.message));
  }

  useEffect(() => {
    load();
  }, []);

  function openNew() {
    setEditId(null);
    setForm({ ...empty });
  }

  function openEdit(row) {
    setEditId(row.id);
    setForm({
      slug: row.slug,
      name: row.name,
      short_description: row.short_description || '',
      description: row.description || '',
      image_url: row.image_url || '',
      display_order: row.display_order,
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
      await adminApi.saveDepartment(form, editId);
      setForm(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this department and its doctors?')) return;
    await adminApi.deleteDepartment(id);
    load();
  }

  return (
    <>
      <header className="admin-page-header">
        <h1 className="page-title">Departments</h1>
      </header>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="crud-toolbar">
        <button type="button" className="btn btn-primary" onClick={openNew}>
          Add department
        </button>
      </div>
      {form && (
        <form className="card modal-form" onSubmit={save} style={{ marginBottom: '1.5rem' }}>
          <h2>{editId ? 'Edit' : 'New'} department</h2>
          <div className="form-group">
            <label>Name *</label>
            <input required value={form.name} onChange={(e) => updateField('name', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Slug *</label>
            <input required value={form.slug} onChange={(e) => updateField('slug', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Short description</label>
            <input
              value={form.short_description}
              onChange={(e) => updateField('short_description', e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Full description</label>
            <textarea value={form.description} onChange={(e) => updateField('description', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Image URL</label>
            <input value={form.image_url} onChange={(e) => updateField('image_url', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Display order</label>
            <input
              type="number"
              value={form.display_order}
              onChange={(e) => updateField('display_order', Number(e.target.value))}
            />
          </div>
          <label style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) => updateField('is_published', e.target.checked)}
            />
            Published on website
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
              <th>Slug</th>
              <th>Order</th>
              <th>Published</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.slug}</td>
                <td>{row.display_order}</td>
                <td>{row.is_published ? 'Yes' : 'No'}</td>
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