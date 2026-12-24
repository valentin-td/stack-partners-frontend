// frontend/src/pages/ApercuPropositionPage.jsx
// Proposition Interactive Mobile personnalisee et trackee (/apercu/:token)
// 5 ecrans editoriaux fluides (60fps mobile), zero scroll-jacking, zero 3D lourde,
// ZERO photo/avatar fondateur ou agent, ZERO emoji, conditions STACK reelles exactes.

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { API_URL } from '../api/config';

const DEFAULT_CONDITIONS_RESUME =
  'Engagement 12 mois · 14 jours satisfait ou remboursé · TPE T600 inclus · TVA non applicable, art. 293 B du CGI';

const formatEuro = (val, decimals = 0) => {
  const num = Number(val) || 0;
  return `${num.toLocaleString('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })} €`;
};

function computeLiveRoi({ coutActuel, lapins, panier, planPrixMensuel }) {
  const ecoMensuelle = Math.round((Math.max(0, coutActuel) - Math.max(0, planPrixMensuel)) * 100) / 100;
  const ecoAnnuelle = Math.round(ecoMensuelle * 12);
  const caSauveMensuel = Math.round(Math.max(0, lapins) * Math.max(0, panier) * 0.8 * 100) / 100;
  const caSauveAnnuel = Math.round(caSauveMensuel * 12);
  const gainNetAnnuel = Math.round(ecoAnnuelle + caSauveAnnuel);
  return {
    ecoMensuelle,
    ecoAnnuelle,
    caSauveMensuel,
    caSauveAnnuel,
    gainNetAnnuel
  };
}

function normalizePlanKey(raw) {
  const up = String(raw || 'PRO').trim().toUpperCase();
  if (up === 'ESSENTIAL' || up === 'ESSENTIEL') return 'ESSENTIEL';
  if (up === 'PREMIUM') return 'PREMIUM';
  return 'PRO';
}

function normalizeWhatsAppPhone(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 10) return `33${digits.slice(1)}`;
  if (digits.startsWith('33')) return digits;
  return digits;
}

