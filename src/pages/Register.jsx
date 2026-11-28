import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import AuthShell from './AuthShell';
import { Alert } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../utils/api';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your full name.';
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;
    setBusy(true);
    try {
      const signedIn = await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      if (signedIn) navigate('/', { replace: true });
      else navigate('/login', { replace: true, state: { notice: 'Account created. Sign in to continue.' } });
    } catch (err) {
      setError(errorMessage(err, 'Could not create the account.'));
      setBusy(false);
    }
  };

  const field = (name, label, type = 'text', auto) => (
    <label className="field">
      <span>{label}</span>
      <input name={name} type={type} autoComplete={auto} value={form[name]} onChange={set} aria-invalid={Boolean(errors[name])} />
      {errors[name] && <small className="field-error">{errors[name]}</small>}
    </label>
  );

  return (
    <AuthShell
      title="Create your account"
      subtitle="Set up access for your response team."
      footer={<>Already have an account? <Link to="/login">Sign in</Link></>}
    >
      <Alert>{error}</Alert>
      <form onSubmit={submit} noValidate className="form">
        {field('name', 'Full name', 'text', 'name')}
        {field('email', 'Email', 'email', 'email')}
        <label className="field">
          <span>Password</span>
          <div className="input-group">
            <input name="password" type={show ? 'text' : 'password'} autoComplete="new-password" value={form.password} onChange={set} aria-invalid={Boolean(errors.password)} />
            <button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password && <small className="field-error">{errors.password}</small>}
        </label>
        {field('confirm', 'Confirm password', show ? 'text' : 'password', 'new-password')}
        <button className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
