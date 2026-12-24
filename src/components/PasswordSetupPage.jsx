import { useState } from 'react';
import { Icon } from './Sidebar.jsx';

export default function PasswordSetupPage({ onSetPassword }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setIsSubmitting(true);
    try {
      await onSetPassword(password);
    } catch (passwordError) {
      setError(`No se pudo guardar la contraseña. ${passwordError.message}`);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="login-brand"><span className="brand-mark"><Icon name="sun" size={21} strokeWidth={2.1} /></span><span>solar<span>desk</span></span></div>
        <p className="eyebrow">CONFIGURACIÓN DE CUENTA</p>
        <h1>Define tu contraseña</h1>
        <p className="login-description">Elige una contraseña para proteger tu acceso a SolarDesk.</p>
        {error && <div className="alert alert-error" role="alert"><Icon name="alert" size={17} />{error}</div>}
        <form onSubmit={submit}>
          <div className="login-fields">
            <label className="field"><span>Nueva contraseña</span><input type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            <label className="field"><span>Repite la contraseña</span><input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>
          </div>
          <button className="button button-primary login-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Guardando...' : 'Guardar contraseña'}</button>
        </form>
        <p className="login-privacy"><Icon name="lock" size={15} />Usa al menos 8 caracteres y no compartas tu contraseña.</p>
      </section>
      <p className="login-footer">SolarDesk v1.0 · © Enrique</p>
    </main>
  );
}
