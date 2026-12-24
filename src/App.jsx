// src/App.jsx
// Point d'entree du routeur React et verification du token JWT partenaire

import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom';
import Auth from './Auth';
import Dashboard from './Dashboard';
import { isTokenExpired } from './utils/jwt';

const FRONTEND_PRO_URL = (
  import.meta.env.VITE_FRONTEND_PRO_URL || 'https://stack-app.fr'
).replace(/\/+$/, '');

function ApercuRedirect() {
  const { token } = useParams();
  const location = useLocation();
  const search = location.search || '';
  const targetUrl = `${FRONTEND_PRO_URL}/apercu/${encodeURIComponent(token || '')}${search}`;

  useEffect(() => {
    window.location.replace(targetUrl);
  }, [targetUrl]);

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f7f5f0',
        color: '#111317',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", sans-serif',
        padding: '24px',
        textAlign: 'center'
      }}
    >
      <div>
        <div style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#059669' }}>
          STACK
        </div>
        <p style={{ marginTop: '10px', fontSize: '14px', color: '#475569' }}>
          Redirection vers votre proposition personnalisée...
        </p>
        <a href={targetUrl} style={{ color: '#059669', fontSize: '13px', fontWeight: 700 }}>
          Ouvrir directement
        </a>
      </div>
    </main>
  );
}

function App() {
  const rawToken = localStorage.getItem('partner_token');
  const tokenValide = rawToken && !isTokenExpired(rawToken) ? rawToken : null;

  if (rawToken && !tokenValide) {
    localStorage.removeItem('partner_token');
    localStorage.removeItem('partner_data');
  }

  return (
    <Router>
      <Routes>
        <Route path="/apercu/:token" element={<ApercuRedirect />} />
        <Route path="/login" element={!tokenValide ? <Auth /> : <Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={tokenValide ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="*" element={<Navigate to={tokenValide ? '/dashboard' : '/login'} />} />
      </Routes>
    </Router>
  );
}

export default App;
