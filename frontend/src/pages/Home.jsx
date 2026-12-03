import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../api/client';
import './Home.css';

export default function Home() {
  const [hero, setHero] = useState({ title: 'AIMS Multispeciality Hospital', body: '' });
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    publicApi.content('home_hero').then(setHero).catch(() => {});
    publicApi.departments().then((d) => setDepartments(d.slice(0, 4))).catch(() => {});
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <p className="hero__eyebrow">Compassionate care, clinical excellence</p>
          <h1 className="hero__title">{hero.title}</h1>
          <p className="hero__text">{hero.body}</p>
          <div className="hero__actions">
            <Link to="/appointment" className="btn btn-accent">
              Book appointment
            </Link>
            <Link to="/departments" className="btn btn-ghost hero__btn-light">
              Explore departments
            </Link>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2 className="page-title">Clinical departments</h2>
        <p className="muted section__lead">Multispeciality services under one roof.</p>
        <div className="grid-3">
          {departments.map((dep) => (
            <Link key={dep.id} to={`/departments/${dep.slug}`} className="card dept-card">
              <h3>{dep.name}</h3>
              <p className="muted">{dep.short_description}</p>
              <span className="dept-card__more">Learn more →</span>
            </Link>
          ))}
        </div>
        <p className="section__more">
          <Link to="/departments">View all departments</Link>
        </p>
      </section>

      <section className="cta-strip">
        <div className="container cta-strip__inner">
          <div>
            <h2>Panel of doctors</h2>
            <p className="muted">Specialists across OPD days and timings.</p>
          </div>
          <Link to="/doctors" className="btn btn-primary">
            Find a doctor
          </Link>
        </div>
      </section>
    </>
  );
}