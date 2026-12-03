import { useEffect, useState } from 'react';
import { adminApi } from '../../api/client';

const empty = { question: '', answer: '', display_order: 0, is_published: true };

export default function AdminFaqs() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(null);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  function load() {
    adminApi.faqs().then(setList).catch((e) => setError(e.message));
  }

  useEffect(() => {
    load();
  }, []);

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save(e) {
    e.preventDefault();
    try {
      await adminApi.saveFaq(form, editId);
      setForm(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete FAQ?')) return;
    await adminApi.deleteFaq(id);
    load();
  }

  return (
    <>
      <header className="admin-page-header">
        <h1 className="page-title">FAQs</h1>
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
          Add FAQ
        </button>
      </div>
      {form && (
        <form className="card modal-form" onSubmit={save} style={{ marginBottom: '1.5rem' }}>
          <h2>{editId ? 'Edit' : 'New'} FAQ</h2>
          <div className="form-group">
            <label>Question</label>
            <input required value={form.question} onChange={(e) => updateField('question', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Answer</label>
            <textarea required value={form.answer} onChange={(e) => updateField('answer', e.target.value)} />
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
              <th>Question</th>
              <th>Order</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.map((row) => (
              <tr key={row.id}>
                <td>{row.question}</td>
                <td>{row.display_order}</td>
                <td>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      setEditId(row.id);
                      setForm({
                        question: row.question,
                        answer: row.answer,
                        display_order: row.display_order,
                        is_published: !!row.is_published,
                      });
                    }}
                  >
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