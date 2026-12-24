import { useState } from 'react';
import { API_URL } from './api/config';

export default function Auth() {
  const urlParams = new URLSearchParams(window.location.search);
  const resetToken = urlParams.get('reset_token');
  const [isLogin, setIsLogin] = useState(true);
  const [showForgot, setShowForgot] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    mot_de_passe: '',
    siret_agent: '',
    numero_rsac: '',
    iban: ''
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const switchMode = ({ nextLogin = isLogin, nextForgot = false }) => {
    setIsLogin(nextLogin);
    setShowForgot(nextForgot);
    setError('');
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError('');
    setMessage('');

    let endpoint = isLogin ? '/auth/login' : '/auth/register';
    let payload = {
      ...formData,
      email: String(formData.email || '').trim().toLowerCase()
    };

    if (resetToken) {
      endpoint = '/auth/reset-password';
      payload = { token: resetToken, new_password: formData.mot_de_passe };
    } else if (showForgot) {
      endpoint = '/auth/forgot-password';
      payload = { email: String(formData.email || '').trim().toLowerCase() };
    } else if (isLogin) {
      payload = {
        email: String(formData.email || '').trim().toLowerCase(),
        mot_de_passe: formData.mot_de_passe
      };
    }

    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      let data = {};
      try {
        data = await res.json();
      } catch (jsonErr) {
        throw new Error("[AUTH-503] Le serveur d'authentification est momentanément indisponible. Veuillez réessayer dans quelques instants.");
      }
      if (!res.ok) throw new Error(data.error || data.erreur || `[AUTH-${res.status}] Identifiants ou accès non autorisé.`);

      if (resetToken) {
        setMessage(data.message || 'Mot de passe réinitialisé. Vous allez être redirigé.');
        setTimeout(() => { window.location.href = '/login'; }, 2000);
      } else if (showForgot) {
        setMessage(data.message || 'Un lien de réinitialisation a été envoyé à cette adresse.');
        setShowForgot(false);
      } else if (isLogin) {
        localStorage.setItem('partner_token', data.token);
        localStorage.setItem('partner_data', JSON.stringify(data.agent));
        window.location.href = '/dashboard';
      } else {
        setMessage(data.message || 'Inscription réussie. Votre compte est en attente de validation.');
        setIsLogin(true);
      }
    } catch (err) {
      const msg = err?.message || 'Erreur inconnue';
      if (msg.includes('Unexpected token') || msg.includes('is not valid JSON')) {
        setError("[AUTH-503] Le serveur est momentanément indisponible. Veuillez réessayer dans quelques instants.");
      } else {
        setError(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '13px 16px',
    backgroundColor: '#f3f4f6',
    border: '1px solid #e5e7eb',
    borderRadius: '12px',
    fontSize: '14px',
    color: '#111827',
    outline: 'none',
    boxSizing: 'border-box'
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'transparent', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      <div className="sp-ambient-bg" />
      <div style={{ width: '100%', maxWidth: '420px', backgroundColor: 'rgba(255, 255, 255, 0.92)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', borderRadius: '24px', padding: '36px 32px', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)', border: '1px solid rgba(255, 255, 255, 0.95)', boxSizing: 'border-box' }}>
        {/* En-tête Logo STACK Partners */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '28px' }}>
          <img
            src="/stack-logo-light.png"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/IMG_6804.png';
            }}
            alt="STACK"
            style={{ height: '34px', width: 'auto', objectFit: 'contain' }}
          />
          <span style={{ fontSize: '11px', fontWeight: '800', backgroundColor: '#f3f4f6', color: '#4b5563', padding: '4px 8px', borderRadius: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Partners
          </span>
        </div>

        {/* Sélecteur Connexion / Inscription façon pilule */}
        {!resetToken && !showForgot && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '24px' }}>
            <button type="button" onClick={() => switchMode({ nextLogin: true, nextForgot: false })} style={{ padding: '10px', borderRadius: '10px', border: isLogin ? 'none' : '1px solid #e5e7eb', backgroundColor: isLogin ? '#111827' : '#f3f4f6', color: isLogin ? '#ffffff' : '#6b7280', fontWeight: '600', fontSize: '13px', cursor: 'pointer' }}>
              Connexion
            </button>
            <button type="button" onClick={() => switchMode({ nextLogin: false, nextForgot: false })} style={{ padding: '10px', borderRadius: '10px', border: !isLogin ? 'none' : '1px solid #e5e7eb', backgroundColor: !isLogin ? '#111827' : '#f3f4f6', color: !isLogin ? '#ffffff' : '#6b7280', fontWeight: '600', fontSize: '13px', cursor: 'pointer' }}>
              Devenir Agent
            </button>
          </div>
        )}
        {showForgot && <div style={{ fontSize: '15px', fontWeight: '700', marginBottom: '16px', textAlign: 'center', color: '#111827' }}>Réinitialiser le mot de passe</div>}
        {resetToken && <div style={{ fontSize: '15px', fontWeight: '700', marginBottom: '16px', textAlign: 'center', color: '#111827' }}>Nouveau mot de passe</div>}

        {error && <div style={{ backgroundColor: '#fef2f2', color: '#dc2626', padding: '10px 14px', borderRadius: '10px', fontSize: '13px', marginBottom: '16px', fontWeight: '500' }}>{error}</div>}
        {message && <div style={{ backgroundColor: '#f0fdf4', color: '#16a34a', padding: '10px 14px', borderRadius: '10px', fontSize: '13px', marginBottom: '16px', fontWeight: '500' }}>{message}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {!isLogin && !showForgot && !resetToken && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input type="text" name="nom" placeholder="Nom" required value={formData.nom} onChange={handleChange} style={inputStyle} />
                <input type="text" name="prenom" placeholder="Prénom" required value={formData.prenom} onChange={handleChange} style={inputStyle} />
              </div>
              <input type="text" name="telephone" placeholder="Téléphone" value={formData.telephone} onChange={handleChange} style={inputStyle} />
              <input type="text" name="siret_agent" placeholder="Numéro SIRET (14 chiffres)" required value={formData.siret_agent} onChange={handleChange} style={inputStyle} />
              <input type="text" name="numero_rsac" placeholder="Numéro RSAC (Optionnel)" value={formData.numero_rsac} onChange={handleChange} style={inputStyle} />
              <input type="text" name="iban" placeholder="IBAN (Pour vos virements)" required value={formData.iban} onChange={handleChange} style={inputStyle} />
            </>
          )}
          {!resetToken && (
            <input type="email" name="email" placeholder="Adresse e-mail" required autoComplete="email" value={formData.email} onChange={handleChange} style={inputStyle} />
          )}
          {(!showForgot || resetToken) && (
            <input type="password" name="mot_de_passe" placeholder={resetToken ? 'Nouveau mot de passe' : 'Mot de passe'} required autoComplete={resetToken ? 'new-password' : 'current-password'} value={formData.mot_de_passe} onChange={handleChange} style={inputStyle} />
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              marginTop: '8px',
              padding: '14px',
              backgroundColor: '#111827',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              fontWeight: '600',
              fontSize: '14px',
              cursor: isSubmitting ? 'wait' : 'pointer',
              opacity: isSubmitting ? 0.72 : 1
            }}
          >
            {isSubmitting
              ? 'Traitement en cours...'
              : resetToken
                ? 'Enregistrer'
                : showForgot
                  ? 'Envoyer le lien'
                  : isLogin
                    ? 'Se connecter'
                    : 'Créer mon compte partenaire'}
          </button>
        </form>
        {isLogin && !resetToken && (
          <button
            type="button"
            onClick={() => switchMode({ nextLogin: true, nextForgot: !showForgot })}
            style={{ marginTop: '16px', width: '100%', background: 'none', border: 'none', color: '#6b7280', fontSize: '13px', fontWeight: '500', cursor: 'pointer', textDecoration: 'underline' }}
          >
            {showForgot ? 'Retour à la connexion' : 'Mot de passe oublié ?'}
          </button>
        )}
      </div>
    </div>
  );
}
