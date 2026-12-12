// src/components/dashboard/ModalSignatureContrat.jsx
// Modal de consultation et de signature électronique simple (SES - Art. 1366 à 1368 Code civil)
// Contrat de Mandat d'Agent Commercial Indépendant v2.0 (Art. L.134-1 à L.134-17 Code de commerce)

import React, { useState, useRef, useEffect, useCallback, memo } from 'react';
import { Icon } from '../common/Icons';

export const CONTRAT_VERSION = '2.0';

const DEFAULT_MANDANT = {
  raison_sociale: 'STACK Software',
  forme_juridique: 'Entrepreneur Individuel (EI)',
  rcs: 'RCS / RNE Strasbourg',
  siret: '130 737 240 00015',
  siege_social: '32 rue du Goujon, 67000 Strasbourg - France',
  representant: 'Valentin Tardy',
  qualite: 'Entrepreneur Individuel - Fondateur',
  tva: 'TVA non applicable, art. 293 B du CGI',
  contact_email: 'contact@stack-app.fr'
};

const DEFAULT_PREAMBULE =
  "Le Mandant développe et édite la solution logicielle intégrée d'encaissement et de gestion « STACK » destinée aux salons de coiffure, barbiers et instituts de beauté, conforme aux conditions d'inaltérabilité, de sécurisation, de conservation et d'archivage de l'article 286, I-3° bis du Code général des impôts (attestation individuelle éditeur BOI-LETTRE-000242). Le Mandataire déclare disposer des compétences, du statut professionnel indépendant et de l'organisation nécessaires à la commercialisation et au déploiement de cette solution dans le cadre des articles L.134-1 et suivants du Code de commerce.";

