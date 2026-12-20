import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    const { data, error: loginError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (loginError) {
      setError('No pudimos iniciar sesión. Revisa tu correo y contraseña.');
      setLoading(false);
      return;
    }

    const fullName = data.user.user_metadata?.full_name;
    if (fullName) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: fullName,
      });
    }

    setLoading(false);
    navigate('/');
  }

  return (
    <main className="auth-page">
      <Link to="/" className="auth-back"><ArrowLeft size={17} /> Volver al inicio</Link>
      <section className="auth-card">
        <Link to="/" className="auth-brand">
          <img src="/images/volunteen-logo.png" alt="" />
          <span>VOLUNTEEN<span>.</span></span>
        </Link>
        <div className="auth-kicker">QUÉ BUENO TENERTE DE VUELTA</div>
        <h1>Inicia sesión<span>.</span></h1>
        <p className="auth-intro">Entra a tu espacio y sigue formando parte del cambio.</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="login-email">Correo electrónico</label>
          <input id="login-email" type="email" autoComplete="email" placeholder="tunombre@correo.com" value={email} onChange={(e) => setEmail(e.target.value)} required />

          <label htmlFor="login-password">Contraseña</label>
          <div className="auth-password">
            <input id="login-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Tu contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
          </div>

          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Ingresando...' : 'Iniciar sesión'} <ArrowRight size={17}/></button>
        </form>

        <p className="auth-switch">¿Todavía no tienes cuenta? <Link to="/registro">Regístrate aquí</Link></p>
      </section>
      <p className="auth-footnote">VOLUNTEER · LEARN · GROW</p>
    </main>
  );
}
