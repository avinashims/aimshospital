import { useEffect, useState } from 'react';
import { publicApi } from '../api/client';

const empty = {
  doctor_id: '',
  patient_name: '',
  patient_phone: '',
  patient_email: '',
  preferred_date: '',
  preferred_time: '',
  notes: '',
};

export default function Appointment() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    publicApi.doctors().then(setDoctors).catch(() => {});
  }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await publicApi.bookAppointment({
        ...form,
        doctor_id: Number(form.doctor_id),
      });
      setSuccess('Your appointment request has been submitted. Our team will contact you.');
      setForm(empty);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container section" style={{ maxWidth: 560 }}>
      <h1 className="page-title">Book appointment</h1>
      <p className="muted">Select a doctor and preferred visit date.</p>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <form className="card" onSubmit={submit} style={{ marginTop: '1.5rem' }}>
        <div className="form-group">
          <label htmlFor="doctor_id">Doctor *</label>
          <select
            id="doctor_id"
            required
            value={form.doctor_id}
            onChange={(e) => update('doctor_id', e.target.value)}
          >
            <option value="">Select doctor</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {d.department_name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="patient_name">Patient name *</label>
          <input
            id="patient_name"
            required
            value={form.patient_name}
            onChange={(e) => update('patient_name', e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="patient_phone">Phone *</label>
          <input
            id="patient_phone"
            required
            value={form.patient_phone}
            onChange={(e) => update('patient_phone', e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="patient_email">Email</label>
          <input
            id="patient_email"
            type="email"
            value={form.patient_email}
            onChange={(e) => update('patient_email', e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="preferred_date">Preferred date *</label>
          <input
            id="preferred_date"
            type="date"
            required
            value={form.preferred_date}
            onChange={(e) => update('preferred_date', e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="preferred_time">Preferred time</label>
          <input
            id="preferred_time"
            placeholder="e.g. 10:00 AM"
            value={form.preferred_time}
            onChange={(e) => update('preferred_time', e.target.value)}
          />
        </div>
        <div className="form-group">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Submit request
        </button>
      </form>
    </div>
  );
}