export default function ApercuPropositionPage({
  token,
  initialData = null,
  initialErrorStatus = null,
  apiBaseOverride = null
}) {
  const apiBase = String(apiBaseOverride || API_URL || '')
    .replace(/\/api\/partners\/?$/, '')
    .replace(/\/+$/, '');
  const [status, setStatus] = useState(
    initialData ? 'ready' : initialErrorStatus ? 'error' : 'loading'
  );
  const [errorCode, setErrorCode] = useState(initialErrorStatus);
  const [errorMessage, setErrorMessage] = useState(
    initialErrorStatus === 410
      ? 'Cette proposition personnalisée a expiré.'
      : initialErrorStatus === 404
        ? 'Cette proposition est introuvable.'
        : ''
  );
  const [data, setData] = useState(initialData);

  // Curseurs ROI interactifs (Ecran 3)
  const [coutActuel, setCoutActuel] = useState(() =>
    Number(initialData?.payload?.roi?.cout_actuel_mensuel ?? initialData?.payload?.roi?.cout_mensuel_actuel ?? 189)
  );
  const [lapinsMois, setLapinsMois] = useState(() =>
    Number(initialData?.payload?.roi?.nb_lapins_mois ?? initialData?.payload?.roi?.lapins_par_mois ?? 6)
  );
  const [planCode, setPlanCode] = useState(() =>
    normalizePlanKey(initialData?.payload?.roi?.plan_stack || initialData?.payload?.roi?.plan_code || 'PRO')
  );
  const roiTrackedRef = useRef(false);

  // Mini-formulaire demande d'installation (Ecran 5)
  const [showInstallForm, setShowInstallForm] = useState(false);
  const [installTel, setInstallTel] = useState(() =>
    String(initialData?.payload?.salon?.telephone || '')
  );
  const [installCreneau, setInstallCreneau] = useState('Cette semaine · Matin (9h-12h)');
  const [installSending, setInstallSending] = useState(false);
  const [installDone, setInstallDone] = useState(false);
  const [installError, setInstallError] = useState('');

  // Apercu mobile interactif (Ecran 2 : selection prestation)
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0);

  // Anti-auto-pollution (?preview=1)
  const isPreviewMode = useMemo(() => {
    if (typeof window === 'undefined') return false;
    try {
      return new URLSearchParams(window.location.search).get('preview') === '1';
    } catch (_) {
      return false;
    }
  }, []);

  const sendEvent = useCallback(
    (eventType, extra = {}, useBeacon = false) => {
      if (!token || isPreviewMode || typeof window === 'undefined') return;
      const endpoint = `${apiBase}/api/public/apercu/${encodeURIComponent(token)}/event`;
      const bodyObj = {
        event_type: eventType,
        preview: isPreviewMode,
        ...extra
      };
      const payloadStr = JSON.stringify(bodyObj);
      if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        try {
          const blob = new Blob([payloadStr], { type: 'text/plain;charset=UTF-8' });
          navigator.sendBeacon(endpoint, blob);
          return;
        } catch (_) {
          // fallback fetch
        }
      }
      fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: payloadStr,
        keepalive: Boolean(useBeacon)
      }).catch(() => {});
    },
    [apiBase, token, isPreviewMode]
  );

  // Meta robots noindex, nofollow + titre dynamique
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    let meta = document.querySelector('meta[name="robots"]');
    const created = !meta;
    const prevContent = meta ? meta.getAttribute('content') : null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');

    const salonNom = data?.payload?.salon?.nom_salon;
    if (salonNom) {
      document.title = `${salonNom} × STACK — Votre nouveau comptoir tout-en-un`;
    }

    return () => {
      if (created && meta && meta.parentNode) {
        meta.parentNode.removeChild(meta);
      } else if (meta && prevContent !== null) {
        meta.setAttribute('content', prevContent);
      }
    };
  }, [data?.payload?.salon?.nom_salon]);

  // Chargement du snapshot public figé
  useEffect(() => {
    if (initialData || initialErrorStatus || !token) return undefined;
    let cancelled = false;
    setStatus('loading');
    fetch(`${apiBase}/api/public/apercu/${encodeURIComponent(token)}`, {
      credentials: 'include'
    })
      .then(async (res) => {
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setErrorCode(res.status);
          setErrorMessage(json.erreur || json.error || 'Proposition indisponible.');
          setStatus('error');
          return;
        }
        setData(json);
        setCoutActuel(Number(json?.payload?.roi?.cout_actuel_mensuel ?? json?.payload?.roi?.cout_mensuel_actuel ?? 189));
        setLapinsMois(Number(json?.payload?.roi?.nb_lapins_mois ?? json?.payload?.roi?.lapins_par_mois ?? 6));
        setPlanCode(normalizePlanKey(json?.payload?.roi?.plan_stack || json?.payload?.roi?.plan_code || 'PRO'));
        setInstallTel(String(json?.payload?.salon?.telephone || ''));
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) {
          setErrorCode(500);
          setErrorMessage('Connexion momentanément indisponible.');
          setStatus('error');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [apiBase, token, initialData, initialErrorStatus]);

  // Tracking silencieux (view + duree via visibilitychange / pagehide + IntersectionObserver reveal)
  useEffect(() => {
    if (status !== 'ready' || typeof window === 'undefined') return undefined;

    sendEvent('view', { duration_delta_sec: 0 }, false);

    let activeStart = Date.now();
    const flushDuration = (useBeacon = true) => {
      const elapsedSec = Math.round((Date.now() - activeStart) / 1000);
      activeStart = Date.now();
      if (elapsedSec >= 2) {
        sendEvent('heartbeat', { duration_delta_sec: Math.min(elapsedSec, 600) }, useBeacon);
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushDuration(true);
      } else {
        activeStart = Date.now();
      }
    };
    const onPageHide = () => flushDuration(true);

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);

    // Transitions douces d'apparition au scroll (IntersectionObserver leger, 60fps)
    let observer = null;
    if (typeof IntersectionObserver !== 'undefined') {
      const nodes = document.querySelectorAll('[data-apercu-reveal]');
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('apercu-visible');
              if (
                entry.target.getAttribute('data-apercu-section') === 'roi' &&
                !roiTrackedRef.current
              ) {
                roiTrackedRef.current = true;
                sendEvent('opened_roi', {}, false);
              }
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 }
      );
      nodes.forEach((n) => observer.observe(n));
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
      if (observer) observer.disconnect();
    };
  }, [status, sendEvent]);

  const payload = data?.payload || {};
  const salon = payload.salon || {};
  const rawTarifs = payload.tarifs_stack || {};
  const tarifsMap = {
    ESSENTIEL: {
      nom: rawTarifs.ESSENTIEL?.nom || rawTarifs.ESSENTIAL?.nom || 'Essentiel',
      prix_mensuel: Number(rawTarifs.ESSENTIEL?.prix_mensuel ?? rawTarifs.ESSENTIAL?.prix_mensuel ?? 40.83),
      prix_annuel: Number(rawTarifs.ESSENTIEL?.prix_annuel ?? rawTarifs.ESSENTIAL?.prix_annuel ?? 490),
      prix_affiche: rawTarifs.ESSENTIEL?.prix_affiche || '490 €/an (40,83 €/mois)'
    },
    PRO: {
      nom: rawTarifs.PRO?.nom || 'Pro',
      prix_mensuel: Number(rawTarifs.PRO?.prix_mensuel ?? 69),
      prix_annuel: Number(rawTarifs.PRO?.prix_annuel ?? 690),
      prix_affiche: rawTarifs.PRO?.prix_affiche || '69 €/mois ou 690 €/an'
    },
    PREMIUM: {
      nom: rawTarifs.PREMIUM?.nom || 'Premium',
      prix_mensuel: Number(rawTarifs.PREMIUM?.prix_mensuel ?? 99),
      prix_annuel: Number(rawTarifs.PREMIUM?.prix_annuel ?? 990),
      prix_affiche: rawTarifs.PREMIUM?.prix_affiche || '99 €/mois ou 990 €/an'
    }
  };
  const selectedTarif = tarifsMap[planCode] || tarifsMap.PRO;
  const panierMoyen = Number(payload.roi?.panier_moyen ?? 45);

  const liveRoi = useMemo(
    () =>
      computeLiveRoi({
        coutActuel,
        lapins: lapinsMois,
        panier: panierMoyen,
        planPrixMensuel: Number(selectedTarif?.prix_mensuel ?? 69)
      }),
    [coutActuel, lapinsMois, panierMoyen, selectedTarif?.prix_mensuel]
  );

  const rawPrestations = payload.prestations_apercu || payload.prestations;
  const prestations = Array.isArray(rawPrestations) && rawPrestations.length > 0
    ? rawPrestations.slice(0, 3)
    : [
        { nom: 'Shampoing Coupe Brushing', prix: 54, duree: 45 },
        { nom: 'Balayage signature', prix: 118, duree: 120 },
        { nom: 'Coupe homme', prix: 29, duree: 30 }
      ];

  const conditionsResume = payload.conditions?.resume_ligne || payload.conditions?.resume || DEFAULT_CONDITIONS_RESUME;
  const waNumber = normalizeWhatsAppPhone(payload.contact?.whatsapp_intl || payload.whatsapp_contact || '');
  const smsSender = payload.sms_apercu?.expediteur || payload.sms_apercu?.sender_name || salon.sms_sender_name || 'VotreSalon';
  const waHref = waNumber
    ? `https://wa.me/${waNumber}?text=${encodeURIComponent(
        `Bonjour, je viens de consulter la proposition STACK pour ${salon.nom_salon || 'mon salon'} et j'ai une question.`
      )}`
    : `https://wa.me/?text=${encodeURIComponent(
        `Bonjour STACK, j'ai une question suite à la proposition pour ${salon.nom_salon || 'mon salon'}.`
      )}`;

  const handleInstallSubmit = async (e) => {
    e.preventDefault();
    setInstallSending(true);
    setInstallError('');
    try {
      const res = await fetch(`${apiBase}/api/public/apercu/${encodeURIComponent(token)}/install-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telephone: installTel,
          creneau: installCreneau
        })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.erreur || json.error || 'Impossible de valider votre demande.');
      }
      setInstallDone(true);
    } catch (err) {
      setInstallError(err.message || 'Erreur lors de la demande.');
    } finally {
      setInstallSending(false);
    }
  };

  const handlePrint = () => {
    sendEvent('printed_pdf', {}, false);
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  if (status === 'loading') {
    return (
      <main
        style={{
          minHeight: '100vh',
          backgroundColor: '#f7f5f0',
          color: '#111317',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif',
          padding: '24px'
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#059669' }}>
            STACK
          </div>
          <p style={{ marginTop: '10px', fontSize: '15px', color: '#475569' }}>
            Préparation de votre aperçu personnalisé...
          </p>
        </div>
      </main>
    );
  }

  if (status === 'error') {
    const isExpired = errorCode === 410;
    return (
      <main
        style={{
          minHeight: '100vh',
          backgroundColor: '#f7f5f0',
          color: '#111317',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif',
          padding: '24px'
        }}
      >
        <section
          style={{
            maxWidth: '440px',
            width: '100%',
            background: '#ffffff',
            borderRadius: '24px',
            padding: '32px 26px',
            border: '1px solid #e6e2d8',
            textAlign: 'center'
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#059669' }}>
            STACK · Proposition personnalisée
          </div>
          <h1 style={{ margin: '10px 0 8px', fontSize: '22px', fontWeight: 800 }}>
            {isExpired ? 'Cette proposition a expiré' : 'Proposition introuvable'}
          </h1>
          <p style={{ margin: '0 0 20px', fontSize: '14px', color: '#525866', lineHeight: 1.55 }}>
            {errorMessage ||
              (isExpired
                ? 'Le lien de validité de cet aperçu personnalisé est arrivé à échéance. Contactez votre conseiller STACK pour recevoir un lien actualisé.'
                : 'Vérifiez le lien reçu ou contactez votre conseiller STACK.')}
          </p>
          <a
            href="https://stack-app.fr"
            style={{
              display: 'inline-block',
              padding: '12px 20px',
              borderRadius: '999px',
              backgroundColor: '#111317',
              color: '#ffffff',
              textDecoration: 'none',
              fontSize: '13.5px',
              fontWeight: 700
            }}
          >
            Découvrir STACK
          </a>
        </section>
      </main>
    );
  }

  const activeService = prestations[selectedServiceIdx] || prestations[0];
  const acompteDemo = Math.max(10, Math.round((Number(activeService?.prix) || 40) * 0.3));

  return (
    <div
      className="apercu-page"
      style={{
        minHeight: '100vh',
        backgroundColor: '#f7f5f0',
        color: '#111317',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif',
        WebkitFontSmoothing: 'antialiased'
      }}
    >
      <style>{`
        .apercu-container {
          max-width: 720px;
          margin: 0 auto;
          padding: 20px 16px 56px;
        }
        .apercu-section {
          margin-bottom: 22px;
        }
        .apercu-card {
          background: #ffffff;
          border: 1px solid #e6e2d8;
          border-radius: 24px;
          padding: 24px 20px;
          box-shadow: 0 10px 30px rgba(17, 19, 23, 0.04);
        }
        [data-apercu-reveal] {
          opacity: 0;
          transform: translateY(14px);
          transition: opacity 0.42s ease, transform 0.42s ease;
        }
        [data-apercu-reveal].apercu-visible {
          opacity: 1;
          transform: translateY(0);
        }
        .apercu-slider {
          width: 100%;
          accent-color: #059669;
          cursor: pointer;
        }
        @media (min-width: 640px) {
          .apercu-container {
            padding: 36px 24px 72px;
          }
          .apercu-card {
            padding: 32px 30px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-apercu-reveal] {
            opacity: 1 !important;
            transform: none !important;
            transition: none !important;
          }
        }
        @media print {
          body, .apercu-page {
            background: #ffffff !important;
            color: #111317 !important;
          }
          [data-apercu-reveal] {
            opacity: 1 !important;
            transform: none !important;
          }
          .apercu-no-print {
            display: none !important;
          }
          .apercu-card {
            box-shadow: none !important;
            break-inside: avoid;
            border: 1px solid #d4d4d8 !important;
          }
        }
      `}</style>

      <div className="apercu-container">
        {isPreviewMode && (
          <div
            className="apercu-no-print"
            style={{
              marginBottom: '14px',
              padding: '9px 14px',
              borderRadius: '12px',
              background: '#111317',
              color: '#f8fafc',
              fontSize: '12px',
              fontWeight: 700,
              textAlign: 'center'
            }}
          >
            Mode aperçu conseiller — cette consultation n&apos;est pas comptabilisée dans le suivi prospect.
          </div>
        )}

        {/* =============================================================== */}
        {/* ECRAN 1 — LE CHOC VISUEL COMPTOIR (IMMEDIAT AU-DESSUS DE LA LIGNE) */}
        {/* =============================================================== */}
        <section className="apercu-section apercu-card" data-apercu-screen="1">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: '#059669'
              }}
            >
              Aperçu personnalisé
            </span>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b' }}>
              Lecture 60 sec
            </span>
          </div>

          <h1
            style={{
              margin: '0 0 6px',
              fontSize: 'clamp(26px, 5vw, 34px)',
              fontWeight: 900,
              letterSpacing: '-0.03em',
              lineHeight: 1.12
            }}
          >
            {salon.nom_salon || 'Votre Salon'} × STACK
          </h1>
          <p style={{ margin: '0 0 22px', fontSize: '15px', color: '#475569', fontWeight: 500 }}>
            Votre nouveau comptoir tout-en-un
          </p>

          {/* Mockup materiel realiste HD du terminal Stripe Reader T600 */}
          <div
            style={{
              background: 'linear-gradient(180deg, #efece4 0%, #e5e0d5 100%)',
              borderRadius: '22px',
              padding: '22px 16px 26px',
              position: 'relative',
              marginBottom: '20px'
            }}
          >
            <div
              style={{
                maxWidth: '520px',
                margin: '0 auto',
                background: 'linear-gradient(145deg, #1b1e25 0%, #0d0f13 100%)',
                borderRadius: '20px',
                padding: '12px 12px 16px',
                boxShadow: '0 24px 44px -14px rgba(17, 19, 23, 0.45), inset 0 1px 0 rgba(255,255,255,0.14)',
                border: '1px solid #2b2f38'
              }}
            >
              <div
                style={{
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: '#0e1014',
                  aspectRatio: '16 / 10',
                  position: 'relative'
                }}
              >
                {payload.t600_image_url ? (
                  <img
                    src={payload.t600_image_url}
                    alt={`Écran Stripe Reader T600 personnalisé pour ${salon.nom_salon || 'le salon'}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#f8fafc',
                      padding: '24px',
                      textAlign: 'center',
                      background: 'radial-gradient(circle at top right, #1f2937, #0e1014)'
                    }}
                  >
                    <div style={{ fontSize: '11px', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#34d399', marginBottom: '8px' }}>
                      Stripe Reader T600
                    </div>
                    <div style={{ fontSize: '22px', fontWeight: 800 }}>
                      {salon.nom_salon || 'Votre Salon'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '6px' }}>
                      Sans contact · Apple Pay · Carte bancaire
                    </div>
                  </div>
                )}
              </div>
              <div
                style={{
                  marginTop: '10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0 6px'
                }}
              >
                <span style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.12em', color: '#94a3b8', textTransform: 'uppercase' }}>
                  Stripe Reader T600 · Inclus
                </span>
                <span style={{ width: '32px', height: '4px', borderRadius: '999px', background: '#334155' }} />
              </div>
            </div>
          </div>

          {/* Note personnalisee post-visite — SIGNATURE TEXTE UNIQUEMENT, ZERO PHOTO/AVATAR */}
          {payload.note_post_visite && (
            <blockquote
              style={{
                margin: 0,
                padding: '16px 18px',
                borderRadius: '16px',
                background: '#f7f5f0',
                borderLeft: '3px solid #059669'
              }}
            >
              <p style={{ margin: '0 0 8px', fontSize: '14px', lineHeight: 1.55, color: '#1e293b' }}>
                {payload.note_post_visite}
              </p>
              <footer style={{ fontSize: '12px', fontWeight: 800, color: '#475569' }}>
                {payload.signature_texte || 'Équipe STACK'}
              </footer>
            </blockquote>
          )}
        </section>

        {/* =============================================================== */}
        {/* ECRAN 2 — L'EXPERIENCE VECUE PAR VOS CLIENTS                    */}
        {/* =============================================================== */}
        <section className="apercu-section apercu-card" data-apercu-reveal="true" data-apercu-screen="2">
          <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#059669', marginBottom: '6px' }}>
            Expérience client
          </div>
          <h2 style={{ margin: '0 0 16px', fontSize: '22px', fontWeight: 850, letterSpacing: '-0.02em' }}>
            Ce que vivent vos clients de la réservation à la caisse
          </h2>

          {/* 1. Apercu mobile interactif de la page de reservation */}
          <div
            style={{
              border: '1px solid #e6e2d8',
              borderRadius: '20px',
              overflow: 'hidden',
              marginBottom: '16px',
              background: '#fbfaf7'
            }}
          >
            {salon.photo_url && (
              <img
                src={salon.photo_url}
                alt={salon.nom_salon}
                style={{ width: '100%', height: '132px', objectFit: 'cover', display: 'block' }}
              />
            )}
            <div style={{ padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '15px' }}>{salon.nom_salon}</div>
                  {salon.adresse && (
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{salon.adresse}</div>
                  )}
                </div>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    padding: '4px 10px',
                    borderRadius: '999px',
                    background: 'rgba(5, 150, 105, 0.12)',
                    color: '#047857'
                  }}
                >
                  Acompte anti-lapin activé
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {prestations.map((p, idx) => {
                  const isSel = idx === selectedServiceIdx;
                  return (
                    <button
                      key={p.nom}
                      type="button"
                      onClick={() => setSelectedServiceIdx(idx)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '11px 13px',
                        borderRadius: '13px',
                        border: isSel ? '1.5px solid #111317' : '1px solid #e2e8f0',
                        background: isSel ? '#ffffff' : 'transparent',
                        cursor: 'pointer',
                        textAlign: 'left',
                        color: '#111317'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: 700 }}>{p.nom}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>{p.duree} min</div>
                      </div>
                      <div style={{ fontWeight: 800, fontSize: '14px' }}>{formatEuro(p.prix)}</div>
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  marginTop: '10px',
                  padding: '9px 12px',
                  borderRadius: '11px',
                  background: '#111317',
                  color: '#ffffff',
                  fontSize: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <span>Garantie anti-lapin sur ce créneau</span>
                <strong>Acompte {formatEuro(acompteDemo)}</strong>
              </div>
            </div>
          </div>

          {/* 2. Bulle SMS automatique d'avis Google */}
          <div
            style={{
              padding: '16px',
              borderRadius: '18px',
              background: '#f7f5f0',
              border: '1px solid #e6e2d8',
              marginBottom: '14px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#111317' }}>
                SMS envoyé automatiquement · Expéditeur : {smsSender}
              </span>
              <span style={{ fontSize: '11px', color: '#64748b' }}>Après la 1re visite</span>
            </div>
            <div
              style={{
                background: '#ffffff',
                borderRadius: '16px 16px 16px 4px',
                padding: '12px 14px',
                fontSize: '13px',
                lineHeight: 1.5,
                color: '#1e293b',
                border: '1px solid #e2e8f0'
              }}
            >
              {payload.sms_apercu?.message ||
                `Bonjour, merci pour votre visite chez ${salon.nom_salon || 'votre salon'}. Votre avis compte beaucoup pour nous.`}
            </div>
          </div>

          {/* 3. Bloc synthetique Caisse & Comptabilite */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '10px'
            }}
          >
            <div style={{ padding: '14px', borderRadius: '16px', border: '1px solid #e6e2d8' }}>
              <div style={{ fontSize: '13px', fontWeight: 800, marginBottom: '4px' }}>
                Encaissement en 2 clics
              </div>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#525866', lineHeight: 1.45 }}>
                Le panier s&apos;affiche instantanément sur votre T600. Ticket dématérialisé par e-mail ou SMS sans papier.
              </p>
            </div>
            <div style={{ padding: '14px', borderRadius: '16px', border: '1px solid #e6e2d8' }}>
              <div style={{ fontSize: '13px', fontWeight: 800, marginBottom: '4px' }}>
                Comptabilité le 1er du mois
              </div>
              <p style={{ margin: 0, fontSize: '12.5px', color: '#525866', lineHeight: 1.45 }}>
                Clôture Z quotidienne et envoi automatique de votre dossier comptable à votre expert-comptable.
              </p>
            </div>
          </div>
        </section>

        {/* =============================================================== */}
        {/* ECRAN 3 — LES CHIFFRES POUR VOTRE SALON (ROI INTERACTIF)        */}
        {/* =============================================================== */}
        <section
          className="apercu-section apercu-card"
          data-apercu-reveal="true"
          data-apercu-section="roi"
          data-apercu-screen="3"
        >
          <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#059669', marginBottom: '6px' }}>
            Les chiffres pour votre salon
          </div>
          <h2 style={{ margin: '0 0 6px', fontSize: '22px', fontWeight: 850, letterSpacing: '-0.02em' }}>
            Votre rentabilité estimée dès la première année
          </h2>
          <p style={{ margin: '0 0 18px', fontSize: '13.5px', color: '#525866' }}>
            Ajustez les 2 curseurs pour simuler votre situation réelle (logiciel + location TPE + rendez-vous non honorés).
          </p>

          {/* Selecteur de formule STACK reelle */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px', marginBottom: '18px' }}>
            {['ESSENTIEL', 'PRO', 'PREMIUM'].map((code) => {
              const t = tarifsMap[code];
              if (!t) return null;
              const isSelected = planCode === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setPlanCode(code);
                    if (!roiTrackedRef.current) {
                      roiTrackedRef.current = true;
                      sendEvent('opened_roi', {}, false);
                    }
                  }}
                  style={{
                    padding: '10px 8px',
                    borderRadius: '14px',
                    border: isSelected ? '1.5px solid #111317' : '1px solid #e2e8f0',
                    background: isSelected ? '#111317' : '#ffffff',
                    color: isSelected ? '#ffffff' : '#111317',
                    cursor: 'pointer',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 800 }}>{t.nom}</div>
                  <div style={{ fontSize: '11.5px', opacity: 0.85, marginTop: '2px' }}>
                    {formatEuro(t.prix_mensuel, code === 'ESSENTIEL' ? 2 : 0)}/mois
                  </div>
                </button>
              );
            })}
          </div>

          {/* 2 curseurs fluides */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
                <label htmlFor="slider-cout">Votre coût mensuel actuel (logiciel + TPE + SMS)</label>
                <span>{formatEuro(coutActuel)} / mois</span>
              </div>
              <input
                id="slider-cout"
                className="apercu-slider"
                type="range"
                min="0"
                max="500"
                step="10"
                value={coutActuel}
                onChange={(e) => {
                  setCoutActuel(Number(e.target.value));
                  if (!roiTrackedRef.current) {
                    roiTrackedRef.current = true;
                    sendEvent('opened_roi', {}, false);
                  }
                }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
                <label htmlFor="slider-lapins">Rendez-vous non honorés (« lapins ») par mois</label>
                <span>{lapinsMois} / mois (panier {formatEuro(panierMoyen)})</span>
              </div>
              <input
                id="slider-lapins"
                className="apercu-slider"
                type="range"
                min="0"
                max="30"
                step="1"
                value={lapinsMois}
                onChange={(e) => {
                  setLapinsMois(Number(e.target.value));
                  if (!roiTrackedRef.current) {
                    roiTrackedRef.current = true;
                    sendEvent('opened_roi', {}, false);
                  }
                }}
              />
            </div>
          </div>

          {/* Resultat chiffre mis en valeur */}
          <div
            style={{
              background: '#111317',
              color: '#ffffff',
              borderRadius: '20px',
              padding: '20px'
            }}
          >
            <div style={{ fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#34d399' }}>
              Gain net annuel estimé avec STACK {selectedTarif?.nom}
            </div>
            <div style={{ fontSize: 'clamp(30px, 6vw, 40px)', fontWeight: 900, letterSpacing: '-0.03em', margin: '6px 0 14px' }}>
              {liveRoi.gainNetAnnuel >= 0 ? `+${formatEuro(liveRoi.gainNetAnnuel)}` : formatEuro(liveRoi.gainNetAnnuel)} / an
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px' }}>
              <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '13px', padding: '11px 12px' }}>
                <div style={{ fontSize: '11px', color: '#cbd5e1' }}>Économie directe / an</div>
                <div style={{ fontSize: '16px', fontWeight: 800, marginTop: '2px' }}>
                  {liveRoi.ecoAnnuelle >= 0 ? `+${formatEuro(liveRoi.ecoAnnuelle)}` : formatEuro(liveRoi.ecoAnnuelle)}
                </div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '13px', padding: '11px 12px' }}>
                <div style={{ fontSize: '11px', color: '#cbd5e1' }}>CA récupéré anti-lapin / an</div>
                <div style={{ fontSize: '16px', fontWeight: 800, marginTop: '2px' }}>
                  +{formatEuro(liveRoi.caSauveAnnuel)}
                </div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: '13px', padding: '11px 12px' }}>
                <div style={{ fontSize: '11px', color: '#cbd5e1' }}>Tarif STACK {selectedTarif?.nom}</div>
                <div style={{ fontSize: '14px', fontWeight: 800, marginTop: '3px' }}>
                  {selectedTarif?.prix_affiche}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =============================================================== */}
        {/* ECRAN 4 — CHANGEMENT SANS STRESS (ZERO CHARGE MENTALE)          */}
        {/* =============================================================== */}
        <section className="apercu-section apercu-card" data-apercu-reveal="true" data-apercu-screen="4">
          <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#059669', marginBottom: '6px' }}>
            Transition accompagnée
          </div>
          <h2 style={{ margin: '0 0 18px', fontSize: '22px', fontWeight: 850, letterSpacing: '-0.02em' }}>
            Changement sans stress, zéro charge mentale
          </h2>

          <ol style={{ listStyle: 'none', margin: '0 0 18px', padding: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              {
                num: '01',
                titre: 'Nous récupérons votre base clients et vos tarifs',
                desc: 'Import sécurisé de votre fichier clients, prestations et rendez-vous futurs sans rien ressaisir.'
              },
              {
                num: '02',
                titre: 'Votre T600 arrive déjà configuré à votre image',
                desc: 'Écran d’accueil personnalisé, paiement sans contact et connexion caisse prêts dès l’ouverture du carton.'
              },
              {
                num: '03',
                titre: 'Démarrage ensemble 1 heure au salon + ligne directe locale',
                desc: 'Prise en main sur place avec votre équipe et interlocuteur dédié joignable directement.'
              }
            ].map((step) => (
              <li
                key={step.num}
                style={{
                  display: 'flex',
                  gap: '14px',
                  alignItems: 'flex-start',
                  padding: '14px',
                  borderRadius: '16px',
                  background: '#f7f5f0'
                }}
              >
                <span
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '10px',
                    background: '#111317',
                    color: '#ffffff',
                    fontSize: '12px',
                    fontWeight: 800,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  {step.num}
                </span>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, marginBottom: '3px' }}>{step.titre}</div>
                  <div style={{ fontSize: '13px', color: '#525866', lineHeight: 1.45 }}>{step.desc}</div>
                </div>
              </li>
            ))}
          </ol>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: '14px',
              border: '1px solid #e6e2d8',
              background: '#ffffff',
              fontSize: '12.5px',
              fontWeight: 600,
              color: '#334155',
              lineHeight: 1.5
            }}
          >
            <strong>Conditions transparentes :</strong> {conditionsResume}.
          </div>
        </section>

        {/* =============================================================== */}
        {/* ECRAN 5 — PASSAGE A L'ACTION SANS FRICTION                      */}
        {/* =============================================================== */}
        <section className="apercu-section apercu-card" data-apercu-reveal="true" data-apercu-screen="5">
          <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#059669', marginBottom: '6px' }}>
            Prochaine étape
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: '22px', fontWeight: 850, letterSpacing: '-0.02em' }}>
            On démarre quand vous voulez
          </h2>
          <p style={{ margin: '0 0 18px', fontSize: '13.5px', color: '#525866', lineHeight: 1.5 }}>
            Choisissez un créneau de 30 minutes pour lancer la préparation de {salon.nom_salon || 'votre salon'}, ou posez directement votre question.
          </p>

          <div className="apercu-no-print" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setShowInstallForm((v) => !v)}
              style={{
                width: '100%',
                padding: '15px 20px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: '#111317',
                color: '#ffffff',
                fontSize: '15px',
                fontWeight: 800,
                cursor: 'pointer'
              }}
            >
              Demander mon installation (30 min)
            </button>

            {showInstallForm && (
              <div
                style={{
                  padding: '18px',
                  borderRadius: '18px',
                  background: '#f7f5f0',
                  border: '1px solid #e6e2d8'
                }}
              >
                {installDone ? (
                  <div style={{ color: '#047857', fontWeight: 700, fontSize: '14px', lineHeight: 1.5 }}>
                    Votre demande d&apos;installation est bien enregistrée. Votre conseiller STACK vous recontacte très rapidement au {installTel}.
                  </div>
                ) : (
                  <form onSubmit={handleInstallSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div>
                      <label htmlFor="install-creneau" style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '5px' }}>
                        Créneau souhaité
                      </label>
                      <input
                        id="install-creneau"
                        type="text"
                        required
                        value={installCreneau}
                        onChange={(e) => setInstallCreneau(e.target.value)}
                        placeholder="Ex. Mardi matin 10h"
                        style={{
                          width: '100%',
                          boxSizing: 'border-box',
                          padding: '11px 13px',
                          borderRadius: '12px',
                          border: '1px solid #cbd5e1',
                          fontSize: '14px',
                          background: '#ffffff'
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor="install-tel" style={{ display: 'block', fontSize: '12px', fontWeight: 700, marginBottom: '5px' }}>
                        Votre téléphone
                      </label>
                      <input
                        id="install-tel"
                        type="tel"
                        required
                        value={installTel}
                        onChange={(e) => setInstallTel(e.target.value)}
                        placeholder="06 12 34 56 78"
                        style={{
                          width: '100%',
                          boxSizing: 'border-box',
                          padding: '11px 13px',
                          borderRadius: '12px',
                          border: '1px solid #cbd5e1',
                          fontSize: '14px',
                          background: '#ffffff'
                        }}
                      />
                    </div>
                    {installError && (
                      <div style={{ fontSize: '12.5px', color: '#b91c1c', fontWeight: 600 }}>
                        {installError}
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={installSending}
                      style={{
                        padding: '12px 18px',
                        borderRadius: '999px',
                        border: 'none',
                        backgroundColor: '#059669',
                        color: '#ffffff',
                        fontSize: '14px',
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      {installSending ? 'Envoi en cours...' : 'Confirmer mon créneau'}
                    </button>
                  </form>
                )}
              </div>
            )}

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sendEvent('clicked_whatsapp', {}, true)}
              style={{
                display: 'block',
                textAlign: 'center',
                padding: '14px 20px',
                borderRadius: '999px',
                border: '1.5px solid #111317',
                backgroundColor: '#ffffff',
                color: '#111317',
                fontSize: '14px',
                fontWeight: 800,
                textDecoration: 'none'
              }}
            >
              Poser une question sur WhatsApp
            </a>

            <div style={{ textAlign: 'center', marginTop: '6px' }}>
              <button
                type="button"
                onClick={handlePrint}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#525866',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                Imprimer / Enregistrer en PDF
              </button>
            </div>
          </div>
        </section>

        <footer style={{ textAlign: 'center', fontSize: '11.5px', color: '#64748b', marginTop: '12px' }}>
          Proposition confidentielle préparée par {payload.signature_texte || 'STACK'} · Valable jusqu&apos;au{' '}
          {data?.expires_at ? new Date(data.expires_at).toLocaleDateString('fr-FR') : '14 jours'}
        </footer>
      </div>
    </div>
  );
}
