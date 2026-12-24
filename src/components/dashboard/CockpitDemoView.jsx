// src/components/dashboard/CockpitDemoView.jsx
// Cockpit Demo Terrain au comptoir : 4 actions directes (T600+QR, Caisse/TPE sans debit, SMS test, ROI express)
// Zero emoji, fluide sur tablette et smartphone

import { useState, useEffect, useMemo } from 'react';
import QRCode from 'qrcode';
import { Icon } from '../common/Icons';
import { partnersApi } from '../../api/partnersApi';
import { calculerRoiSalon, TARIFS_STACK } from '../../constants/tarifsStack';
import { jouerCarillonCaisse } from '../../utils/carillonCaisse';

const formatEuro = (v) =>
  `${Math.round(Number(v) || 0).toLocaleString('fr-FR')} €`;

export default function CockpitDemoView({
  token,
  prospect,
  sandbox,
  smsQuota,
  t600PreviewUrl,
  isMobile,
  cardStyle,
  inputStyle,
  primaryBtn,
  secondaryBtn,
  notify,
  onBackToTournee,
  onOpenProposition,
  onProspectUpdated,
  onConfigReload
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [simStep, setSimStep] = useState('IDLE'); // IDLE | CART_SENT | COMPLETED
  const [simLoading, setSimLoading] = useState(false);
  const [simFeedback, setSimFeedback] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [ssoLoading, setSsoLoading] = useState(false);

  // SMS live demo
  const [smsPhone, setSmsPhone] = useState(prospect?.telephone || '');
  const [smsSending, setSmsSending] = useState(false);
  const [smsFeedback, setSmsFeedback] = useState('');
  const [remainingQuota, setRemainingQuota] = useState(smsQuota?.remaining_today ?? 20);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  // ROI express (defauts prudents 115 EUR / 3 lapins)
  const [roiCout, setRoiCout] = useState(Number(prospect?.roi_cout_actuel_mensuel ?? 115));
  const [roiLapins, setRoiLapins] = useState(Number(prospect?.roi_nb_lapins_mois ?? prospect?.roi_lapins_mois ?? 3));
  const [roiPanier, setRoiPanier] = useState(Number(prospect?.roi_panier_moyen ?? 45));
  const [roiPlan, setRoiPlan] = useState(prospect?.roi_plan_stack || 'PRO');
  const [roiSaving, setRoiSaving] = useState(false);

  const publicBookingUrl = sandbox?.public_booking_url || '';

  useEffect(() => {
    setSmsPhone(prospect?.telephone || '');
    setRoiCout(Number(prospect?.roi_cout_actuel_mensuel ?? 115));
    setRoiLapins(Number(prospect?.roi_nb_lapins_mois ?? prospect?.roi_lapins_mois ?? 3));
    setRoiPanier(Number(prospect?.roi_panier_moyen ?? 45));
    setRoiPlan(prospect?.roi_plan_stack || 'PRO');
  }, [prospect?.id]);

  useEffect(() => {
    if (typeof smsQuota?.remaining_today === 'number') {
      setRemainingQuota(smsQuota.remaining_today);
    }
  }, [smsQuota?.remaining_today]);

  useEffect(() => {
    if (cooldownLeft <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldownLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownLeft]);

  useEffect(() => {
    if (!publicBookingUrl) {
      setQrDataUrl('');
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(publicBookingUrl, {
      width: 360,
      margin: 2,
      color: { dark: '#111317', light: '#ffffff' }
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [publicBookingUrl]);

  const roi = useMemo(
    () =>
      calculerRoiSalon({
        coutMensuelActuel: roiCout,
        lapinsParMois: roiLapins,
        panierMoyen: roiPanier,
        planStack: roiPlan
      }),
    [roiCout, roiLapins, roiPanier, roiPlan]
  );

  const handleOpenCaisse = async () => {
    setSsoLoading(true);
    try {
      const res = await partnersApi.openDemoSandboxSso(token);
      if (res?.url_directe) {
        window.open(res.url_directe, '_blank', 'noopener,noreferrer');
        notify('Caisse démo ouverte dans un nouvel onglet.');
      }
    } catch (err) {
      notify(err.message || "Impossible d'ouvrir la caisse démo.", true);
    } finally {
      setSsoLoading(false);
    }
  };

  const handleResetDemo = async () => {
    setResetLoading(true);
    try {
      await partnersApi.resetDemoSandbox(token, prospect?.profil_metier || null);
      setSimStep('IDLE');
      setSimFeedback('Agenda du jour, caisse et tickets de démo réinitialisés.');
      notify('Salon de démo réinitialisé en conservant le branding actif.');
      if (onConfigReload) onConfigReload();
    } catch (err) {
      notify(err.message || 'Erreur réinitialisation de la démo.', true);
    } finally {
      setResetLoading(false);
    }
  };

  const handleSimulerPanierT600 = async () => {
    setSimLoading(true);
    setSimFeedback('');
    try {
      const res = await partnersApi.simulateDemoTpe(token, {
        action: 'SHOW_CART',
        salon_name: prospect?.nom_salon || sandbox?.nom_salon
      });
      setSimStep('CART_SENT');
      setSimFeedback(res.message || 'Panier envoyé sur le terminal T600 (zéro débit réel).');
    } catch (err) {
      notify(err.message || 'Erreur simulation panier T600.', true);
    } finally {
      setSimLoading(false);
    }
  };

  const handleValiderPaiementDemo = async () => {
    setSimLoading(true);
    try {
      jouerCarillonCaisse('CARILLON', 'success');
      const res = await partnersApi.simulateDemoTpe(token, {
        action: 'COMPLETE',
        salon_name: prospect?.nom_salon || sandbox?.nom_salon
      });
      setSimStep('COMPLETED');
      setSimFeedback(res.message || 'Paiement de démo validé — écran de remerciement affiché (zéro débit bancaire).');
      setTimeout(() => {
        setSimStep('IDLE');
      }, 4500);
    } catch (err) {
      notify(err.message || 'Erreur validation démo T600.', true);
    } finally {
      setSimLoading(false);
    }
  };

  const handleClearT600 = async () => {
    setSimLoading(true);
    try {
      await partnersApi.simulateDemoTpe(token, { action: 'CLEAR' });
      setSimStep('IDLE');
      setSimFeedback('Écran du lecteur T600 remis en veille.');
    } catch (err) {
      notify(err.message || 'Erreur remise à zéro T600.', true);
    } finally {
      setSimLoading(false);
    }
  };

  const handleSendSmsTest = async (e) => {
    e.preventDefault();
    if (!prospect?.id) return;
    setSmsSending(true);
    setSmsFeedback('');
    try {
      const res = await partnersApi.sendDemoReviewSms(token, prospect.id, smsPhone);
      setSmsFeedback(
        `SMS envoyé au ${res.telephone} (expéditeur : ${res.sender_name}). Quotas restants aujourd'hui : ${res.remaining_today}.`
      );
      if (typeof res.remaining_today === 'number') setRemainingQuota(res.remaining_today);
      setCooldownLeft(60);
      notify('SMS avis Google de démonstration envoyé.');
    } catch (err) {
      setSmsFeedback(err.message || "Erreur lors de l'envoi du SMS de démonstration.");
      notify(err.message || 'Envoi SMS bloqué.', true);
    } finally {
      setSmsSending(false);
    }
  };

  const handleSaveRoi = async () => {
    if (!prospect?.id) return;
    setRoiSaving(true);
    try {
      const res = await partnersApi.updateDemoProspect(token, prospect.id, {
        roi_cout_actuel_mensuel: Number(roiCout) || 0,
        roi_nb_lapins_mois: Number(roiLapins) || 0,
        roi_panier_moyen: Number(roiPanier) || 0,
        roi_plan_stack: roiPlan
      });
      if (onProspectUpdated && res?.prospect) onProspectUpdated(res.prospect);
      notify('Chiffres ROI enregistrés sur la fiche prospect.');
    } catch (err) {
      notify(err.message || 'Impossible de sauvegarder le ROI.', true);
    } finally {
      setRoiSaving(false);
    }
  };

  const visualUrl = t600PreviewUrl || sandbox?.tpe_splashscreen_url || prospect?.photo_url || '';

  return (
    <div>
      {/* Bandeau superieur du Cockpit */}
      <div
        style={{
          ...cardStyle,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          padding: isMobile ? '16px' : '18px 22px'
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontSize: '11px',
              fontWeight: '800',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#059669'
            }}
          >
            Cockpit Démo Comptoir · Mode Caméléon Actif
          </div>
          <h2
            style={{
              margin: '4px 0 0',
              fontSize: isMobile ? '20px' : '24px',
              fontWeight: '800',
              color: 'var(--sp-text-main, #111827)'
            }}
          >
            {prospect?.nom_salon || sandbox?.nom_salon || 'Salon de démonstration'}
          </h2>
          {prospect?.adresse && (
            <div style={{ fontSize: '12.5px', color: 'var(--sp-text-muted, #64748b)', marginTop: '2px' }}>
              {prospect.adresse}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button type="button" onClick={onBackToTournee} style={secondaryBtn}>
            Retour à la tournée
          </button>
          <button
            type="button"
            onClick={handleResetDemo}
            disabled={resetLoading}
            style={secondaryBtn}
          >
            {resetLoading ? 'Réinitialisation...' : 'Réinitialiser la démo'}
          </button>
          {prospect && (
            <button
              type="button"
              onClick={() => onOpenProposition(prospect)}
              style={{
                ...primaryBtn,
                backgroundColor: '#059669'
              }}
            >
              <Icon.ArrowUpRight />
              Générer sa proposition
            </button>
          )}
        </div>
      </div>

      {/* Grille 2x2 des 4 actions directes au comptoir */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, minmax(0, 1fr))',
          gap: isMobile ? '14px' : '20px'
        }}
      >
        {/* ACTION 1 : APERCU TPE + QR CODE GEANT */}
        <section style={{ ...cardStyle, marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#059669', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Action 1
              </span>
              <h3 style={{ margin: '2px 0 0', fontSize: '16px', fontWeight: '800' }}>
                Aperçu TPE T600 & QR Code géant
              </h3>
            </div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: '700',
                padding: '4px 10px',
                borderRadius: '999px',
                background: sandbox?.demo_tpe_reader_id ? 'rgba(16,185,129,0.12)' : 'rgba(148,163,184,0.16)',
                color: sandbox?.demo_tpe_reader_id ? '#059669' : 'var(--sp-text-muted, #64748b)'
              }}
            >
              {sandbox?.demo_tpe_reader_id ? 'T600 appairé' : 'Mode tablette'}
            </span>
          </div>

          <div
            style={{
              background: '#0e1014',
              borderRadius: '18px',
              padding: '10px',
              boxShadow: '0 14px 30px rgba(14, 16, 20, 0.24)',
              marginBottom: '14px'
            }}
          >
            {visualUrl ? (
              <img
                src={visualUrl}
                alt={`Écran T600 ${prospect?.nom_salon || ''}`}
                style={{
                  width: '100%',
                  aspectRatio: '16 / 10',
                  objectFit: 'cover',
                  borderRadius: '11px',
                  display: 'block'
                }}
              />
            ) : (
              <div
                style={{
                  aspectRatio: '16 / 10',
                  borderRadius: '11px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#cbd5e1',
                  fontSize: '13px',
                  textAlign: 'center',
                  padding: '20px'
                }}
              >
                Activez le Mode Caméléon sur ce prospect pour générer son écran d&apos;accueil T600.
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              padding: '12px',
              borderRadius: '16px',
              background: 'rgba(148, 163, 184, 0.08)',
              border: '1px solid rgba(148, 163, 184, 0.2)'
            }}
          >
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR Code réservation démo"
                style={{
                  width: isMobile ? '110px' : '132px',
                  height: isMobile ? '110px' : '132px',
                  borderRadius: '12px',
                  background: '#ffffff',
                  padding: '6px',
                  flexShrink: 0
                }}
              />
            ) : null}
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '13.5px', fontWeight: '800', marginBottom: '4px' }}>
                Faites scanner par le gérant
              </div>
              <p style={{ margin: '0 0 10px', fontSize: '12px', color: 'var(--sp-text-muted, #64748b)', lineHeight: 1.45 }}>
                Ouvre immédiatement sa page de réservation personnalisée avec créneaux du jour et acompte anti-lapin.
              </p>
              {publicBookingUrl && (
                <a
                  href={publicBookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ ...secondaryBtn, textDecoration: 'none', padding: '7px 12px', fontSize: '12px' }}
                >
                  <Icon.ArrowUpRight />
                  Ouvrir la vitrine démo
                </a>
              )}
            </div>
          </div>
        </section>

        {/* ACTION 2 : DEMO CAISSE & TPE SANS DEBIT REEL */}
        <section style={{ ...cardStyle, marginBottom: 0 }}>
          <span style={{ fontSize: '11px', fontWeight: '800', color: '#059669', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Action 2
          </span>
          <h3 style={{ margin: '2px 0 6px', fontSize: '16px', fontWeight: '800' }}>
            Démo Caisse & TPE sans débit réel
          </h3>
          <p style={{ margin: '0 0 14px', fontSize: '12.5px', color: 'var(--sp-text-muted, #64748b)', lineHeight: 1.5 }}>
            Affichez un panier réaliste sur l&apos;écran du T600, déclenchez le carillon doux de caisse et l&apos;écran de remerciement sans aucune transaction bancaire réelle.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              type="button"
              onClick={handleOpenCaisse}
              disabled={ssoLoading}
              style={{ ...primaryBtn, width: '100%' }}
            >
              <Icon.ArrowUpRight />
              {ssoLoading ? 'Ouverture de la caisse...' : 'Ouvrir la caisse du salon bac à sable'}
            </button>

            <div
              style={{
                padding: '14px',
                borderRadius: '16px',
                background: 'rgba(16, 185, 129, 0.06)',
                border: '1px solid rgba(16, 185, 129, 0.24)'
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: '800', marginBottom: '10px', color: 'var(--sp-text-main, #111827)' }}>
                Simulation comptoir T600 (0,00 € débité)
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button
                  type="button"
                  onClick={handleSimulerPanierT600}
                  disabled={simLoading}
                  style={{ ...secondaryBtn, flex: 1, minWidth: '170px' }}
                >
                  <Icon.Zap />
                  {simLoading && simStep === 'IDLE' ? 'Envoi...' : "1. Simuler l'encaissement T600"}
                </button>
                <button
                  type="button"
                  onClick={handleValiderPaiementDemo}
                  disabled={simLoading}
                  style={{
                    ...primaryBtn,
                    flex: 1,
                    minWidth: '170px',
                    backgroundColor: simStep === 'CART_SENT' ? '#059669' : '#111827'
                  }}
                >
                  <Icon.Check />
                  2. Valider le paiement de démo
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', gap: '8px' }}>
                <span style={{ fontSize: '11.5px', color: 'var(--sp-text-muted, #64748b)' }}>
                  État : {simStep === 'CART_SENT' ? 'Panier affiché sur le T600' : simStep === 'COMPLETED' ? 'Paiement démo validé + carillon' : 'Prêt pour une simulation'}
                </span>
                <button
                  type="button"
                  onClick={handleClearT600}
                  disabled={simLoading}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--sp-text-muted, #64748b)',
                    fontSize: '11.5px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    textDecoration: 'underline'
                  }}
                >
                  Effacer écran T600
                </button>
              </div>
            </div>

            {simFeedback && (
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  background: 'rgba(16, 185, 129, 0.1)',
                  color: '#047857'
                }}
              >
                {simFeedback}
              </div>
            )}
          </div>
        </section>

        {/* ACTION 3 : SMS DE DEMONSTRATION EN DIRECT */}
        <section style={{ ...cardStyle, marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#059669', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Action 3
              </span>
              <h3 style={{ margin: '2px 0 0', fontSize: '16px', fontWeight: '800' }}>
                SMS avis Google en direct
              </h3>
            </div>
            <span style={{ fontSize: '11.5px', fontWeight: '700', color: 'var(--sp-text-muted, #64748b)' }}>
              {remainingQuota} SMS restants / jour
            </span>
          </div>
          <p style={{ margin: '0 0 12px', fontSize: '12.5px', color: 'var(--sp-text-muted, #64748b)', lineHeight: 1.45 }}>
            Le gérant reçoit sur son propre mobile le SMS au nom d&apos;expéditeur de son salon avec son vrai lien d&apos;avis Google.
          </p>

          <form onSubmit={handleSendSmsTest} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '5px' }}>
                Mobile du gérant (format FR)
              </label>
              <input
                type="tel"
                value={smsPhone}
                onChange={(e) => setSmsPhone(e.target.value)}
                placeholder="06 12 34 56 78"
                style={inputStyle}
                required
              />
            </div>

            <button
              type="submit"
              disabled={smsSending || cooldownLeft > 0 || remainingQuota <= 0 || !prospect?.id}
              style={{
                ...primaryBtn,
                width: '100%',
                opacity: smsSending || cooldownLeft > 0 || remainingQuota <= 0 ? 0.65 : 1
              }}
            >
              {smsSending
                ? 'Envoi du SMS en cours...'
                : cooldownLeft > 0
                  ? `Pause anti-spam (${cooldownLeft}s)`
                  : 'Envoyer le SMS avis Google test'}
            </button>

            {smsFeedback && (
              <div
                style={{
                  fontSize: '12px',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  background: 'rgba(148, 163, 184, 0.12)',
                  color: 'var(--sp-text-main, #111827)'
                }}
              >
                {smsFeedback}
              </div>
            )}
          </form>
        </section>

        {/* ACTION 4 : CALCULATEUR D'ECONOMIES & ROI EXPRESS */}
        <section style={{ ...cardStyle, marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <div>
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#059669', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Action 4
              </span>
              <h3 style={{ margin: '2px 0 0', fontSize: '16px', fontWeight: '800' }}>
                Calculateur d&apos;économies & ROI express
              </h3>
            </div>
            <select
              value={roiPlan}
              onChange={(e) => setRoiPlan(e.target.value)}
              aria-label="Forfait STACK comparé"
              style={{ ...inputStyle, width: 'auto', flex: 'none', padding: '6px 10px', fontSize: '12px' }}
            >
              {Object.values(TARIFS_STACK).map((t) => (
                <option key={t.code} value={t.code}>
                  STACK {t.nom} ({t.prix_mensuel.toLocaleString('fr-FR')} €/mois)
                </option>
              ))}
            </select>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '8px',
              marginBottom: '14px'
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', marginBottom: '4px' }}>
                Coût actuel / mois (€)
              </label>
              <input
                type="number"
                min="0"
                step="5"
                value={roiCout}
                onChange={(e) => setRoiCout(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', marginBottom: '4px' }}>
                Lapins / mois
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={roiLapins}
                onChange={(e) => setRoiLapins(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', marginBottom: '4px' }}>
                Panier moyen (€)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={roiPanier}
                onChange={(e) => setRoiPanier(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '8px',
              marginBottom: '12px'
            }}
          >
            <div style={{ padding: '10px', borderRadius: '13px', background: 'rgba(148,163,184,0.1)' }}>
              <div style={{ fontSize: '10.5px', color: 'var(--sp-text-muted, #64748b)', fontWeight: '700' }}>
                Économie directe / an
              </div>
              <div style={{ fontSize: '16px', fontWeight: '800', marginTop: '3px' }}>
                {roi.economie_directe_annuelle >= 0 ? `+${formatEuro(roi.economie_directe_annuelle)}` : formatEuro(roi.economie_directe_annuelle)}
              </div>
            </div>
            <div style={{ padding: '10px', borderRadius: '13px', background: 'rgba(148,163,184,0.1)' }}>
              <div style={{ fontSize: '10.5px', color: 'var(--sp-text-muted, #64748b)', fontWeight: '700' }}>
                CA sauvé anti-lapin / an
              </div>
              <div style={{ fontSize: '16px', fontWeight: '800', marginTop: '3px' }}>
                +{formatEuro(roi.ca_recupere_annuel)}
              </div>
            </div>
            <div style={{ padding: '10px', borderRadius: '13px', background: 'rgba(16,185,129,0.13)', border: '1px solid rgba(16,185,129,0.28)' }}>
              <div style={{ fontSize: '10.5px', color: '#047857', fontWeight: '800' }}>
                Gain net annuel
              </div>
              <div style={{ fontSize: '17px', fontWeight: '900', color: '#047857', marginTop: '3px' }}>
                +{formatEuro(roi.gain_net_annuel)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveRoi}
            disabled={roiSaving || !prospect?.id}
            style={{ ...secondaryBtn, width: '100%' }}
          >
            <Icon.Check />
            {roiSaving ? 'Enregistrement...' : 'Enregistrer sur la fiche prospect'}
          </button>
        </section>
      </div>
    </div>
  );
}
