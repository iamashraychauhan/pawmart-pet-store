import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '/';
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setBusy(true);
    setError('');
    try {
      await register(form.name, form.email, form.password);
      navigate(redirect);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container auth">
      <form className="panel" onSubmit={submit}>
        <h1>Create your account</h1>
        <label>Name<input required value={form.name} onChange={set('name')} /></label>
        <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
        <label>Password<input type="password" required minLength={6} value={form.password} onChange={set('password')} /></label>
        <label>Confirm password<input type="password" required value={form.confirm} onChange={set('confirm')} /></label>
        {error && <p className="alert">{error}</p>}
        <button className="btn btn-block btn-lg" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
        <p className="muted">Already have an account? <Link to={`/login?redirect=${encodeURIComponent(redirect)}`}>Log in</Link></p>
      </form>
    </div>
  );
}
