import { useEffect, useState } from 'react';
import { publicApi } from '../api/client';

export default function Contact() {
  const [content, setContent] = useState({ title: 'Contact Us', body: '' });

  useEffect(() => {
    publicApi.content('contact').then(setContent).catch(() => {});
  }, []);

  return (
    <div className="container section">
      <h1 className="page-title">{content.title}</h1>
      <div className="card contact-block">
        <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>{content.body}</p>
      </div>
    </div>
  );
}