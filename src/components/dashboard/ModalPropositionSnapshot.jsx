// src/components/dashboard/ModalPropositionSnapshot.jsx
// Generation en 10 secondes d'une Proposition Interactive Mobile figee (/apercu/:token)
// Zero emoji

import { useState, useEffect } from 'react';
import { Icon } from '../common/Icons';
import { partnersApi } from '../../api/partnersApi';
import { genererVisuelSplashscreenTPE } from '../../utils/tpeSplashscreenStudio';

const FORFAIT_OPTIONS = [
  { id: 'essentiel', label: 'Essentiel (590 €/an)' },
  { id: 'pro', label: 'Pro (690 €/an)' },
  { id: 'premium', label: 'Premium (990 €/an)' }
];

export default function ModalPropositionSnapshot({
  isOpen,
  onClose,
  token,
  prospect,
  publicBookingUrl,
  inputStyle,
  primaryBtn,
  secondaryBtn,
  notify,
  onSnapshotCreated
}) {
  const [notePostVisite, setNotePostVisite] = useState('');
  const [forfaitRecommande, setForfaitRecommande] = useState('pro');
  const [ttlDays, setTtlDays] = useState(14);
  const [loading, setLoading] = useState(false);
  const [snapshotResult, setSnapshotResult] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && prospect) {
      setNotePostVisite(
        prospect.note_post_visite ||
          `Suite à notre échange au salon ${prospect.nom_salon}, voici votre aperçu personnalisé STACK.`
      );
      const initialForfait = String(prospect.forfait_recommande || prospect.roi_plan_stack || 'pro').toLowerCase();
      setForfaitRecommande(
        initialForfait === 'essentiel' || initialForfait === 'essential'
          ? 'essentiel'
          : initialForfait === 'premium'
            ? 'premium'
            : 'pro'
      );
      setTtlDays(14);
      setSnapshotResult(null);
      setCopied(false);
    }
  }, [isOpen, prospect?.id]);

  if (!isOpen || !prospect) return null;

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Genere le visuel HD T600 fige pour ce salon precis avec vrai QR code (sans ville codee en dur)
      let t600ImageBase64 = null;
      try {
        const addrRaw = String(prospect.adresse || '').trim();
        const cpMatch = addrRaw.match(/\b\d{5}\s+([A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ'’\-\s]{1,50})/);
        const fromAddr = cpMatch && cpMatch[1] ? cpMatch[1].split(',')[0].trim() : '';
        const rawVille = String(prospect.ville || '').trim();
        const addrLower = addrRaw.toLowerCase();
        const isStaleStrasbourg =
          rawVille.toLowerCase() === 'strasbourg' &&
          addrLower &&
          !addrLower.includes('strasbourg') &&
          !/\b67\d{3}\b/.test(addrLower);
        const villeExtraite = fromAddr || (isStaleStrasbourg ? '' : rawVille);
        const qrObjective = prospect.google_review_url ? 'AVIS_GOOGLE' : 'RESERVATION';
        const resCanvas = await genererVisuelSplashscreenTPE({
          themeId: prospect.theme_t600 || 'NOIR_ATELIER',
          isS700: false,
          salonName: prospect.nom_salon,
          slogan: villeExtraite || String(prospect.quartier || '').trim() || '',
          promoText: '',
          qrConfig: {
            objective: qrObjective,
            googleReviewUrl: prospect.google_review_url || '',
            bookingUrl: publicBookingUrl || 'https://stack-app.fr'
          },
          photoUrl: prospect.photo_url || null,
          showStackBranding: true,
          previewOnly: true
        });
        t600ImageBase64 = resCanvas?.previewDataUrl || null;
      } catch (_) {
        t600ImageBase64 = null;
      }

      const created = await partnersApi.generateDemoSnapshot(token, prospect.id, {
        note_post_visite: notePostVisite,
        forfait_recommande: forfaitRecommande,
        ttl_days: ttlDays,
        t600_image_base64: t600ImageBase64
      });
      setSnapshotResult(created);
      notify('Proposition interactive figée générée avec succès.');
      if (onSnapshotCreated) onSnapshotCreated(created);
    } catch (err) {
      notify(err.message || 'Impossible de générer la proposition.', true);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!snapshotResult?.url_canonique) return;
    try {
      await navigator.clipboard.writeText(snapshotResult.url_canonique);
      setCopied(true);
      notify('Lien copié dans le presse-papiers.');
      setTimeout(() => setCopied(false), 2500);
    } catch (_) {
      notify('Sélectionnez le lien manuellement pour le copier.', true);
    }
  };

  const whatsappUrl = snapshotResult?.url_canonique
    ? `https://wa.me/${String(prospect.telephone || '').replace(/\D/g, '').replace(/^0/, '33')}?text=${encodeURIComponent(
        `Bonjour${prospect.prenom_gerant ? ` ${prospect.prenom_gerant}` : ''}, comme convenu suite à notre échange au salon ${prospect.nom_salon}, voici votre aperçu personnalisé STACK : ${snapshotResult.url_canonique}`
      )}`
    : null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9990,
        backgroundColor: 'rgba(15, 23, 42, 0.52)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '540px',
          background: 'var(--sp-bg-card-solid, #ffffff)',
          color: 'var(--sp-text-main, #111827)',
          borderRadius: '24px',
          padding: '24px',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.28)',
          border: '1px solid rgba(148, 163, 184, 0.24)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: '800', color: '#059669', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Instantané figé & suivi silencieux
            </div>
            <h3 style={{ margin: '4px 0 0', fontSize: '19px', fontWeight: '800' }}>
              Proposition pour {prospect.nom_salon}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            style={{
              background: 'transparent',
              border: '1px solid rgba(148,163,184,0.3)',
              borderRadius: '999px',
              width: '32px',
              height: '32px',
              cursor: 'pointer',
              color: 'var(--sp-text-muted, #64748b)',
              fontWeight: '700'
            }}
          >
            ×
          </button>
        </div>

        {!snapshotResult ? (
          <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', marginBottom: '6px' }}>
                Note personnelle post-visite (affichée sous le T600, signée en texte seul)
              </label>
              <textarea
                rows={4}
                value={notePostVisite}
                onChange={(e) => setNotePostVisite(e.target.value)}
                placeholder="Ex. Suite à notre échange de ce matin sur les rendez-vous non honorés du samedi et votre location de TPE actuelle."
                style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.5 }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', marginBottom: '6px' }}>
                Forfait recommandé pour ce salon
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
                {FORFAIT_OPTIONS.map((opt) => {
                  const active = forfaitRecommande === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setForfaitRecommande(opt.id)}
                      style={{
                        ...secondaryBtn,
                        padding: '9px 8px',
                        fontSize: '11.5px',
                        borderColor: active ? '#059669' : undefined,
                        background: active ? 'rgba(16,185,129,0.12)' : undefined,
                        color: active ? '#047857' : undefined
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', marginBottom: '6px' }}>
                Durée de validité du lien
              </label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[7, 14, 30].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setTtlDays(days)}
                    style={{
                      ...secondaryBtn,
                      flex: 1,
                      borderColor: ttlDays === days ? '#059669' : undefined,
                      background: ttlDays === days ? 'rgba(16,185,129,0.12)' : undefined,
                      color: ttlDays === days ? '#047857' : undefined
                    }}
                  >
                    {days} jours
                  </button>
                ))}
              </div>
            </div>

            <div style={{ fontSize: '12px', color: 'var(--sp-text-muted, #64748b)', lineHeight: 1.45 }}>
              Le lien généré est figé : même si vous basculez ensuite votre démo sur d&apos;autres salons, ce lien conservera la photo, l&apos;écran T600 et les chiffres de {prospect.nom_salon}.
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '4px' }}>
              <button type="button" onClick={onClose} style={secondaryBtn}>
                Annuler
              </button>
              <button type="submit" disabled={loading} style={{ ...primaryBtn, backgroundColor: '#059669' }}>
                {loading ? 'Génération du visuel & lien...' : 'Générer le lien personnalisé'}
              </button>
            </div>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                padding: '14px',
                borderRadius: '16px',
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.28)'
              }}
            >
              <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#047857', marginBottom: '6px' }}>
                Lien canonique à envoyer au gérant
              </div>
              <input
                type="text"
                readOnly
                value={snapshotResult.url_canonique}
                onFocus={(e) => e.target.select()}
                style={{ ...inputStyle, fontFamily: 'monospace', fontSize: '12px' }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button type="button" onClick={handleCopy} style={{ ...primaryBtn, flex: 1 }}>
                <Icon.Check />
                {copied ? 'Lien copié' : 'Copier le lien'}
              </button>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ ...primaryBtn, backgroundColor: '#059669', flex: 1, textDecoration: 'none' }}
                >
                  <Icon.ArrowUpRight />
                  Envoyer sur WhatsApp
                </a>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <a
                href={snapshotResult.url_preview}
                target="_blank"
                rel="noopener noreferrer"
                style={{ ...secondaryBtn, textDecoration: 'none', fontSize: '12px' }}
              >
                <Icon.Eye />
                Prévisualiser sans déclencher le suivi
              </a>
              <button type="button" onClick={onClose} style={secondaryBtn}>
                Terminer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