export const ARTICLES_MANDAT_V2 = [
  {
    num: 1,
    titre: "OBJET DU MANDAT ET PRESTATIONS ANNEXES FACULTATIVES",
    texte:
      "1.1 Mandat d'agent commercial : Le Mandant confie au Mandataire, qui l'accepte, le mandat d'intérêt commun non exclusif de démarcher, négocier et conclure des contrats d'abonnement à la solution logicielle d'encaissement et de gestion « STACK » auprès des professionnels de la coiffure, barbiers et instituts de beauté, au nom et pour le compte du Mandant, dans le strict respect des tarifs et conditions générales en vigueur.\n" +
      "1.2 Prestations techniques annexes facultatives : En dehors de son mandat de négociation, le Mandataire peut se voir proposer ponctuellement des prestations indépendantes de mise en service sur site (installation, paramétrage et prise en main) ou de dépannage matériel. Chaque intervention technique est librement acceptée ou refusée au cas par cas par le Mandataire, sans aucune obligation de disponibilité ni lien de subordination."
  },
  {
    num: 2,
    titre: "STATUT JURIDIQUE, INDÉPENDANCE ET ASSURANCE RC PRO",
    texte:
      "2.1 Indépendance absolue : Le Mandataire exerce son activité en qualité d'agent commercial indépendant conformément aux articles L.134-1 et suivants du Code de commerce. Les parties constatent et reconnaissent expressément l'absence totale de tout lien de subordination, d'horaires imposés, de quotas disciplinaires ou de direction hiérarchique. Le Mandataire organise librement son emploi du temps, ses tournées et ses moyens matériels et humains.\n" +
      "2.2 Assurance RC Pro obligatoire : Le Mandataire déclare être titulaire d'une assurance Responsabilité Civile Professionnelle en cours de validité couvrant son activité commerciale ainsi que ses interventions techniques dans les locaux des clients, et s'engage à maintenir cette garantie et à en justifier à chaque renouvellement."
  },
  {
    num: 3,
    titre: "IMMATRICULATION SIRET / RSAC ET OBLIGATIONS DE VIGILANCE",
    texte:
      "3.1 Immatriculation obligatoire : Le Mandataire doit disposer d'un numéro SIRET actif avant toute émission de facture et procéder à son immatriculation au Registre Spécial des Agents Commerciaux (RSAC) tenu au greffe du tribunal compétent conformément à l'article R.134-6 du Code de commerce.\n" +
      "3.2 Condition suspensive encadrée : L'activation opérationnelle du compte et le règlement des factures sont subordonnés à la transmission et à la validation manuelle par le Mandant, dans un délai maximum de trente (30) jours calendaires suivant la signature, d'un avis SIRENE (SIRET), d'un extrait RSAC (ou récépissé de dépôt), d'une pièce d'identité, d'une attestation d'assurance RC Pro et d'un RIB professionnel.\n" +
      "3.3 Lutte contre le travail dissimulé (art. L.8222-1 du Code du travail) : Conformément à la réglementation, le Mandataire s'engage à fournir tous les six (6) mois une attestation de vigilance URSSAF en cours de validité."
  },
  {
    num: 4,
    titre: "ABSENCE DE POUVOIR D'ENCAISSEMENT",
    texte:
      "Le Mandataire n'est en aucun cas autorisé à encaisser directement auprès des clients ou prospects des sommes d'argent (espèces, chèques, cartes bancaires ou virements) au titre des abonnements ou frais d'activation dus au Mandant. Tous les règlements dus au Mandant sont encaissés exclusivement par celui-ci via ses prestataires de paiement agréés."
  },
  {
    num: 5,
    titre: "RÉMUNÉRATION, PRESTATIONS TERRAIN ET PRIME DE DÉVELOPPEMENT DE PORTEFEUILLE",
    texte:
      "5.1 Prestations terrain d'installation et de dépannage (exigibles dès le 1er établissement, sans seuil) :\n" +
      "- Forfait d'installation et de mise en service terrain : Pour chaque établissement installé, paramétré et formé sur place par le Mandataire dans le cadre d'une prestation librement acceptée et validée, le Mandataire perçoit un forfait de 99,00 € HT (ou 50,00 € HT dans le cadre d'un parrainage assisté), exigible dès le 1er établissement.\n" +
      "- Forfait d'intervention technique sur site : Pour toute intervention de diagnostic ou de dépannage physique librement acceptée et validée préalablement par le Mandant, le Mandataire perçoit un forfait de 39,00 € HT.\n" +
      "5.2 Prime récurrente de développement de portefeuille (20 % HT sur 24 mois — palier d'acquisition à 3 établissements actifs) :\n" +
      "En complément des forfaits ci-dessus et afin de récompenser la constitution durable d'un portefeuille commercial actif, le Mandataire bénéficie d'une prime récurrente de 20 % HT assise sur les montants nets hors taxes effectivement encaissés par le Mandant au titre des abonnements logiciels payants des établissements affiliés par son intervention directe, pendant vingt-quatre (24) mois consécutifs par établissement à compter du premier encaissement effectif (ou à compter du 4e mois en cas de parrainage assisté).\n" +
      "Condition d'acquisition (fait générateur — art. L.134-5 et L.134-9 C. com.) : Le droit à cette prime récurrente est expressément subordonné à l'atteinte d'un portefeuille d'au moins trois (3) établissements affiliés simultanément actifs et payants (hors périodes d'essai gratuit et salons de démonstration). Tant que ce palier de trois (3) établissements actifs n'est pas atteint, les montants affichés sur le portail constituent un suivi prévisionnel non acquis et non exigible. Dès le franchissement du palier de trois (3) établissements actifs payants, le fait générateur est réalisé : la prime prévisionnelle cumulée devient définitivement acquise à cette date et est liquidée conformément à l'article 6. Aucune prime n'est due sur les factures impayées, rejetées ou remboursées."
  },
  {
    num: 6,
    titre: "RELEVÉ, FACTURATION, AUTOFACTURATION ET PAIEMENT (ART. L.134-10)",
    texte:
      "6.1 Relevé et exigibilité : Conformément aux articles R.134-3 et L.134-10 du Code de commerce, le Mandant met à disposition sur le portail STACK Partners un relevé détaillé des sommes acquises. Toute prime ou commission définitivement acquise est réglée mensuellement et, en tout état de cause, au plus tard le dernier jour du mois suivant le trimestre civil au cours duquel elle a été acquise.\n" +
      "6.2 Facturation et mandat d'autofacturation (art. 289, I-2 CGI) : Le Mandataire émet une facture conforme comportant ses mentions légales obligatoires (SIRET, RSAC, mention TVA ou art. 293 B du CGI, IBAN). Lorsque le Mandataire utilise l'outil d'édition de factures du portail STACK Partners, il donne expressément mandat au Mandant d'émettre les factures en son nom et pour son compte ; le Mandataire conserve l'entière responsabilité de ses obligations fiscales et dispose d'un délai de quinze (15) jours pour contester toute facture émise.\n" +
      "6.3 Délai de règlement et retards : Les factures conformes sont réglées par virement bancaire sous trente (30) jours à compter de leur émission. Tout retard de paiement entraîne de plein droit des pénalités au taux directeur de la BCE majoré de 10 points et une indemnité forfaitaire de recouvrement de 40 € (art. L.441-10 Code de commerce)."
  },
  {
    num: 7,
    titre: "LOYAUTÉ, NON-CONCURRENCE ET DÉONTOLOGIE",
    texte:
      "Conformément aux articles L.134-3 et L.134-4 du Code de commerce, les parties sont tenues d'une obligation réciproque de loyauté et d'information. Pendant toute la durée du mandat, le Mandataire s'interdit de représenter, promouvoir ou commercialiser toute solution logicielle de caisse ou de gestion concurrente destinée aux secteurs de la coiffure, des barbiers ou de la beauté sans accord préalable et écrit du Mandant. Le Mandataire s'engage à présenter fidèlement le statut légal de STACK (logiciel conforme à l'article 286, I-3° bis du CGI sous attestation individuelle éditeur BOI-LETTRE-000242) et s'interdit formellement d'alléguer une certification tierce inexistante."
  },
  {
    num: 8,
    titre: "PROPRIÉTÉ INTELLECTUELLE ET CONFIDENTIALITÉ",
    texte:
      "8.1 Propriété intellectuelle : Les marques, logos, supports commerciaux et logiciels STACK demeurent la propriété exclusive du Mandant. Le Mandataire dispose d'un droit d'usage strictement limité à l'exécution du mandat et cesse toute utilisation dès sa cessation.\n" +
      "8.2 Confidentialité : Le Mandataire s'interdit de divulguer à des tiers, pendant toute la durée du contrat et pendant cinq (5) années suivant sa cessation, les tarifs internes, fichiers prospects ou clients, procédés techniques ou informations confidentielles du Mandant."
  },
  {
    num: 9,
    titre: "PROTECTION DES DONNÉES PERSONNELLES (RGPD)",
    texte:
      "Dans le cadre de son activité de prospection et d'accompagnement, le Mandataire s'engage à respecter le Règlement (UE) 2016/679 (RGPD) et la loi Informatique et Libertés. Les données personnelles des prospects et clients collectées pour le compte du Mandant ne peuvent être utilisées à aucune autre fin ni conservées par le Mandataire après la cessation du mandat."
  },
  {
    num: 10,
    titre: "DURÉE DU MANDAT, PRÉAVIS ET CESSATION (ART. L.134-11 À L.134-13)",
    texte:
      "10.1 Durée et préavis : Le présent contrat est conclu pour une durée indéterminée. Conformément à l'article L.134-11 du Code de commerce, chaque partie peut y mettre fin par lettre recommandée avec accusé de réception moyennant un préavis d'un (1) mois au cours de la première année, deux (2) mois au cours de la deuxième année, et trois (3) mois à compter de la troisième année.\n" +
      "10.2 Faute grave et cessation : En cas de faute grave d'une partie (notamment fraude, encaissement illicite de fonds clients, allégation commerciale trompeuse, acte de concurrence déloyale ou violation grave de confidentialité), le contrat peut être résilié sans préavis. Les droits éventuels liés à la cessation du contrat sont régis exclusivement par les dispositions d'ordre public des articles L.134-12 et L.134-13 du Code de commerce."
  },
  {
    num: 11,
    titre: "CONVENTION DE PREUVE ÉLECTRONIQUE (ART. 1366 À 1368 CODE CIVIL)",
    texte:
      "Conformément aux articles 1366, 1367 et 1368 du Code civil et au Règlement (UE) n° 910/2014 (eIDAS — signature électronique simple), les parties conviennent expressément d'accepter la signature électronique apposée via le portail authentifié STACK Partners comme mode de preuve valable de leur consentement. Le dossier technique de preuve associe l'identifiant du compte authentifié, l'horodatage serveur UTC, l'adresse IP publique de connexion, le navigateur utilisé, le tracé numérisé de signature ainsi que l'empreinte d'intégrité SHA-256 calculée sur l'intégralité du texte contractuel et de la signature. Les parties reconnaissent la recevabilité de ce dossier de preuve entre professionnels."
  },
  {
    num: 12,
    titre: "MODIFICATION, NULLITÉ PARTIELLE ET INTÉGRALITÉ",
    texte:
      "Toute modification du présent contrat nécessite un avenant écrit accepté par les deux parties. Si l'une des stipulations devait être déclarée nulle ou réputée non écrite par une juridiction compétente, les autres stipulations conserveraient toute leur force et leur portée."
  },
  {
    num: 13,
    titre: "DROIT APPLICABLE ET ATTRIBUTION DE JURIDICTION",
    texte:
      "Le présent contrat est exclusivement régi par le droit français. À défaut de règlement amiable dans un délai de trente (30) jours suivant notification écrite du différend, tout litige relatif à sa validité, son interprétation, son exécution ou sa cessation relève de la compétence exclusive des tribunaux compétents du ressort de Strasbourg, nonobstant pluralité de défendeurs ou appel en garantie."
  }
];

