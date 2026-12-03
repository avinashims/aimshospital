import { useEffect, useState } from 'react';
import { publicApi } from '../api/client';

export default function Faq() {
  const [faqs, setFaqs] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    publicApi
      .faqs()
      .then(setFaqs)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="container section">
      <h1 className="page-title">Frequently asked questions</h1>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="faq-list">
        {faqs.map((f) => (
          <article key={f.id} className="card faq-item">
            <h3>{f.question}</h3>
            <p className="muted" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
              {f.answer}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}