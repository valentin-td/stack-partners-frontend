// src/components/dashboard/TabDemoStudio.jsx
// Mode Cameleon (Studio Demo Terrain) : Preparation tournee, Google Places, Bascule T600, Cockpit & Conversion CRM
// Design sobre coherent avec STACK Partners, mobile & tablette, ZERO emoji

import { useState, useEffect, useMemo, useRef } from 'react';
import { Icon } from '../common/Icons';
import { partnersApi } from '../../api/partnersApi';
import {
  TPE_SPLASHSCREEN_THEMES,
  genererVisuelSplashscreenTPE
} from '../../utils/tpeSplashscreenStudio';
import CockpitDemoView from './CockpitDemoView';
import ModalPropositionSnapshot from './ModalPropositionSnapshot';

const STATUT_LABELS = {
  A_VISITER: { label: 'À visiter', bg: 'rgba(148,163,184,0.16)', color: '#475569' },
  DEMO_FAITE: { label: 'Démo faite', bg: 'rgba(59,130,246,0.14)', color: '#1d4ed8' },
  PROPOSITION_ENVOYEE: { label: 'Proposition envoyée', bg: 'rgba(139,92,246,0.14)', color: '#6d28d9' },
  A_RELANCER: { label: 'À relancer', bg: 'rgba(245,158,11,0.16)', color: '#b45309' },
  CONVERTI: { label: 'Converti', bg: 'rgba(16,185,129,0.16)', color: '#047857' },
  PAS_INTERESSE: { label: 'Pas intéressé', bg: 'rgba(239,68,68,0.12)', color: '#b91c1c' }
};

const PROFIL_LABELS = {
  BARBERSHOP: 'Barbershop',
  SALON_MIXTE: 'Salon mixte',
  HAUT_DE_GAMME_SPA: 'Haut de gamme / Spa'
};

function formatRelativeTime(iso) {
  if (!iso) return '';
  const diffMin = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) return "à l'instant";
  if (diffMin < 60) return `il y a ${diffMin} min`;
  const diffH = Math.round(diffMin / 60);
  if (diffH < 24) return `il y a ${diffH} h`;
  const diffD = Math.round(diffH / 24);
  return `il y a ${diffD} j`;
}

function formatPhoneFr(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10 && digits.startsWith('0')) {
    return digits.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
  }
  if (digits.length === 11 && digits.startsWith('33')) {
    const local = `0${digits.slice(2)}`;
    return local.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
  }
  return String(raw || '').trim();
}

function getInstallRequestInfo(prospect) {
  const reqObj = prospect?.last_install_request && typeof prospect.last_install_request === 'object'
    ? prospect.last_install_request
    : (prospect?.latest_install_request_data && typeof prospect.latest_install_request_data === 'object'
        ? prospect.latest_install_request_data
        : null);
  const requestedAt = reqObj?.requested_at || prospect?.latest_install_requested_at || prospect?.install_requested_at || null;
  if (!requestedAt) return null;
  return {
    creneau: String(reqObj?.creneau || '').trim(),
    telephone: formatPhoneFr(reqObj?.telephone || prospect?.telephone || ''),
    requested_at: requestedAt,
    is_preview_test: Boolean(reqObj?.is_preview_test)
  };
}

function getTrackingBadges(prospect) {
  const badges = [];
  const installInfo = getInstallRequestInfo(prospect);
  const snapToken = prospect.latest_snapshot_token || prospect.last_snapshot_token;
  const views = Number(prospect.latest_view_count ?? prospect.view_count ?? 0);
  const lastViewedAt = prospect.latest_last_viewed_at || prospect.last_viewed_at;
  const ev = prospect.latest_events_counts || prospect.events_counts || {};

  if (!installInfo && snapToken) {
    if (views <= 0) {
      badges.push({ text: 'Non ouvert', bg: 'rgba(148,163,184,0.16)', color: '#475569' });
    } else if (views >= 3) {
      badges.push({ text: `Chaud · Vu ${views} fois`, bg: 'rgba(234,88,12,0.16)', color: '#c2410c' });
    } else {
      badges.push({
        text: `Vu ${views} fois · ${formatRelativeTime(lastViewedAt)}`,
        bg: 'rgba(5,150,105,0.14)',
        color: '#047857'
      });
    }
  }

  if (Number(ev.tried_interactive_demo || 0) > 0) {
    badges.push({
      text: Number(ev.completed_checkout || 0) > 0 ? 'A testé son salon (encaissement complet)' : 'A testé son salon',
      bg: 'rgba(16,185,129,0.16)',
      color: '#047857'
    });
  }
  if (Number(ev.opened_deep_dive || 0) > 0) {
    badges.push({
      text: "A exploré l'interface",
      bg: 'rgba(99,102,241,0.14)',
      color: '#4338ca'
    });
  }
  if (Number(ev.shared_to_partner || 0) > 0) {
    badges.push({
      text: 'Partagé (associé / comptable)',
      bg: 'rgba(59,130,246,0.14)',
      color: '#1d4ed8'
    });
  }
  if (Number(ev.viewed_expired_link || 0) > 0) {
    badges.push({
      text: 'Lien expiré rouvert',
      bg: 'rgba(245,158,11,0.18)',
      color: '#b45309'
    });
  }

  return badges;
}