// ============================================================================
// PAVÉ DE SIGNATURE ISOLÉ & MÉMOÏSÉ : COURBES DE BÉZIER O(1) + RETINA + ZERO LAG
// ============================================================================
const SignaturePadPro = memo(function SignaturePadPro({
  nomAgent,
  onSignatureChange,
  disabled = false
}) {
  const [mode, setMode] = useState('draw'); // 'draw' | 'type'
  const [typedName, setTypedName] = useState(nomAgent || '');
  const [strokeCount, setStrokeCount] = useState(0);
  const [hasValidDraw, setHasValidDraw] = useState(false);

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const rectRef = useRef(null);
  const strokesRef = useRef([]);
  const currentStrokeRef = useRef(null);
  const lastMidRef = useRef(null);
  const totalDistanceRef = useRef(0);

  const CANVAS_HEIGHT = 160;
  const MIN_DRAW_DISTANCE = 28;

  const replayStrokes = useCallback((ctx, strokes) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.fillStyle = '#0f172a';

    for (const stroke of strokes) {
      const pts = stroke.points;
      if (!pts || pts.length === 0) continue;

      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0].x, pts[0].y, pts[0].w / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      let prevMid = { x: pts[0].x, y: pts[0].y };
      for (let i = 1; i < pts.length; i++) {
        const pPrev = pts[i - 1];
        const pCurr = pts[i];
        const mid = { x: (pPrev.x + pCurr.x) / 2, y: (pPrev.y + pCurr.y) / 2 };

        ctx.lineWidth = pCurr.w;
        ctx.beginPath();
        ctx.moveTo(prevMid.x, prevMid.y);
        ctx.quadraticCurveTo(pPrev.x, pPrev.y, mid.x, mid.y);
        ctx.stroke();

        prevMid = mid;
      }

      const last = pts[pts.length - 1];
      ctx.lineWidth = last.w;
      ctx.beginPath();
      ctx.moveTo(prevMid.x, prevMid.y);
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }
  }, []);

  const renderTypedSignature = useCallback(
    (text) => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const width = container.clientWidth || 640;
      const height = CANVAS_HEIGHT;

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cleanText = (text || '').trim();
      if (!cleanText) {
        onSignatureChange(false, null);
        return;
      }

      let fontSize = 44;
      const fontFamily =
        "'Snell Roundhand', 'Brush Script MT', 'Apple Chancery', 'Segoe Script', Georgia, cursive";
      ctx.font = `italic ${fontSize}px ${fontFamily}`;
      while (ctx.measureText(cleanText).width > width - 64 && fontSize > 22) {
        fontSize -= 2;
        ctx.font = `italic ${fontSize}px ${fontFamily}`;
      }

      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cleanText, width / 2, height / 2 - 4);

      onSignatureChange(cleanText.length >= 2, () => canvas.toDataURL('image/png'));
    },
    [onSignatureChange]
  );

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const width = container.clientWidth || 640;
      const height = CANVAS_HEIGHT;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (mode === 'draw') {
        replayStrokes(ctx, strokesRef.current);
      } else {
        renderTypedSignature(typedName);
      }
    };

    syncCanvasSize();

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => syncCanvasSize());
      ro.observe(container);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', syncCanvasSize);
    return () => window.removeEventListener('resize', syncCanvasSize);
  }, [mode, typedName, replayStrokes, renderTypedSignature]);

  useEffect(() => {
    if (mode === 'type') {
      renderTypedSignature(typedName);
    } else {
      const canvas = canvasRef.current;
      const valid = totalDistanceRef.current >= MIN_DRAW_DISTANCE;
      setHasValidDraw(valid);
      onSignatureChange(valid, valid && canvas ? () => canvas.toDataURL('image/png') : null);
    }
  }, [mode, typedName, renderTypedSignature, onSignatureChange]);

  const computeTotalDistance = (strokes) => {
    let dist = 0;
    for (const s of strokes) {
      for (let i = 1; i < s.points.length; i++) {
        dist += Math.hypot(s.points[i].x - s.points[i - 1].x, s.points[i].y - s.points[i - 1].y);
      }
    }
    return dist;
  };

  const handlePointerDown = (e) => {
    if (disabled || mode !== 'draw') return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    e.preventDefault();
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const rect = canvas.getBoundingClientRect();
    rectRef.current = rect;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const now = performance.now();

    const firstPoint = { x, y, w: 2.3, t: now };
    const newStroke = { points: [firstPoint] };
    strokesRef.current.push(newStroke);
    currentStrokeRef.current = newStroke;
    lastMidRef.current = { x, y };
    isDrawingRef.current = true;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(x, y, 1.15, 0, Math.PI * 2);
    ctx.fill();
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || disabled || mode !== 'draw') return;

    const canvas = canvasRef.current;
    const rect = rectRef.current;
    const stroke = currentStrokeRef.current;
    if (!canvas || !rect || !stroke) return;

    e.preventDefault();

    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#0f172a';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const rawCoalesced = e.nativeEvent?.getCoalescedEvents?.();
    const events = rawCoalesced && rawCoalesced.length > 0 ? rawCoalesced : [e.nativeEvent || e];

    for (const ev of events) {
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      const pts = stroke.points;
      const prev = pts[pts.length - 1];

      const dist = Math.hypot(x - prev.x, y - prev.y);
      if (dist < 1.5) continue;

      const now = ev.timeStamp || performance.now();
      const dt = Math.max(now - prev.t, 1);
      const velocity = dist / dt;
      const targetWidth = Math.max(1.4, Math.min(2.8, 2.7 - velocity * 0.55));
      const smoothedWidth = prev.w * 0.7 + targetWidth * 0.3;

      const nextPoint = { x, y, w: smoothedWidth, t: now };
      const mid = { x: (prev.x + x) / 2, y: (prev.y + y) / 2 };

      ctx.lineWidth = smoothedWidth;
      ctx.beginPath();
      ctx.moveTo(lastMidRef.current.x, lastMidRef.current.y);
      ctx.quadraticCurveTo(prev.x, prev.y, mid.x, mid.y);
      ctx.stroke();

      pts.push(nextPoint);
      lastMidRef.current = mid;
      totalDistanceRef.current += dist;
    }
  };

  const finishStroke = (e) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    const canvas = canvasRef.current;
    const stroke = currentStrokeRef.current;

    if (canvas && stroke && stroke.points.length > 1 && lastMidRef.current) {
      const last = stroke.points[stroke.points.length - 1];
      const ctx = canvas.getContext('2d');
      ctx.strokeStyle = '#0f172a';
      ctx.lineCap = 'round';
      ctx.lineWidth = last.w;
      ctx.beginPath();
      ctx.moveTo(lastMidRef.current.x, lastMidRef.current.y);
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }

    if (canvas && e?.pointerId !== undefined) {
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }

    currentStrokeRef.current = null;
    const valid = totalDistanceRef.current >= MIN_DRAW_DISTANCE;

    setStrokeCount(strokesRef.current.length);
    setHasValidDraw(valid);
    onSignatureChange(valid, valid && canvas ? () => canvas.toDataURL('image/png') : null);
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    strokesRef.current.pop();
    totalDistanceRef.current = computeTotalDistance(strokesRef.current);

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (canvas && container) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, container.clientWidth, CANVAS_HEIGHT);
      replayStrokes(ctx, strokesRef.current);
    }

    const valid = totalDistanceRef.current >= MIN_DRAW_DISTANCE;
    setStrokeCount(strokesRef.current.length);
    setHasValidDraw(valid);
    onSignatureChange(valid, valid && canvas ? () => canvas.toDataURL('image/png') : null);
  };

  const handleClear = () => {
    strokesRef.current = [];
    totalDistanceRef.current = 0;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (canvas && container) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, container.clientWidth, CANVAS_HEIGHT);
    }

    setStrokeCount(0);
    setHasValidDraw(false);
    onSignatureChange(false, null);
  };

  const isSignatureActive = mode === 'draw' ? hasValidDraw : typedName.trim().length >= 2;

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        border: `1.5px solid ${isSignatureActive ? '#10b981' : '#e2e8f0'}`,
        padding: '16px',
        marginBottom: '14px',
        transition: 'border-color 0.18s ease'
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>
            Votre signature électronique
          </span>
          {isSignatureActive && (
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: '700',
                color: '#047857',
                backgroundColor: '#ecfdf5',
                border: '1px solid #a7f3d0',
                padding: '2px 8px',
                borderRadius: '999px'
              }}
            >
              Prête
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'inline-flex', backgroundColor: '#f1f5f9', padding: '3px', borderRadius: '10px' }}>
            <button
              type="button"
              onClick={() => setMode('draw')}
              style={{
                border: 'none',
                padding: '5px 11px',
                borderRadius: '7px',
                fontSize: '11.5px',
                fontWeight: '700',
                cursor: 'pointer',
                backgroundColor: mode === 'draw' ? '#ffffff' : 'transparent',
                color: mode === 'draw' ? '#0f172a' : '#64748b',
                boxShadow: mode === 'draw' ? '0 1px 2px rgba(15,23,42,0.08)' : 'none'
              }}
            >
              Dessiner
            </button>
            <button
              type="button"
              onClick={() => setMode('type')}
              style={{
                border: 'none',
                padding: '5px 11px',
                borderRadius: '7px',
                fontSize: '11.5px',
                fontWeight: '700',
                cursor: 'pointer',
                backgroundColor: mode === 'type' ? '#ffffff' : 'transparent',
                color: mode === 'type' ? '#0f172a' : '#64748b',
                boxShadow: mode === 'type' ? '0 1px 2px rgba(15,23,42,0.08)' : 'none'
              }}
            >
              Saisir
            </button>
          </div>

          {mode === 'draw' && strokeCount > 0 && (
            <>
              <button
                type="button"
                onClick={handleUndo}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '5px 10px',
                  color: '#334155',
                  fontSize: '11.5px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleClear}
                style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  borderRadius: '8px',
                  padding: '5px 10px',
                  color: '#dc2626',
                  fontSize: '11.5px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Effacer
              </button>
            </>
          )}
        </div>
      </div>

      {mode === 'type' && (
        <div style={{ marginBottom: '10px' }}>
          <input
            type="text"
            value={typedName}
            onChange={(e) => setTypedName(e.target.value)}
            placeholder="Saisissez votre prénom et nom complet"
            maxLength={50}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '9px 12px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              fontSize: '13px',
              color: '#0f172a',
              outline: 'none'
            }}
          />
        </div>
      )}

      <div
        ref={containerRef}
        style={{
          position: 'relative',
          height: `${CANVAS_HEIGHT}px`,
          borderRadius: '12px',
          backgroundColor: '#f8fafc',
          backgroundImage: 'radial-gradient(#e2e8f0 1px, transparent 1px)',
          backgroundSize: '16px 16px',
          border: '1px solid #cbd5e1',
          overflow: 'hidden',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none'
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '24px',
            right: '24px',
            bottom: '30px',
            borderBottom: '1.5px solid #cbd5e1',
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            paddingBottom: '4px'
          }}
        >
          <span style={{ fontSize: '15px', fontWeight: '700', color: '#94a3b8', lineHeight: 1 }}>×</span>
          <span style={{ fontSize: '10px', fontWeight: '600', color: '#94a3b8', letterSpacing: '0.03em' }}>
            {nomAgent} • {new Date().toLocaleDateString('fr-FR')}
          </span>
        </div>

        {mode === 'draw' && strokeCount === 0 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              paddingBottom: '18px'
            }}
          >
            <span style={{ fontSize: '12.5px', fontWeight: '600', color: '#94a3b8' }}>
              Signez librement dans cet espace (souris, trackpad ou doigt)
            </span>
          </div>
        )}

        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          style={{
            width: '100%',
            height: `${CANVAS_HEIGHT}px`,
            display: 'block',
            cursor: mode === 'draw' ? 'crosshair' : 'default',
            touchAction: 'none'
          }}
        />
      </div>

      {mode === 'draw' && strokeCount > 0 && !hasValidDraw && (
        <div style={{ marginTop: '6px', fontSize: '11.5px', color: '#d97706', fontWeight: '600' }}>
          Tracé trop court : poursuivez votre signature pour la valider.
        </div>
      )}
    </div>
  );
});

