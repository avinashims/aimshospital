import { useEffect, useState } from 'react';
import { adminApi } from '../../api/client';

const KEYS = [
  { key: 'home_hero', label: 'Home hero' },
  { key: 'contact', label: 'Contact page' },
];

export default function AdminContent() {
  const [selected, setSelected] = useState(KEYS[0].key);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const item = KEYS.find((k) => k.key === selected);
    if (!item) return;
    adminApi
      .contentList()
      .then((rows) => {
        const row = rows.find((r) => r.content_key === selected);
        setTitle(row?.title || '');
        setBody((row?.body || '').replace(/\\n/g, '\n'));
      })
      .catch((e) => setError(e.message));
  }, [selected]);

  async function save(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await adminApi.saveContent(selected, { title, body });
      setMessage('Saved.');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <header className="admin-page-header">
        <h1 className="page-title">Site content</h1>
        <p className="muted">Edit text shown on public pages.</p>
      </header>
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}
      <form className="card modal-form" onSubmit={save}>
        <div className="form-group">
          <label>Section</label>
          <select value={selected} onChange={(e) => setSelected(e.target.value)}>
            {KEYS.map((k) => (
              <option key={k.key} value={k.key}>
                {k.label}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="form-group">
          <label>Body</label>
          <textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary">
          Save content
        </button>
      </form>
    </>
  );
}