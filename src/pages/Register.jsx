import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Register() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    if (!acceptedTerms) {
      setError('Debes aceptar los términos y la política de privacidad.');
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
      },
    });

    if (signUpError) {
      setError(signUpError.message === 'User already registered'
        ? 'Este correo ya tiene una cuenta. Intenta iniciar sesión.'
        : 'No pudimos crear tu cuenta. Verifica los datos e inténtalo otra vez.');
      setLoading(false);
      return;
    }

    if (data.session && data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: fullName.trim(),
      });
      navigate('/');
    } else {
      setSuccess('¡Tu cuenta fue creada! Revisa tu correo para confirmar la dirección antes de iniciar sesión.');
    }
    setLoading(false);
  }

  return (
    <main className="auth-page">
      <Link to="/" className="auth-back"><ArrowLeft size={17} /> Volver al inicio</Link>
      <section className="auth-card auth-card-register">
        <Link to="/" className="auth-brand">
          <img src="/images/volunteen-logo.png" alt="" />
          <span>VOLUNTEEN<span>.</span></span>
        </Link>
        <div className="auth-kicker">TU PRIMER PASO EMPIEZA AQUÍ</div>
        <h1>Crea tu cuenta<span>.</span></h1>
        <p className="auth-intro">Únete a una comunidad de jóvenes que quieren aportar y aprender.</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="register-name">Nombre completo</label>
          <input id="register-name" type="text" autoComplete="name" placeholder="Tu nombre" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={100} required />

          <label htmlFor="register-email">Correo electrónico</label>
          <input id="register-email" type="email" autoComplete="email" placeholder="tunombre@correo.com" value={email} onChange={(e) => setEmail(e.target.value)} required />

          <label htmlFor="register-password">Contraseña</label>
          <div className="auth-password">
            <input id="register-password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="Mínimo 8 caracteres" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
          </div>

          <label htmlFor="register-confirm">Confirma tu contraseña</label>
          <input id="register-confirm" type="password" autoComplete="new-password" placeholder="Escribe tu contraseña otra vez" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />

          <label className="auth-terms">
            <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} />
            <span>He leído y acepto los términos y la política de privacidad de VOLUNTEEN.</span>
          </label>

          {error && <p className="auth-error" role="alert">{error}</p>}
          {success && <p className="auth-success" role="status">{success}</p>}
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Creando cuenta...' : 'Crear mi cuenta'} <ArrowRight size={17}/></button>
        </form>

        <p className="auth-switch">¿Ya tienes una cuenta? <Link to="/login">Inicia sesión</Link></p>
      </section>
      <p className="auth-footnote">VOLUNTEER · LEARN · GROW</p>
    </main>
  );
}