// ============================================================================
// MODAL PRINCIPALE DE SIGNATURE
// ============================================================================
export default function ModalSignatureContrat({
  isOpen,
  onClose,
  profilData = {},
  contratData = null,
  onSignerContrat,
  onTelechargerPdf,
  isSigning = false,
  isMobile = false
}) {
  const [consentementLu, setConsentementLu] = useState(false);
  const [isSignatureReady, setIsSignatureReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const getSignaturePngRef = useRef(null);
  const readerRef = useRef(null);

  const isContratDejaSigne = Boolean(
    profilData.contrat_signe && profilData.statut_contrat === 'VALIDE'
  );

  const handleSignatureChange = useCallback((ready, getter) => {
    setIsSignatureReady(ready);
    getSignaturePngRef.current = getter;
    if (ready) setErrorMsg('');
  }, []);

  useEffect(() => {
    if (isOpen) {
      setConsentementLu(false);
      setIsSignatureReady(false);
      setErrorMsg('');
      getSignaturePngRef.current = null;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (ev) => {
      if (ev.key === 'Escape' && !isSigning) onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, isSigning, onClose]);

  if (!isOpen) return null;

  const mandant = {
    ...DEFAULT_MANDANT,
    ...(contratData?.mandant || {})
  };
  const estMandantEI = /entrepreneur\s+individuel|\bEI\b/i.test(String(mandant.forme_juridique || ''));

  const mandataireSource = contratData?.mandataire || profilData;
  const nomAgent =
    `${mandataireSource.prenom || ''} ${mandataireSource.nom || ''}`.trim() || 'Agent commercial';
  const codeAgent = mandataireSource.code_partenaire || profilData.code_partenaire || 'En attribution';
  const preambule =
    contratData?.version === CONTRAT_VERSION && contratData?.preambule
      ? contratData.preambule
      : DEFAULT_PREAMBULE;
  const articles =
    contratData?.version === CONTRAT_VERSION && Array.isArray(contratData?.articles)
      ? contratData.articles
      : ARTICLES_MANDAT_V2;

  const validerEtSoumettre = async () => {
    if (isContratDejaSigne) {
      onClose();
      return;
    }
    if (!consentementLu) {
      setErrorMsg("Veuillez cocher la case d'acceptation intégrale du mandat.");
      return;
    }
    if (!isSignatureReady || typeof getSignaturePngRef.current !== 'function') {
      setErrorMsg('Veuillez apposer une signature valide dans le cadre prévu.');
      return;
    }

    setErrorMsg('');
    try {
      const signatureBase64 = getSignaturePngRef.current();
      await onSignerContrat({
        signature_base64: signatureBase64,
        consentement_lu: true,
        contrat_version: CONTRAT_VERSION
      });
    } catch (err) {
      setErrorMsg(err?.message || 'Erreur lors de la signature. Veuillez réessayer.');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-contrat-titre"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        // Pas de backdropFilter blur ici : cause majeure de lag GPU sur macOS/Chrome
        backgroundColor: 'rgba(15, 23, 42, 0.72)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: isMobile ? '10px' : '24px'
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '840px',
          maxHeight: '92vh',
          backgroundColor: '#ffffff',
          borderRadius: isMobile ? '18px' : '22px',
          boxShadow: '0 24px 48px -12px rgba(15, 23, 42, 0.4)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          border: '1px solid #e2e8f0'
        }}
      >
        {/* EN-TETE */}
        <div
          style={{
            padding: isMobile ? '16px 18px' : '20px 28px',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#f8fafc',
            flexShrink: 0
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img
              src="/icon-client-512.png"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/favicon-client.svg';
              }}
              alt="STACK"
              style={{ width: '40px', height: '40px', borderRadius: '10px', objectFit: 'contain', flexShrink: 0 }}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '3px' }}>
                <span
                  style={{
                    fontSize: '10.5px',
                    fontWeight: '800',
                    color: '#1d4ed8',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    backgroundColor: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    padding: '2px 8px',
                    borderRadius: '999px'
                  }}
                >
                  Code de commerce L.134-1+ • v{CONTRAT_VERSION}
                </span>
                {isContratDejaSigne && (
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: '800',
                      color: '#047857',
                      backgroundColor: '#ecfdf5',
                      border: '1px solid #a7f3d0',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Icon.Check /> Signé et archivé
                  </span>
                )}
              </div>
              <h2
                id="modal-contrat-titre"
                style={{ margin: 0, fontSize: isMobile ? '16px' : '19px', fontWeight: '800', color: '#0f172a' }}
              >
                Contrat de Mandat d'Agent Commercial Indépendant
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSigning}
            aria-label="Fermer la fenêtre"
            style={{
              background: '#e2e8f0',
              border: 'none',
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: isSigning ? 'not-allowed' : 'pointer',
              color: '#475569',
              flexShrink: 0
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* CORPS SCROLLABLE */}
        <div
          ref={readerRef}
          style={{
            padding: isMobile ? '16px' : '24px 28px',
            overflowY: 'auto',
            flex: 1,
            backgroundColor: '#ffffff',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {/* CARTOUCHES PARTIES */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
              gap: '12px',
              marginBottom: '18px'
            }}
          >
            <div style={{ backgroundColor: '#f8fafc', padding: '14px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '10.5px', fontWeight: '800', color: '#1d4ed8', textTransform: 'uppercase' }}>
                Le Mandant
              </span>
              <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0f172a', marginTop: '4px' }}>
                {mandant.raison_sociale}
              </div>
              <div style={{ fontSize: '11.5px', color: '#475569', lineHeight: 1.55, marginTop: '4px' }}>
                {mandant.forme_juridique}<br />
                {mandant.rcs} — SIRET : {mandant.siret}<br />
                {mandant.siege_social}<br />
                {estMandantEI ? 'Exploitant' : 'Représentée par'} : {mandant.representant} ({mandant.qualite})<br />
                {mandant.tva} • {mandant.contact_email}
              </div>
            </div>

            <div style={{ backgroundColor: '#f8fafc', padding: '14px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '10.5px', fontWeight: '800', color: '#1d4ed8', textTransform: 'uppercase' }}>
                Le Mandataire (Agent Commercial)
              </span>
              <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#0f172a', marginTop: '4px' }}>
                {nomAgent}
              </div>
              <div style={{ fontSize: '11.5px', color: '#475569', lineHeight: 1.55, marginTop: '4px' }}>
                Code Partenaire : {codeAgent}<br />
                RSAC : {mandataireSource.numero_rsac || 'À fournir sous 30 jours (art. 3)'}<br />
                SIRET : {mandataireSource.siret_agent || 'À fournir avant toute facturation'}<br />
                Email : {mandataireSource.email || 'Adresse du compte'}
              </div>
            </div>
          </div>

          {/* PREAMBULE */}
          <div
            style={{
              backgroundColor: '#f8fafc',
              padding: '12px 14px',
              borderRadius: '12px',
              marginBottom: '20px',
              border: '1px solid #e2e8f0',
              borderLeft: '4px solid #2563eb'
            }}
          >
            <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#0f172a', marginBottom: '4px' }}>
              PRÉAMBULE & CADRE LÉGAL
            </div>
            <p style={{ margin: 0, fontSize: '12px', color: '#334155', lineHeight: 1.55 }}>
              {preambule}
            </p>
          </div>

          {/* ARTICLES */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
            {articles.map((art) => (
              <div key={art.num} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#0f172a', marginBottom: '5px' }}>
                  ARTICLE {art.num} — {art.titre}
                </div>
                <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.65, whiteSpace: 'pre-line' }}>
                  {art.texte}
                </div>
              </div>
            ))}
          </div>

          {/* SIGNATURE OU RECAPITULATIF */}
          {isContratDejaSigne ? (
            <div style={{ backgroundColor: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: '16px', padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#047857', fontWeight: '800', fontSize: '14px', marginBottom: '10px' }}>
                <Icon.Check /> Contrat signé électroniquement et archivé
              </div>
              <div style={{ fontSize: '12px', color: '#166534', lineHeight: 1.65 }}>
                <div><strong>Référence :</strong> {profilData.certificat_contrat_ref || 'STACK-MANDAT-VALIDE'}</div>
                <div>
                  <strong>Horodatage serveur :</strong>{' '}
                  {profilData.date_signature_contrat
                    ? new Date(profilData.date_signature_contrat).toLocaleString('fr-FR')
                    : 'Date enregistrée'}
                </div>
                <div style={{ wordBreak: 'break-all' }}>
                  <strong>Empreinte SHA-256 :</strong>{' '}
                  <code style={{ fontSize: '11px' }}>{profilData.hash_contrat || 'Empreinte archivée'}</code>
                </div>
              </div>
              {profilData.signature_contrat_base64 && (
                <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #bbf7d0' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: '#166534', marginBottom: '6px' }}>
                    Signature apposée :
                  </div>
                  <img
                    src={profilData.signature_contrat_base64}
                    alt="Signature du mandataire"
                    style={{
                      maxHeight: '64px',
                      border: '1px solid #bbf7d0',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      padding: '6px 10px'
                    }}
                  />
                </div>
              )}
            </div>
          ) : (
            <div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  padding: '14px',
                  backgroundColor: consentementLu ? '#eff6ff' : '#f8fafc',
                  borderRadius: '14px',
                  border: `1.5px solid ${consentementLu ? '#2563eb' : '#cbd5e1'}`,
                  cursor: 'pointer',
                  marginBottom: '16px',
                  transition: 'all 0.15s ease'
                }}
              >
                <input
                  type="checkbox"
                  checked={consentementLu}
                  onChange={(e) => {
                    setConsentementLu(e.target.checked);
                    if (e.target.checked) setErrorMsg('');
                  }}
                  style={{ width: '18px', height: '18px', marginTop: '2px', accentColor: '#2563eb', cursor: 'pointer', flexShrink: 0 }}
                />
                <span style={{ fontSize: '12px', color: '#1e293b', lineHeight: 1.55, fontWeight: '600' }}>
                  Je déclare avoir lu et accepté sans réserve l'intégralité du présent contrat de mandat d'agent commercial indépendant (Articles 1 à {articles.length}, notamment les forfaits terrain exigibles dès le 1er salon et la prime récurrente de développement de portefeuille de 20 % HT acquise au palier de 3 établissements actifs), agir en professionnel indépendant soumis aux articles L.134-1 et suivants du Code de commerce, et accepter la convention de preuve électronique (art. 1366 à 1368 du Code civil).
                </span>
              </label>

              <SignaturePadPro
                nomAgent={nomAgent}
                onSignatureChange={handleSignatureChange}
                disabled={isSigning}
              />

              {errorMsg && (
                <div
                  style={{
                    backgroundColor: '#fef2f2',
                    border: '1px solid #fecaca',
                    color: '#b91c1c',
                    fontSize: '12px',
                    fontWeight: '600',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    marginBottom: '10px'
                  }}
                >
                  {errorMsg}
                </div>
              )}

              <div style={{ fontSize: '11px', color: '#64748b', lineHeight: 1.5, padding: '0 4px' }}>
                En validant, un dossier de preuve électronique (signature électronique simple au sens des articles 1366 à 1368 du Code civil et du règlement eIDAS) est archivé avec l'horodatage serveur UTC, votre adresse IP publique de connexion, votre navigateur, l'empreinte SHA-256 du document complet et votre signature.
              </div>
            </div>
          )}
        </div>

        {/* PIED DE MODAL */}
        <div
          style={{
            padding: isMobile ? '14px 16px' : '16px 28px',
            borderTop: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            flexShrink: 0
          }}
        >
          <button
            type="button"
            onClick={onClose}
            disabled={isSigning}
            style={{
              padding: '10px 18px',
              borderRadius: '999px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              fontSize: '12.5px',
              fontWeight: '700',
              color: '#475569',
              cursor: isSigning ? 'not-allowed' : 'pointer'
            }}
          >
            Fermer
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {isContratDejaSigne ? (
              <button
                type="button"
                onClick={onTelechargerPdf}
                style={{
                  padding: '11px 22px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: '800',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer'
                }}
              >
                <Icon.FileDownload /> Télécharger mon contrat signé (PDF)
              </button>
            ) : (
              <button
                type="button"
                onClick={validerEtSoumettre}
                disabled={isSigning || !consentementLu || !isSignatureReady}
                style={{
                  padding: '12px 24px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: !consentementLu || !isSignatureReady ? '#94a3b8' : '#059669',
                  color: '#ffffff',
                  fontSize: '13.5px',
                  fontWeight: '800',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: !consentementLu || !isSignatureReady || isSigning ? 'not-allowed' : 'pointer',
                  boxShadow: !consentementLu || !isSignatureReady ? 'none' : '0 8px 20px -4px rgba(5, 150, 105, 0.35)'
                }}
              >
                <Icon.Check /> {isSigning ? 'Archivage en cours...' : 'Signer et valider le contrat'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