function extractCityFromAddress(adresse) {
  const raw = String(adresse || '').trim();
  if (!raw) return '';
  const m = raw.match(/\b\d{5}\s+([A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ'’\-\s]{1,50})/);
  return m && m[1] ? m[1].split(',')[0].trim() : '';
}

function resolveProspectCity(ville, adresse) {
  const fromAddr = extractCityFromAddress(adresse);
  if (fromAddr) return fromAddr;
  const v = String(ville || '').trim();
  if (!v) return '';
  const addrLower = String(adresse || '').trim().toLowerCase();
  // Protege contre l'ancienne valeur par defaut 'Strasbourg' enregistree sur un salon hors Strasbourg
  if (v.toLowerCase() === 'strasbourg' && addrLower && !addrLower.includes('strasbourg') && !/\b67\d{3}\b/.test(addrLower)) {
    return '';
  }
  return v;
}

const EMPTY_FORM = {
  nom_salon: '',
  prenom_gerant: '',
  adresse: '',
  ville: '',
  quartier: '',
  telephone: '',
  email: '',
  photo_url: '',
  google_place_id: '',
  google_review_url: '',
  google_rating: '',
  google_reviews_count: '',
  profil_metier: 'SALON_MIXTE',
  theme_t600: 'NOIR_ATELIER',
  forfait_recommande: 'pro',
  ordre_passage: 0,
  note_post_visite: ''
};

export default function TabDemoStudio({
  token,
  isMobile,
  cardStyle,
  inputStyle,
  primaryBtn,
  secondaryBtn,
  notify,
  onProspectConverted
}) {
  const [viewMode, setViewMode] = useState('TOURNEE'); // TOURNEE | COCKPIT
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState(null);
  const [prospects, setProspects] = useState([]);
  const [activeProspectId, setActiveProspectId] = useState(null);

  // Filtres tournee
  const [filterQuartier, setFilterQuartier] = useState('TOUS');
  const [filterStatut, setFilterStatut] = useState('TOUS');

  // Formulaire ajout / edition prospect + recherche Google Places
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [savingForm, setSavingForm] = useState(false);

  // Google Places autocomplete
  const [gQuery, setGQuery] = useState('');
  const [gVille, setGVille] = useState('');
  const [gSearching, setGSearching] = useState(false);
  const [gResults, setGResults] = useState([]);
  const [gPhotos, setGPhotos] = useState([]);
  const [photoBusy, setPhotoBusy] = useState(false);
  const fileInputRef = useRef(null);

  // Panneau discret appairage TPE T600 de demo
  const [showTpePanel, setShowTpePanel] = useState(false);
  const [tpeRegCode, setTpeRegCode] = useState('');
  const [tpeReaderIdInput, setTpeReaderIdInput] = useState('');
  const [tpeLabel, setTpeLabel] = useState('');
  const [tpePairing, setTpePairing] = useState(false);

  // Etat bascule Mode Cameleon
  const [activatingId, setActivatingId] = useState(null);
  const [activationBanner, setActivationBanner] = useState(null);
  const [lastT600PreviewUrl, setLastT600PreviewUrl] = useState('');

  // Modal proposition interactive
  const [modalProspect, setModalProspect] = useState(null);
  const [convertingId, setConvertingId] = useState(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cfg, listRes] = await Promise.all([
        partnersApi.getDemoStudioConfig(token),
        partnersApi.getDemoProspects(token)
      ]);
      setConfig(cfg);
      setProspects(Array.isArray(listRes?.prospects) ? listRes.prospects : []);
      if (cfg?.sandbox?.demo_active_prospect_id) {
        setActiveProspectId(cfg.sandbox.demo_active_prospect_id);
      }
      if (cfg?.agent?.ville) {
        setGVille(cfg.agent.ville);
      }
    } catch (err) {
      notify(err.message || 'Impossible de charger le Studio Démo.', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [token]);

  const quartiers = useMemo(() => {
    const set = new Set();
    for (const p of prospects) {
      if (p.quartier && String(p.quartier).trim()) set.add(String(p.quartier).trim());
    }
    return Array.from(set).sort();
  }, [prospects]);

  const filteredProspects = useMemo(() => {
    return prospects
      .filter((p) => {
        if (filterQuartier !== 'TOUS' && String(p.quartier || '').trim() !== filterQuartier) return false;
        if (filterStatut !== 'TOUS' && p.statut !== filterStatut) return false;
        return true;
      })
      .sort((a, b) => {
        const ia = getInstallRequestInfo(a);
        const ib = getInstallRequestInfo(b);
        if (ia && !ib) return -1;
        if (!ia && ib) return 1;
        if (ia && ib) {
          return new Date(ib.requested_at).getTime() - new Date(ia.requested_at).getTime();
        }
        return 0;
      });
  }, [prospects, filterQuartier, filterStatut]);

  const activeProspect = useMemo(
    () => prospects.find((p) => p.id === activeProspectId) || prospects[0] || null,
    [prospects, activeProspectId]
  );

  // Recherche Google Places via proxy serveur securise
  const handleGoogleSearch = async (e) => {
    e.preventDefault();
    if (!gQuery.trim()) return;
    setGSearching(true);
    setGResults([]);
    try {
      const res = await partnersApi.searchDemoGooglePlaces(token, gQuery.trim(), gVille.trim());
      if (!res.configured) {
        notify('Clé Google Places absente sur le serveur — remplissez les champs manuellement ci-dessous.');
      } else if (!res.results || res.results.length === 0) {
        notify('Aucun salon trouvé sur Google Places pour cette recherche.');
      }
      setGResults(Array.isArray(res.results) ? res.results : []);
    } catch (err) {
      notify(err.message || 'Erreur recherche Google Places.', true);
    } finally {
      setGSearching(false);
    }
  };

  const handleSelectGooglePlace = async (place) => {
    setForm((prev) => ({
      ...prev,
      nom_salon: place.nom_salon || prev.nom_salon,
      adresse: place.adresse || prev.adresse,
      ville: extractCityFromAddress(place.adresse) || '',
      telephone: place.telephone || prev.telephone,
      google_place_id: place.google_place_id || '',
      google_review_url: place.google_review_url || '',
      google_rating: place.google_rating ?? '',
      google_reviews_count: place.google_reviews_count ?? place.google_review_count ?? ''
    }));
    const photos = Array.isArray(place.photos) ? place.photos : [];
    setGPhotos(photos);
    setGResults([]);

    // Import automatique de la 1re photo Google vers R2 (zero CORS sur Canvas T600)
    if (photos.length > 0 && photos[0]?.name) {
      await handlePickGooglePhoto(photos[0].name);
    }
  };

  const handlePickGooglePhoto = async (photoName) => {
    setPhotoBusy(true);
    try {
      const res = await partnersApi.importDemoGooglePhoto(token, { photo_name: photoName });
      if (res?.url) {
        setForm((prev) => ({ ...prev, photo_url: res.url }));
        notify('Photo Google importée et hébergée sur STACK.');
      }
    } catch (err) {
      notify(err.message || "Impossible d'importer la photo Google.", true);
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleLocalFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      notify('Image trop lourde (max 5 Mo).', true);
      return;
    }
    setPhotoBusy(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Lecture fichier impossible'));
        reader.readAsDataURL(file);
      });
      const res = await partnersApi.uploadDemoPhoto(token, dataUrl);
      if (res?.url) {
        setForm((prev) => ({ ...prev, photo_url: res.url }));
        notify('Photo enregistrée avec succès.');
      }
    } catch (err) {
      notify(err.message || 'Erreur import photo.', true);
    } finally {
      setPhotoBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveProspect = async (e) => {
    e.preventDefault();
    if (!form.nom_salon.trim()) {
      notify('Le nom du salon est obligatoire.', true);
      return;
    }
    setSavingForm(true);
    try {
      const payload = {
        ...form,
        google_rating: form.google_rating !== '' ? Number(form.google_rating) : null,
        google_reviews_count: form.google_reviews_count !== '' ? Number(form.google_reviews_count) : null,
        ordre_passage: Number(form.ordre_passage) || 0
      };
      if (editingId) {
        const res = await partnersApi.updateDemoProspect(token, editingId, payload);
        setProspects((prev) => prev.map((p) => (p.id === editingId ? { ...p, ...res.prospect } : p)));
        notify('Fiche prospect mise à jour.');
      } else {
        const res = await partnersApi.createDemoProspect(token, payload);
        setProspects((prev) => [res.prospect, ...prev]);
        notify('Salon ajouté à votre tournée.');
      }
      setShowAddForm(false);
      setEditingId(null);
      setForm({ ...EMPTY_FORM });
      setGPhotos([]);
    } catch (err) {
      notify(err.message || 'Erreur sauvegarde du prospect.', true);
    } finally {
      setSavingForm(false);
    }
  };

  const handleStartEdit = (p) => {
    setEditingId(p.id);
    setForm({
      nom_salon: p.nom_salon || '',
      prenom_gerant: p.prenom_gerant || '',
      adresse: p.adresse || '',
      ville: resolveProspectCity(p.ville, p.adresse),
      quartier: p.quartier || '',
      telephone: p.telephone || '',
      email: p.email || '',
      photo_url: p.photo_url || '',
      google_place_id: p.google_place_id || '',
      google_review_url: p.google_review_url || '',
      google_rating: p.google_rating ?? '',
      google_reviews_count: p.google_reviews_count ?? p.google_review_count ?? '',
      profil_metier: p.profil_metier || 'SALON_MIXTE',
      theme_t600: p.theme_t600 || 'NOIR_ATELIER',
      forfait_recommande: String(p.forfait_recommande || p.roi_plan_stack || 'pro').toLowerCase(),
      ordre_passage: p.ordre_passage || 0,
      note_post_visite: p.note_post_visite || ''
    });
    setGPhotos([]);
    setShowAddForm(true);
  };

  const handleDeleteProspect = async (p) => {
    if (!window.confirm(`Supprimer "${p.nom_salon}" de votre tournée ?`)) return;
    try {
      await partnersApi.deleteDemoProspect(token, p.id);
      setProspects((prev) => prev.filter((item) => item.id !== p.id));
      notify('Prospect retiré de la tournée.');
    } catch (err) {
      notify(err.message || 'Erreur suppression.', true);
    }
  };

  const handleStatusChange = async (p, nextStatus) => {
    try {
      const res = await partnersApi.updateDemoProspect(token, p.id, { statut: nextStatus });
      setProspects((prev) => prev.map((item) => (item.id === p.id ? { ...item, ...res.prospect } : item)));
    } catch (err) {
      notify(err.message || 'Impossible de modifier le statut.', true);
    }
  };

  // Bascule Cameleon en 1 clic : Canvas T600 exact + mise a jour sandbox + synchro T600 plateforme
  const handleActivateCameleon = async (p, openCockpitAfter = false) => {
    setActivatingId(p.id);
    setActivationBanner({
      salon: p.nom_salon,
      step: 'Génération du visuel d’écran d’accueil T600 et préparation du bac à sable...',
      tpeMessage: ''
    });
    try {
      let splashscreenBase64 = null;
      try {
        const villeReelle = resolveProspectCity(p.ville, p.adresse);
        const sloganPropre = villeReelle || String(p.quartier || '').trim() || '';
        const qrObjective = p.google_review_url ? 'AVIS_GOOGLE' : 'RESERVATION';
        const canvasRes = await genererVisuelSplashscreenTPE({
          themeId: p.theme_t600 || 'NOIR_ATELIER',
          isS700: false,
          salonName: p.nom_salon,
          slogan: sloganPropre,
          promoText: '',
          qrConfig: {
            objective: qrObjective,
            googleReviewUrl: p.google_review_url || '',
            bookingUrl: config?.sandbox?.public_booking_url || 'https://stack-app.fr'
          },
          photoUrl: p.photo_url || null,
          showStackBranding: true,
          previewOnly: true
        });
        splashscreenBase64 = canvasRes?.previewDataUrl || null;
        if (splashscreenBase64) setLastT600PreviewUrl(splashscreenBase64);
      } catch (_) {
        splashscreenBase64 = null;
      }

      const res = await partnersApi.activateDemoProspect(token, p.id, splashscreenBase64);
      setActiveProspectId(p.id);
      setActivationBanner({
        salon: p.nom_salon,
        step: `Démo web, vitrine de réservation et caisse activées aux couleurs de ${p.nom_salon}.`,
        tpeMessage: res?.tpe_sync?.message || ''
      });
      await loadAll();
      notify(`Mode Caméléon activé pour ${p.nom_salon}.`);
      if (openCockpitAfter) {
        setViewMode('COCKPIT');
      }
    } catch (err) {
      setActivationBanner(null);
      notify(err.message || 'Erreur lors de la bascule Caméléon.', true);
    } finally {
      setActivatingId(null);
    }
  };

  // Appairage / dissocation du lecteur T600 de demo (Stripe plateforme)
  const handlePairTpe = async (e) => {
    e.preventDefault();
    setTpePairing(true);
    try {
      const res = await partnersApi.pairDemoTpeReader(token, {
        registration_code: tpeRegCode.trim() || null,
        reader_id: tpeReaderIdInput.trim() || null,
        label: tpeLabel.trim() || null
      });
      setTpeRegCode('');
      setTpeReaderIdInput('');
      setTpeLabel('');
      notify(
        res.paired
          ? `Lecteur T600 de démo appairé (${res.demo_tpe_reader_id}).`
          : 'Lecteur T600 de démo dissocié.'
      );
      await loadAll();
    } catch (err) {
      notify(err.message || "Erreur d'appairage du lecteur T600.", true);
    } finally {
      setTpePairing(false);
    }
  };

  const handleUnpairTpe = async () => {
    setTpePairing(true);
    try {
      await partnersApi.pairDemoTpeReader(token, { registration_code: null, reader_id: null });
      notify('Lecteur T600 de démo dissocié.');
      await loadAll();
    } catch (err) {
      notify(err.message || 'Erreur dissociation T600.', true);
    } finally {
      setTpePairing(false);
    }
  };

  const handleConvertCrm = async (p) => {
    setConvertingId(p.id);
    try {
      const res = await partnersApi.convertDemoProspectToCrm(token, p.id);
      setProspects((prev) =>
        prev.map((item) =>
          item.id === p.id
            ? { ...item, statut: 'CONVERTI', id_prospect_crm: res.id_prospect_crm }
            : item
        )
      );
      notify(`"${p.nom_salon}" converti dans votre suivi commercial STACK Partners.`);
      if (onProspectConverted) onProspectConverted();
    } catch (err) {
      notify(err.message || 'Erreur conversion CRM.', true);
    } finally {
      setConvertingId(null);
    }
  };

  if (loading && !config) {
    return (
      <div style={{ ...cardStyle, textAlign: 'center', padding: '48px 20px' }}>
        <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--sp-text-muted, #64748b)' }}>
          Chargement du Studio Démo Terrain...
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* En-tete principal Tournée & Démo Terrain */}
      <div
        style={{
          ...cardStyle,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px'
        }}
      >
        <div>
          <div
            style={{
              fontSize: '11px',
              fontWeight: '800',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: '#059669'
            }}
          >
            Mode Caméléon · Prospection & Conversion Terrain
          </div>
          <h1
            style={{
              margin: '4px 0 2px',
              fontSize: isMobile ? '22px' : '26px',
              fontWeight: '900',
              letterSpacing: '-0.02em'
            }}
          >
            Tournée & Démo Terrain
          </h1>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--sp-text-muted, #64748b)' }}>
            Habillez en 1 clic votre salon bac à sable et votre T600 aux couleurs du prospect, puis envoyez sa proposition mobile trackée.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setViewMode('TOURNEE')}
            style={viewMode === 'TOURNEE' ? primaryBtn : secondaryBtn}
          >
            Ma Tournée ({prospects.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('COCKPIT')}
            style={
              viewMode === 'COCKPIT'
                ? { ...primaryBtn, backgroundColor: '#059669' }
                : secondaryBtn
            }
          >
            <Icon.Zap />
            Cockpit Démo
          </button>
          <button
            type="button"
            onClick={() => setShowTpePanel((v) => !v)}
            style={secondaryBtn}
          >
            TPE T600 : {config?.sandbox?.demo_tpe_reader_id ? 'Appairé' : 'Configurer'}
          </button>
        </div>
      </div>

      {/* Panneau discret d'appairage du lecteur T600 de demo (Stripe plateforme) */}
      {showTpePanel && (
        <div
          style={{
            ...cardStyle,
            border: '1px solid rgba(16, 185, 129, 0.28)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '8px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800' }}>
                Lecteur Stripe Reader T600 de démonstration (compte plateforme)
              </h3>
              <div style={{ fontSize: '12px', color: 'var(--sp-text-muted, #64748b)', marginTop: '2px' }}>
                Lecteur actuel : <strong>{config?.sandbox?.demo_tpe_reader_id || 'Aucun lecteur appairé'}</strong>
                {config?.sandbox?.demo_tpe_location_id ? ` · Emplacement : ${config.sandbox.demo_tpe_location_id}` : ''}
              </div>
            </div>
            {config?.sandbox?.demo_tpe_reader_id && (
              <button type="button" onClick={handleUnpairTpe} disabled={tpePairing} style={secondaryBtn}>
                Dissocier
              </button>
            )}
          </div>

          <form
            onSubmit={handlePairTpe}
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : '1.2fr 1.2fr 1fr auto',
              gap: '10px',
              alignItems: 'end'
            }}
          >
            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '4px' }}>
                Code d&apos;enregistrement T600
              </label>
              <input
                type="text"
                value={tpeRegCode}
                onChange={(e) => setTpeRegCode(e.target.value)}
                placeholder="ex. 0-splat-maple-cedar"
                style={inputStyle}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '4px' }}>
                Ou ID lecteur existant (tmr_...)
              </label>
              <input
                type="text"
                value={tpeReaderIdInput}
                onChange={(e) => setTpeReaderIdInput(e.target.value)}
                placeholder="tmr_..."
                style={inputStyle}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '4px' }}>
                Libellé (optionnel)
              </label>
              <input
                type="text"
                value={tpeLabel}
                onChange={(e) => setTpeLabel(e.target.value)}
                placeholder="T600 Démo Strasbourg"
                style={inputStyle}
              />
            </div>
            <button type="submit" disabled={tpePairing} style={primaryBtn}>
              {tpePairing ? 'Enregistrement...' : 'Enregistrer le T600'}
            </button>
          </form>
        </div>
      )}

      {/* Retour honnete de synchronisation Mode Cameleon / T600 */}
      {activationBanner && (
        <div
          style={{
            ...cardStyle,
            background: 'rgba(16, 185, 129, 0.09)',
            border: '1px solid rgba(16, 185, 129, 0.34)',
            padding: '14px 18px'
          }}
        >
          <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#047857' }}>
            {activationBanner.step}
          </div>
          {activationBanner.tpeMessage && (
            <div style={{ fontSize: '12.5px', color: 'var(--sp-text-main, #111827)', marginTop: '4px' }}>
              {activationBanner.tpeMessage}
            </div>
          )}
        </div>
      )}

      {viewMode === 'COCKPIT' ? (
        <CockpitDemoView
          token={token}
          prospect={activeProspect}
          sandbox={config?.sandbox}
          smsQuota={config?.sms_quota}
          t600PreviewUrl={lastT600PreviewUrl}
          isMobile={isMobile}
          cardStyle={cardStyle}
          inputStyle={inputStyle}
          primaryBtn={primaryBtn}
          secondaryBtn={secondaryBtn}
          notify={notify}
          onBackToTournee={() => setViewMode('TOURNEE')}
          onOpenProposition={(p) => setModalProspect(p)}
          onProspectUpdated={(updated) => {
            setProspects((prev) => prev.map((item) => (item.id === updated.id ? { ...item, ...updated } : item)));
          }}
          onConfigReload={loadAll}
        />
      ) : (
        <>
          {/* Barre d'actions & filtres de la tournee */}
          <div
            style={{
              ...cardStyle,
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              padding: '14px 18px'
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              <select
                value={filterQuartier}
                onChange={(e) => setFilterQuartier(e.target.value)}
                aria-label="Filtrer par quartier"
                style={{ ...inputStyle, width: 'auto', flex: 'none', padding: '8px 12px' }}
              >
                <option value="TOUS">Tous les quartiers</option>
                {quartiers.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>

              <select
                value={filterStatut}
                onChange={(e) => setFilterStatut(e.target.value)}
                aria-label="Filtrer par statut"
                style={{ ...inputStyle, width: 'auto', flex: 'none', padding: '8px 12px' }}
              >
                <option value="TOUS">Tous les statuts</option>
                {Object.entries(STATUT_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ ...EMPTY_FORM });
                setGPhotos([]);
                setShowAddForm((v) => !v);
              }}
              style={{ ...primaryBtn, backgroundColor: '#059669' }}
            >
              <Icon.Plus />
              {showAddForm ? 'Fermer le formulaire' : 'Ajouter un salon à ma tournée'}
            </button>
          </div>

          {/* Formulaire preparation prospect + Auto-remplissage Google Places */}
          {showAddForm && (
            <div style={cardStyle}>
              <h3 style={{ margin: '0 0 12px', fontSize: '17px', fontWeight: '800' }}>
                {editingId ? 'Modifier le salon prospecté' : 'Préparer un nouveau salon prospect'}
              </h3>

              {/* Recherche Google Places (proxy backend securise, repli manuel si cle absente) */}
              <form
                onSubmit={handleGoogleSearch}
                style={{
                  padding: '14px',
                  borderRadius: '16px',
                  background: 'rgba(148, 163, 184, 0.08)',
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                  marginBottom: '16px'
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: '800', marginBottom: '8px' }}>
                  Auto-remplissage Google Places {config?.google_places_configured ? '(Actif)' : '(Mode manuel actif)'}
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: isMobile ? '1fr' : '1.6fr 1fr auto',
                    gap: '8px'
                  }}
                >
                  <input
                    type="text"
                    value={gQuery}
                    onChange={(e) => setGQuery(e.target.value)}
                    placeholder="Nom du salon (ex. Atelier Coiffure Kléber)"
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    value={gVille}
                    onChange={(e) => setGVille(e.target.value)}
                    placeholder="Ville (ex. Strasbourg)"
                    style={inputStyle}
                  />
                  <button type="submit" disabled={gSearching} style={primaryBtn}>
                    <Icon.Search />
                    {gSearching ? 'Recherche...' : 'Rechercher'}
                  </button>
                </div>

                {gResults.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                    {gResults.map((place) => (
                      <button
                        key={place.google_place_id || place.nom_salon}
                        type="button"
                        onClick={() => handleSelectGooglePlace(place)}
                        style={{
                          textAlign: 'left',
                          padding: '10px 12px',
                          borderRadius: '12px',
                          border: '1px solid rgba(148,163,184,0.28)',
                          background: 'var(--sp-bg-input, #ffffff)',
                          cursor: 'pointer',
                          color: 'var(--sp-text-main, #111827)'
                        }}
                      >
                        <div style={{ fontWeight: '800', fontSize: '13.5px' }}>{place.nom_salon}</div>
                        <div style={{ fontSize: '12px', color: 'var(--sp-text-muted, #64748b)' }}>
                          {place.adresse}
                          {place.google_rating ? ` · ${place.google_rating}/5 (${place.google_reviews_count ?? place.google_review_count ?? 0} avis)` : ''}
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {gPhotos.length > 1 && (
                  <div style={{ marginTop: '10px' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: '700', marginBottom: '6px' }}>
                      Photos Google disponibles ({gPhotos.length}) :
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {gPhotos.map((ph, idx) => (
                        <button
                          key={ph.name}
                          type="button"
                          disabled={photoBusy}
                          onClick={() => handlePickGooglePhoto(ph.name)}
                          style={{ ...secondaryBtn, padding: '6px 11px', fontSize: '11.5px' }}
                        >
                          Importer photo {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </form>

              {/* Champs manuels complets (toujours editables) */}
              <form onSubmit={handleSaveProspect} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, minmax(0, 1fr))',
                    gap: '10px'
                  }}
                >
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '4px' }}>
                      Nom du salon *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.nom_salon}
                      onChange={(e) => setForm({ ...form, nom_salon: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '4px' }}>
                      Prénom du gérant
                    </label>
                    <input
                      type="text"
                      value={form.prenom_gerant}
                      onChange={(e) => setForm({ ...form, prenom_gerant: e.target.value })}
                      placeholder="Ex. Camille"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '4px' }}>
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      value={form.telephone}
                      onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                      placeholder="06..."
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '4px' }}>
                      Adresse
                    </label>
                    <input
                      type="text"
                      value={form.adresse}
                      onChange={(e) => setForm({ ...form, adresse: e.target.value })}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '4px' }}>
                      Quartier / Zone de passage
                    </label>
                    <input
                      type="text"
                      value={form.quartier}
                      onChange={(e) => setForm({ ...form, quartier: e.target.value })}
                      placeholder="Ex. Petite France / Centre"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '4px' }}>
                      Ordre de passage
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.ordre_passage}
                      onChange={(e) => setForm({ ...form, ordre_passage: Number(e.target.value) })}
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '4px' }}>
                      Profil métier (preset démo)
                    </label>
                    <select
                      value={form.profil_metier}
                      onChange={(e) => setForm({ ...form, profil_metier: e.target.value })}
                      style={inputStyle}
                    >
                      {Object.entries(PROFIL_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '4px' }}>
                      Thème d&apos;écran T600
                    </label>
                    <select
                      value={form.theme_t600}
                      onChange={(e) => setForm({ ...form, theme_t600: e.target.value })}
                      style={inputStyle}
                    >
                      {TPE_SPLASHSCREEN_THEMES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.nom}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '4px' }}>
                      Lien direct avis Google
                    </label>
                    <input
                      type="url"
                      value={form.google_review_url}
                      onChange={(e) => setForm({ ...form, google_review_url: e.target.value })}
                      placeholder="https://search.google.com/local/writereview?..."
                      style={inputStyle}
                    />
                  </div>
                </div>

                {/* Forfait recommande (selecteur segmente 3 choix) */}
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', fontWeight: '700', marginBottom: '6px' }}>
                    Forfait recommandé sur la proposition
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
                    {[
                      { id: 'essentiel', label: 'Essentiel (590 €/an)' },
                      { id: 'pro', label: 'Pro (690 €/an)' },
                      { id: 'premium', label: 'Premium (990 €/an)' }
                    ].map((opt) => {
                      const active = (form.forfait_recommande || 'pro') === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setForm({ ...form, forfait_recommande: opt.id })}
                          style={{
                            ...secondaryBtn,
                            padding: '9px 10px',
                            fontSize: '12px',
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

                {/* Photo vitrine persistee sur STACK */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px',
                    borderRadius: '14px',
                    background: 'rgba(148,163,184,0.08)'
                  }}
                >
                  {form.photo_url ? (
                    <img
                      src={form.photo_url}
                      alt="Aperçu vitrine"
                      style={{ width: '74px', height: '54px', objectFit: 'cover', borderRadius: '10px' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '74px',
                        height: '54px',
                        borderRadius: '10px',
                        background: 'rgba(148,163,184,0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '11px',
                        color: 'var(--sp-text-muted, #64748b)'
                      }}
                    >
                      Aucune
                    </div>
                  )}
                  <div style={{ flex: 1, minWidth: '180px' }}>
                    <div style={{ fontSize: '12px', fontWeight: '700' }}>Photo vitrine du salon (pour T600 & proposition)</div>
                    <div style={{ fontSize: '11.5px', color: 'var(--sp-text-muted, #64748b)' }}>
                      Importée depuis Google Places ou prise depuis votre téléphone.
                    </div>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleLocalFileChange}
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    disabled={photoBusy}
                    onClick={() => fileInputRef.current?.click()}
                    style={secondaryBtn}
                  >
                    {photoBusy ? 'Import en cours...' : 'Importer une photo'}
                  </button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setEditingId(null);
                    }}
                    style={secondaryBtn}
                  >
                    Annuler
                  </button>
                  <button type="submit" disabled={savingForm} style={{ ...primaryBtn, backgroundColor: '#059669' }}>
                    {savingForm ? 'Enregistrement...' : editingId ? 'Enregistrer les modifications' : 'Ajouter à la tournée'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* File de prospects de la tournee */}
          {filteredProspects.length === 0 ? (
            <div style={{ ...cardStyle, textAlign: 'center', padding: '42px 20px' }}>
              <div style={{ fontSize: '15px', fontWeight: '800', marginBottom: '6px' }}>
                Aucun salon dans votre tournée pour le moment
              </div>
              <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--sp-text-muted, #64748b)' }}>
                Préparez vos 5 à 20 prochains salons avant de partir sur le terrain : recherche Google Places, photo et profil métier en quelques secondes.
              </p>
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                style={{ ...primaryBtn, backgroundColor: '#059669' }}
              >
                <Icon.Plus />
                Préparer mon premier salon
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredProspects.map((p) => {
                const isActive = config?.sandbox?.demo_active_prospect_id === p.id;
                const installInfo = getInstallRequestInfo(p);
                const trackingBadges = getTrackingBadges(p);
                const st = STATUT_LABELS[p.statut] || STATUT_LABELS.A_VISITER;
                const isActivating = activatingId === p.id;
                const isConverting = convertingId === p.id;

                return (
                  <article
                    key={p.id}
                    style={{
                      ...cardStyle,
                      marginBottom: 0,
                      border: installInfo
                        ? '1.5px solid #059669'
                        : isActive
                          ? '1.5px solid rgba(16, 185, 129, 0.55)'
                          : undefined
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '14px'
                      }}
                    >
                      {/* Mise en evidence prioritaire si une demande d'installation a ete soumise */}
                      {installInfo && (
                        <div
                          data-prospect-install-badge="true"
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                            padding: '10px 12px',
                            borderRadius: '12px',
                            background: 'rgba(16, 185, 129, 0.14)',
                            border: '1px solid rgba(5, 150, 105, 0.35)',
                            color: '#065f46'
                          }}
                        >
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', fontSize: '12.5px', fontWeight: '800' }}>
                            <span>
                              {[
                                'Installation demandée',
                                installInfo.creneau || null,
                                installInfo.telephone || null
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                            {installInfo.is_preview_test && (
                              <span
                                style={{
                                  fontSize: '10px',
                                  fontWeight: '800',
                                  padding: '2px 7px',
                                  borderRadius: '999px',
                                  background: 'rgba(180, 83, 9, 0.14)',
                                  color: '#b45309',
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.04em'
                                }}
                              >
                                Test
                              </span>
                            )}
                          </div>
                          <span style={{ fontSize: '11px', fontWeight: '700', color: '#047857' }}>
                            {formatRelativeTime(installInfo.requested_at)}
                          </span>
                        </div>
                      )}
                      {/* Ligne 1 : Identite prospect, adresse, statut & badges de suivi */}
                      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', minWidth: 0 }}>
                        {p.photo_url ? (
                          <img
                            src={p.photo_url}
                            alt={p.nom_salon}
                            style={{
                              width: '64px',
                              height: '64px',
                              borderRadius: '14px',
                              objectFit: 'cover',
                              flexShrink: 0
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: '64px',
                              height: '64px',
                              borderRadius: '14px',
                              background: 'rgba(17, 24, 39, 0.08)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: '800',
                              fontSize: '18px',
                              flexShrink: 0
                            }}
                          >
                            {String(p.nom_salon || 'S').slice(0, 2).toUpperCase()}
                          </div>
                        )}

                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '16.5px', fontWeight: '800', wordBreak: 'break-word' }}>{p.nom_salon}</span>
                            {isActive && (
                              <span
                                style={{
                                  fontSize: '10.5px',
                                  fontWeight: '800',
                                  padding: '2px 8px',
                                  borderRadius: '999px',
                                  background: 'rgba(16,185,129,0.16)',
                                  color: '#047857'
                                }}
                              >
                                Actif sur ma démo
                              </span>
                            )}
                            {trackingBadges.map((badge) => (
                              <span
                                key={badge.text}
                                style={{
                                  fontSize: '10.5px',
                                  fontWeight: '800',
                                  padding: '2px 8px',
                                  borderRadius: '999px',
                                  background: badge.bg,
                                  color: badge.color
                                }}
                              >
                                {badge.text}
                              </span>
                            ))}
                          </div>

                          <div style={{ fontSize: '12.5px', color: 'var(--sp-text-muted, #64748b)', marginTop: '4px', lineHeight: 1.45 }}>
                            {[p.quartier, p.adresse, p.prenom_gerant ? `Gérant : ${p.prenom_gerant}` : null]
                              .filter(Boolean)
                              .join(' · ') || 'Adresse non renseignée'}
                          </div>

                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginTop: '8px' }}>
                            <span style={{ fontSize: '11.5px', fontWeight: '700', color: 'var(--sp-text-muted, #64748b)' }}>
                              {PROFIL_LABELS[p.profil_metier] || p.profil_metier}
                            </span>
                            {p.google_rating && (
                              <span style={{ fontSize: '11.5px', fontWeight: '700', color: 'var(--sp-text-muted, #64748b)' }}>
                                Google {Number(p.google_rating).toFixed(1)}/5 ({p.google_reviews_count ?? p.google_review_count ?? 0} avis)
                              </span>
                            )}
                            <select
                              value={p.statut}
                              onChange={(e) => handleStatusChange(p, e.target.value)}
                              aria-label={`Statut de ${p.nom_salon}`}
                              style={{
                                fontSize: '11.5px',
                                fontWeight: '800',
                                padding: '4px 10px',
                                borderRadius: '999px',
                                border: 'none',
                                background: st.bg,
                                color: st.color,
                                cursor: 'pointer'
                              }}
                            >
                              {Object.entries(STATUT_LABELS).map(([k, v]) => (
                                <option key={k} value={k}>
                                  {v.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Ligne 2 : Barre d'actions terrain propre sans jamais ecraser le texte */}
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '8px',
                          alignItems: 'center',
                          paddingTop: '12px',
                          borderTop: '1px solid rgba(148, 163, 184, 0.18)'
                        }}
                      >
                        <button
                          type="button"
                          disabled={isActivating}
                          onClick={() => handleActivateCameleon(p, false)}
                          style={{ ...primaryBtn, padding: '9px 14px', fontSize: '12px' }}
                        >
                          <Icon.Zap />
                          {isActivating ? 'Activation...' : 'Activer sur ma démo & TPE'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (isActive) {
                              setActiveProspectId(p.id);
                              setViewMode('COCKPIT');
                            } else {
                              handleActivateCameleon(p, true);
                            }
                          }}
                          style={{
                            ...secondaryBtn,
                            padding: '9px 13px',
                            fontSize: '12px',
                            borderColor: 'rgba(16,185,129,0.4)',
                            color: '#047857'
                          }}
                        >
                          Lancer la démo
                        </button>

                        <button
                          type="button"
                          onClick={() => setModalProspect(p)}
                          style={{ ...secondaryBtn, padding: '9px 13px', fontSize: '12px' }}
                        >
                          <Icon.ArrowUpRight />
                          Proposition
                        </button>

                        <button
                          type="button"
                          disabled={isConverting}
                          onClick={() => handleConvertCrm(p)}
                          style={{ ...secondaryBtn, padding: '9px 12px', fontSize: '12px' }}
                        >
                          <Icon.Check />
                          {isConverting
                            ? 'Conversion...'
                            : p.id_prospect_crm
                              ? 'Dossier CRM à jour'
                              : "Convertir en dossier d'installation"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStartEdit(p)}
                          style={{ ...secondaryBtn, padding: '8px 11px', fontSize: '11.5px' }}
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProspect(p)}
                          style={{
                            ...secondaryBtn,
                            padding: '8px 11px',
                            fontSize: '11.5px',
                            color: '#b91c1c'
                          }}
                        >
                          Supprimer
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Modal 10s generation de la Proposition Interactive Mobile */}
      <ModalPropositionSnapshot
        isOpen={Boolean(modalProspect)}
        onClose={() => setModalProspect(null)}
        token={token}
        prospect={modalProspect}
        publicBookingUrl={config?.sandbox?.public_booking_url}
        inputStyle={inputStyle}
        primaryBtn={primaryBtn}
        secondaryBtn={secondaryBtn}
        notify={notify}
        onSnapshotCreated={() => loadAll()}
      />
    </div>
  );
}
