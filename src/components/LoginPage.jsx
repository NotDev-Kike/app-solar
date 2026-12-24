import { useState } from 'react';
import { Icon } from './Sidebar.jsx';

export default function LoginPage({ onLogin, onSendPasswordReset }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsSubmitting(true);
    try {
      await onLogin({ email: email.trim(), password });
    } catch (loginError) {
      setError(getLoginErrorMessage(loginError));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function sendPasswordReset() {
    setError('');
    setMessage('');
    if (!email.trim()) {
      setError('Escribe tu correo para enviarte el enlace de recuperación.');
      return;
    }
    setIsSubmitting(true);
    try {
      await onSendPasswordReset(email.trim());
      setMessage('Si el correo pertenece a una cuenta, recibirás un enlace para crear una contraseña nueva.');
    } catch (resetError) {
      setError(`No se pudo enviar el enlace. ${resetError.message}`);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="login-brand"><span className="brand-mark"><Icon name="sun" size={21} strokeWidth={2.1} /></span><span>solar<span>desk</span></span></div>
        <p className="eyebrow">ESPACIO PERSONAL</p>
        <h1>Inicia sesión</h1>
        <p className="login-description">Accede a tus proyectos, cotizaciones y herramientas guardados de forma segura en la nube.</p>
        {error && <div className="alert alert-error" role="alert"><Icon name="alert" size={17} />{error}</div>}
        {message && <div className="alert alert-success" role="status">{message}</div>}
        <form onSubmit={submit}>
          <div className="login-fields">
            <label className="field"><span>Correo electrónico</span><input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="tu@correo.com" /></label>
            <label className="field"><span>Contraseña</span><input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Tu contraseña" /></label>
          </div>
          <button className="button button-primary login-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Verificando acceso...' : 'Entrar a SolarDesk'}</button>
        </form>
        <button className="login-reset-button" type="button" onClick={sendPasswordReset} disabled={isSubmitting}>¿Olvidaste o necesitas crear tu contraseña?</button>
        <p className="login-privacy"><Icon name="lock" size={15} />Tus datos están protegidos por tu cuenta y las reglas de acceso de la base de datos.</p>
      </section>
      <p className="login-footer">SolarDesk v1.0 · © Enrique</p>
    </main>
  );
}

function getLoginErrorMessage(error) {
  if (error.message?.toLowerCase().includes('invalid login credentials')) {
    return 'El correo o la contraseña no son correctos.';
  }
  if (error.message?.toLowerCase().includes('email not confirmed')) {
    return 'Confirma tu correo electrónico antes de iniciar sesión.';
  }
  return `No se pudo iniciar sesión. ${error.message}`;
}
