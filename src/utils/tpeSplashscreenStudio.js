import QRCode from 'qrcode';

// ==========================================================================
// STUDIO FOND D'ÉCRAN TPE (STRIPE T600 1280×800 & S700 1080×1920)
// Moteur Canvas 2D haute précision : 5 thèmes marque blanche, QR Code
// vectoriel scannable à 1 mètre, offre du moment et icônes de paiement.
// ==========================================================================

export const TPE_SPLASHSCREEN_THEMES = [
  {
    id: 'NOIR_ATELIER',
    nom: 'Noir Atelier',
    badge: 'Recommandé',
    sousTitre: 'Dark Luxe • Se fond dans le boîtier noir',
    cible: 'Barbershops, salons haut de gamme, déco sombre',
    swatch: 'linear-gradient(135deg, #1b1e25 0%, #0e1014 68%, #c8a25a 100%)',
    mode: 'dark',
    usesPhoto: true
  },
  {
    id: 'SPLIT_EDITORIAL',
    nom: 'Split Éditorial',
    badge: null,
    sousTitre: '50 % photo bord à bord • 50 % lin & serif',
    cible: 'Salons modernes, coloristes, visagistes',
    swatch: 'linear-gradient(90deg, #2b2926 0%, #2b2926 48%, #f7f5f0 48%, #f7f5f0 100%)',
    mode: 'light',
    usesPhoto: true
  },
  {
    id: 'ORGANIQUE_SPA',
    nom: 'Organique & Spa',
    badge: null,
    sousTitre: 'Photo en arche miroir • Sable & sauge',
    cible: 'Head spa, instituts, salons végétaux / bio',
    swatch: 'linear-gradient(135deg, #efe9df 0%, #e5dac9 55%, #4f6f5b 100%)',
    mode: 'light',
    usesPhoto: true
  },
  {
    id: 'BOOST_CONVERSION',
    nom: 'Boost Conversion',
    badge: 'Max QR',
    sousTitre: 'Carte QR grand format scannable à 1 m',
    cible: 'Salons à fort passage, focus avis & RDV',
    swatch: 'linear-gradient(135deg, #0b231d 0%, #10b981 52%, #ffffff 52%, #f8fafc 100%)',
    mode: 'dark',
    usesPhoto: true
  },
  {
    id: 'SIGNATURE_MINIMALISTE',
    nom: 'Signature Minimaliste',
    badge: null,
    sousTitre: 'Monochrome pur • Logo, slogan & icônes',
    cible: 'Studios architecte, haute coiffure minimaliste',
    swatch: 'linear-gradient(135deg, #0b0c0e 0%, #181a1f 80%, #e2e8f0 100%)',
    mode: 'dark',
    usesPhoto: false
  }
];

export const TPE_QR_OBJECTIVES = [
  {
    id: 'AVIS_GOOGLE',
    nom: 'Avis Google',
    tag: '5 étoiles',
    titreDefaut: 'Votre coiffure vous plaît ?',
    sousTitreDefaut: 'Notez-nous en 10 secondes',
    badgeCard: 'AVIS GOOGLE'
  },
  {
    id: 'RESERVATION',
    nom: 'Réservation',
    tag: 'Agenda 24h/24',
    titreDefaut: 'Prenez rendez-vous',
    sousTitreDefaut: 'Scannez pour réserver en ligne',
    badgeCard: 'RÉSERVATION EN LIGNE'
  },
  {
    id: 'CARTE_CADEAU',
    nom: 'Cartes cadeaux',
    tag: 'Vente comptoir',
    titreDefaut: 'Faites plaisir',
    sousTitreDefaut: 'Offrez un moment au salon',
    badgeCard: 'CARTE CADEAU'
  },
  {
    id: 'WIFI',
    nom: 'Wi-Fi invité',
    tag: 'Connexion 1 scan',
    titreDefaut: 'Wi-Fi invité offert',
    sousTitreDefaut: 'Scannez pour vous connecter',
    badgeCard: 'WI-FI SALON'
  },
  {
    id: 'LIEN_LIBRE',
    nom: 'Instagram / Lien',
    tag: 'URL libre',
    titreDefaut: 'Suivez notre univers',
    sousTitreDefaut: 'Scannez pour découvrir notre page',
    badgeCard: 'DÉCOUVRIR'
  },
  {
    id: 'AUCUN',
    nom: 'Aucun (Épuré)',
    tag: 'Sans QR',
    titreDefaut: '',
    sousTitreDefaut: '',
    badgeCard: ''
  }
];

export const TPE_BRAND_PALETTES = {
  SAUGE: { primary: '#10b981', deep: '#0b231c', deepEnd: '#071511', soft: '#d1fae5', ink: '#064e3b' },
  LIN: { primary: '#c5a572', deep: '#1e1a15', deepEnd: '#100e0b', soft: '#f3ead8', ink: '#443622' },
  ARDOISE: { primary: '#38bdf8', deep: '#0f1c2e', deepEnd: '#09111c', soft: '#e0f2fe', ink: '#0c4a6e' },
  CACHEMIRE: { primary: '#d4957a', deep: '#241815', deepEnd: '#130c0a', soft: '#f6e4dc', ink: '#5a3122' },
  AURORA: { primary: '#6366f1', deep: '#17153b', deepEnd: '#0d0c22', soft: '#e0e7ff', ink: '#312e81' }
};

function escapeWifiField(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/:/g, '\\:')
    .replace(/"/g, '\\"');
}

function normalizeUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(trimmed)) return `https://${trimmed}`;
  return trimmed;
}

/**
 * Construit le contenu encodé dans le QR Code + les textes CTA associés.
 * Retourne { active, payload, badge, title, subtitle, showStars }
 */
export function buildQrPayload({
  objective,
  mode,
  customUrl = '',
  googleReviewUrl = '',
  reviewUrl = '',
  bookingUrl = '',
  giftCardUrl = '',
  wifiSsid = '',
  wifiPassword = '',
  salonName = 'Votre Salon',
  customTitle = '',
  customSubtitle = ''
} = {}) {
  const effectiveObjective = objective || mode || 'AVIS_GOOGLE';
  const effectiveReviewUrl = googleReviewUrl || reviewUrl || '';
  const safeSalon = String(salonName || 'Votre Salon').trim() || 'Votre Salon';
  const objMeta = TPE_QR_OBJECTIVES.find((o) => o.id === effectiveObjective) || TPE_QR_OBJECTIVES[0];

  if (effectiveObjective === 'AUCUN') {
    return { active: false, payload: '', badge: '', title: '', subtitle: '', showStars: false };
  }

  let payload = '';
  let defaultSubtitle = objMeta.sousTitreDefaut;

  if (effectiveObjective === 'AVIS_GOOGLE') {
    payload = normalizeUrl(customUrl || effectiveReviewUrl || bookingUrl);
  } else if (effectiveObjective === 'RESERVATION') {
    payload = normalizeUrl(customUrl || bookingUrl);
  } else if (effectiveObjective === 'CARTE_CADEAU') {
    payload = normalizeUrl(customUrl || giftCardUrl || bookingUrl);
    defaultSubtitle = `Offrez un moment chez ${safeSalon}`;
  } else if (effectiveObjective === 'WIFI') {
    const ssid = String(wifiSsid || '').trim();
    const pass = String(wifiPassword || '');
    if (ssid) {
      const authType = pass ? 'WPA' : 'nopass';
      payload = `WIFI:T:${authType};S:${escapeWifiField(ssid)};P:${escapeWifiField(pass)};;`;
      defaultSubtitle = `Réseau : ${ssid}`;
    }
  } else if (effectiveObjective === 'LIEN_LIBRE') {
    payload = normalizeUrl(customUrl);
  }

  return {
    active: Boolean(payload),
    payload,
    badge: objMeta.badgeCard,
    title: String(customTitle || '').trim() || objMeta.titreDefaut,
    subtitle: String(customSubtitle || '').trim() || defaultSubtitle,
    showStars: effectiveObjective === 'AVIS_GOOGLE' && Boolean(effectiveReviewUrl || customUrl)
  };
}

// --------------------------------------------------------------------------
// Primitives Canvas 2D (formes, typographie, cover-crop, QR, icônes vectorielles)
// --------------------------------------------------------------------------

const FONT_SANS = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "Segoe UI", sans-serif';
const FONT_SERIF = 'Georgia, "Iowan Old Style", "Playfair Display", "Times New Roman", serif';

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawArchPath(ctx, x, y, w, h, bottomRadius = 18) {
  const archR = w / 2;
  const br = Math.min(bottomRadius, w / 4, Math.max(0, h - archR));
  ctx.beginPath();
  ctx.arc(x + archR, y + archR, archR, Math.PI, 0, false);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + br, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - br);
  ctx.closePath();
}

function drawImageCover(ctx, img, x, y, w, h, focalY = 0.45) {
  if (!img || !img.width || !img.height) return;
  const ratio = Math.max(w / img.width, h / img.height);
  const drawW = img.width * ratio;
  const drawH = img.height * ratio;
  const offsetX = x + (w - drawW) / 2;
  const offsetY = y + (h - drawH) * focalY;
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function drawTrackedText(ctx, text, x, y, tracking = 0, align = 'left') {
  const str = String(text || '');
  if (!tracking) {
    ctx.textAlign = align;
    ctx.fillText(str, x, y);
    return;
  }
  const chars = Array.from(str);
  const totalW = chars.reduce((acc, ch, i) => acc + ctx.measureText(ch).width + (i < chars.length - 1 ? tracking : 0), 0);
  let cursorX = x;
  if (align === 'center') cursorX = x - totalW / 2;
  else if (align === 'right') cursorX = x - totalW;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += ctx.measureText(chars[i]).width + tracking;
  }
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 2) {
  const raw = String(text || '').trim();
  if (!raw) return [];
  const words = raw.split(/\s+/);
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(' ');
        let clipped = rest;
        while (clipped.length > 3 && ctx.measureText(`${clipped}…`).width > maxWidth) {
          clipped = clipped.slice(0, -1).trimEnd();
        }
        lines.push(clipped === rest ? clipped : `${clipped}…`);
        return lines;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function fitFontSize(ctx, text, maxWidth, { maxSize, minSize, weight = '700', family = FONT_SANS }) {
  let size = maxSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

function getInitials(name) {
  const words = String(name || 'S').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  return String(name || 'S').trim().slice(0, 2).toUpperCase() || 'S';
}

function drawSalonAvatarBadge(ctx, { x, y, size, logoImg, salonName, bg, border, textColor, isCircle = true }) {
  ctx.save();
  const radius = isCircle ? size / 2 : Math.round(size * 0.24);
  drawRoundedRectPath(ctx, x, y, size, size, radius);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.clip();

  if (logoImg && logoImg.width && logoImg.height) {
    drawImageCover(ctx, logoImg, x, y, size, size, 0.5);
  } else {
    ctx.fillStyle = textColor;
    ctx.font = `600 ${Math.round(size * 0.38)}px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(salonName), x + size / 2, y + size / 2 + 1);
  }
  ctx.restore();

  if (border) {
    ctx.save();
    drawRoundedRectPath(ctx, x, y, size, size, radius);
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }
}

function drawPromoPill(ctx, { text, x, y, maxWidth, align = 'left', bg, border, textColor, dotColor, fontSize = 19 }) {
  const clean = String(text || '').trim();
  if (!clean) return 0;

  ctx.save();
  ctx.font = `600 ${fontSize}px ${FONT_SANS}`;
  const padX = 20;
  const dotSpace = dotColor ? 18 : 0;
  let displayText = clean;
  const maxTextW = Math.max(80, maxWidth - padX * 2 - dotSpace);
  while (displayText.length > 4 && ctx.measureText(displayText).width > maxTextW) {
    displayText = displayText.slice(0, -1).trimEnd();
  }
  if (displayText !== clean) displayText = `${displayText}…`;

  const textW = ctx.measureText(displayText).width;
  const pillW = Math.min(maxWidth, textW + padX * 2 + dotSpace);
  const pillH = Math.round(fontSize * 2.15);
  let pillX = x;
  if (align === 'center') pillX = x - pillW / 2;
  else if (align === 'right') pillX = x - pillW;

  drawRoundedRectPath(ctx, pillX, y, pillW, pillH, pillH / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  let textStartX = pillX + padX;
  if (dotColor) {
    ctx.beginPath();
    ctx.arc(pillX + padX + 4, y + pillH / 2, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = dotColor;
    ctx.fill();
    textStartX += dotSpace;
  }

  ctx.fillStyle = textColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(displayText, textStartX, y + pillH / 2 + 0.5);
  ctx.restore();
  return pillH;
}

/**
 * Dessine 5 étoiles vectorielles (sans emoji) — parfait pour Avis Google
 */
function drawFiveStars(ctx, cx, cy, starRadius = 11, gap = 8, color = '#EAB308') {
  ctx.save();
  const step = starRadius * 2 + gap;
  const startX = cx - step * 2;
  ctx.fillStyle = color;

  for (let s = 0; s < 5; s += 1) {
    const sx = startX + s * step;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const r = i % 2 === 0 ? starRadius : starRadius * 0.44;
      const px = sx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Dessine un QR Code haute précision scannable à 1m+ directement sur Canvas 2D
 */
function drawQrMatrix(ctx, payload, x, y, size, { darkColor = '#0F172A', lightColor = '#FFFFFF' } = {}) {
  if (!payload) return false;
  let qr;
  try {
    qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
  } catch (_) {
    return false;
  }

  const count = qr.modules.size;
  const quiet = 2; // marge blanche de sécurité autour des modules
  const cell = size / (count + quiet * 2);

  ctx.save();
  ctx.fillStyle = lightColor;
  ctx.fillRect(x, y, size, size);

  ctx.fillStyle = darkColor;
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (qr.modules.get(row, col)) {
        const px = Math.floor(x + (col + quiet) * cell);
        const py = Math.floor(y + (row + quiet) * cell);
        const pw = Math.ceil(x + (col + quiet + 1) * cell) - px;
        const ph = Math.ceil(y + (row + quiet + 1) * cell) - py;
        ctx.fillRect(px, py, pw, ph);
      }
    }
  }
  ctx.restore();
  return true;
}

/**
 * Dessine la carte QR complète (badge, QR haute netteté, étoiles si Google, CTA)
 */
function drawQrCard(ctx, {
  x, y, w, h,
  qrInfo,
  cardBg = '#FFFFFF',
  cardBorder = 'rgba(15, 23, 42, 0.08)',
  shadowColor = 'rgba(0, 0, 0, 0.28)',
  badgeBg = 'rgba(15, 23, 42, 0.06)',
  badgeColor = '#0F172A',
  titleColor = '#0F172A',
  subColor = '#475569',
  qrDarkColor = '#0F172A',
  starColor = '#D99B26',
  radius = 28
}) {
  if (!qrInfo || !qrInfo.active) return;

  ctx.save();
  if (shadowColor) {
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = 36;
    ctx.shadowOffsetY = 14;
  }
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.restore();

  if (cardBorder) {
    ctx.save();
    drawRoundedRectPath(ctx, x, y, w, h, radius);
    ctx.strokeStyle = cardBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  const cx = x + w / 2;
  const padY = Math.round(h * 0.065);
  let cursorY = y + padY;

  // Badge supérieur
  if (qrInfo.badge) {
    ctx.save();
    ctx.font = `700 13px ${FONT_SANS}`;
    const bText = qrInfo.badge.toUpperCase();
    const bW = ctx.measureText(bText).width + 28;
    const bH = 28;
    drawRoundedRectPath(ctx, cx - bW / 2, cursorY, bW, bH, 14);
    ctx.fillStyle = badgeBg;
    ctx.fill();
    ctx.fillStyle = badgeColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawTrackedText(ctx, bText, cx, cursorY + bH / 2 + 0.5, 1.4, 'center');
    ctx.restore();
    cursorY += bH + 16;
  }

  // Espace réservé en bas pour étoiles + titre + sous-titre (marge de sécurité garantie)
  const bottomReserve = (qrInfo.showStars ? 30 : 0) + 92;
  const availableQrH = Math.max(120, y + h - padY - bottomReserve - cursorY);
  const availableQrW = w - 64;
  const qrSize = Math.floor(Math.min(availableQrH, availableQrW));
  const qrX = Math.round(cx - qrSize / 2);
  const qrY = Math.round(cursorY + (availableQrH - qrSize) / 2);

  // Encadrement blanc pur autour du QR pour contraste maximal
  ctx.save();
  drawRoundedRectPath(ctx, qrX - 8, qrY - 8, qrSize + 16, qrSize + 16, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  drawQrMatrix(ctx, qrInfo.payload, qrX, qrY, qrSize, { darkColor: qrDarkColor, lightColor: '#FFFFFF' });

  let textY = qrY + qrSize + 18;
  if (qrInfo.showStars) {
    drawFiveStars(ctx, cx, textY + 4, 9.5, 6.5, starColor);
    textY += 26;
  }

  // Titre CTA
  ctx.save();
  const titleFontSize = fitFontSize(ctx, qrInfo.title, w - 44, { maxSize: 22, minSize: 16, weight: '700', family: FONT_SANS });
  ctx.font = `700 ${titleFontSize}px ${FONT_SANS}`;
  ctx.fillStyle = titleColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText(qrInfo.title, cx, textY);
  textY += titleFontSize + 7;

  // Sous-titre CTA (1 à 2 lignes max)
  ctx.font = `500 15.5px ${FONT_SANS}`;
  ctx.fillStyle = subColor;
  const subLines = wrapTextLines(ctx, qrInfo.subtitle, w - 48, 2);
  subLines.forEach((line, idx) => {
    ctx.fillText(line, cx, textY + idx * 20);
  });
  ctx.restore();
}

/**
 * Barre d'icônes vectorielles minimalistes : Sans contact (NFC) + Apple Pay + G Pay + CB / Visa / Mastercard
 */
function drawPaymentIconsRow(ctx, { x, y, align = 'left', isDark = true, scale = 1 }) {
  ctx.save();
  const strokeMain = isDark ? 'rgba(248, 250, 252, 0.72)' : 'rgba(23, 25, 28, 0.68)';
  const pillBg = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(23, 25, 28, 0.045)';
  const pillBorder = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(23, 25, 28, 0.14)';
  const textMain = isDark ? 'rgba(248, 250, 252, 0.80)' : 'rgba(23, 25, 28, 0.76)';

  const h = 34 * scale;
  const gap = 10 * scale;
  const nfcW = 42 * scale;
  const appleW = 94 * scale;
  const gpayW = 76 * scale;
  const cbW = 106 * scale;
  const totalW = nfcW + appleW + gpayW + cbW + gap * 3;

  let curX = x;
  if (align === 'center') curX = x - totalW / 2;
  else if (align === 'right') curX = x - totalW;
  const topY = y - h / 2;

  const drawBadgeFrame = (bx, bw) => {
    drawRoundedRectPath(ctx, bx, topY, bw, h, 8 * scale);
    ctx.fillStyle = pillBg;
    ctx.fill();
    ctx.strokeStyle = pillBorder;
    ctx.lineWidth = 1.2 * scale;
    ctx.stroke();
  };

  // 1. Icône NFC (ondes sans contact)
  drawBadgeFrame(curX, nfcW);
  ctx.save();
  ctx.strokeStyle = strokeMain;
  ctx.lineWidth = 2.0 * scale;
  ctx.lineCap = 'round';
  const nfcOriginX = curX + 12 * scale;
  const nfcCenterY = y;
  [5, 10, 15].forEach((r) => {
    ctx.beginPath();
    ctx.arc(nfcOriginX, nfcCenterY, r * scale, -Math.PI * 0.36, Math.PI * 0.36);
    ctx.stroke();
  });
  ctx.restore();
  curX += nfcW + gap;

  // 2. Apple Pay (badge vectoriel épuré)
  drawBadgeFrame(curX, appleW);
  ctx.save();
  ctx.fillStyle = textMain;
  ctx.font = `600 ${Math.round(13.5 * scale)}px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Apple Pay', curX + appleW / 2, y + 0.5);
  ctx.restore();
  curX += appleW + gap;

  // 3. Google Pay
  drawBadgeFrame(curX, gpayW);
  ctx.save();
  ctx.fillStyle = textMain;
  ctx.font = `600 ${Math.round(13.5 * scale)}px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('G Pay', curX + gpayW / 2, y + 0.5);
  ctx.restore();
  curX += gpayW + gap;

  // 4. CB / Visa / Mastercard (icône carte + double cercle entrelacé)
  drawBadgeFrame(curX, cbW);
  ctx.save();
  // Double cercle minimaliste (style Mastercard)
  const mcY = y;
  const mcR = 6.2 * scale;
  ctx.strokeStyle = strokeMain;
  ctx.lineWidth = 1.5 * scale;
  ctx.beginPath();
  ctx.arc(curX + 18 * scale, mcY, mcR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(curX + 25.5 * scale, mcY, mcR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = textMain;
  ctx.font = `600 ${Math.round(13 * scale)}px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('CB • Visa', curX + 38 * scale, y + 0.5);
  ctx.restore();

  ctx.restore();
}

/**
 * Mention ultra-discrète "Propulsé par STACK" (optionnelle)
 */
function drawStackWatermark(ctx, { x, y, align = 'right', isDark = true }) {
  ctx.save();
  const color = isDark ? 'rgba(248, 250, 252, 0.36)' : 'rgba(23, 25, 28, 0.36)';
  ctx.font = `500 12.5px ${FONT_SANS}`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  drawTrackedText(ctx, 'Propulsé par STACK', x, y, 0.6, align);
  ctx.restore();
}

/**
 * Fond architectural de secours lorsqu'aucune photo de salon n'est disponible
 */
function drawArchitecturalFallbackBackdrop(ctx, x, y, w, h, variant = 'dark') {
  ctx.save();
  if (variant === 'dark') {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, '#1a1d24');
    grad.addColorStop(0.55, '#111318');
    grad.addColorStop(1, '#0b0c10');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    const glow = ctx.createRadialGradient(x + w * 0.25, y + h * 0.2, 20, x + w * 0.25, y + h * 0.2, Math.max(w, h) * 0.85);
    glow.addColorStop(0, 'rgba(210, 174, 109, 0.14)');
    glow.addColorStop(1, 'rgba(210, 174, 109, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
  } else if (variant === 'spa') {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, '#ded3c3');
    grad.addColorStop(0.5, '#cdbfa9');
    grad.addColorStop(1, '#b8a991');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    const glow = ctx.createRadialGradient(x + w * 0.5, y + h * 0.35, 10, x + w * 0.5, y + h * 0.35, Math.max(w, h) * 0.7);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.38)');
    glow.addColorStop(1, 'rgba(79, 111, 91, 0.12)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
  } else {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, '#332f2b');
    grad.addColorStop(1, '#1d1b18');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

// --------------------------------------------------------------------------
// 5 RENDUS DE THÈMES (LANDSCAPE 1280×800 & PORTRAIT 1080×1920)
// --------------------------------------------------------------------------

function renderNoirAtelier(ctx, w, h, opts) {
  const { salonName, slogan, promoText, qrInfo, photoImg, logoImg, showStackBranding } = opts;
  const isPortrait = h > w;

  // Base noir profond assortie au cadre T600
  ctx.fillStyle = '#0E1014';
  ctx.fillRect(0, 0, w, h);

  // Photo plein écran ou fond architectural sombre
  if (photoImg) {
    drawImageCover(ctx, photoImg, 0, 0, w, h, 0.42);
    // Voile noir cinématographique 60% à 84% pour lisibilité irréprochable
    const veil = isPortrait
      ? ctx.createLinearGradient(0, 0, 0, h)
      : ctx.createLinearGradient(0, 0, w, 0);
    if (isPortrait) {
      veil.addColorStop(0, 'rgba(14, 16, 20, 0.36)');
      veil.addColorStop(0.45, 'rgba(14, 16, 20, 0.58)');
      veil.addColorStop(1, 'rgba(14, 16, 20, 0.84)');
    } else {
      veil.addColorStop(0, 'rgba(14, 16, 20, 0.72)');
      veil.addColorStop(0.55, 'rgba(14, 16, 20, 0.44)');
      veil.addColorStop(1, 'rgba(14, 16, 20, 0.56)');
    }
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, w, h);
  } else {
    drawArchitecturalFallbackBackdrop(ctx, 0, 0, w, h, 'dark');
  }

  // Vignette périphérique subtile qui fond l'écran dans les bordures noires
  const vignette = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.24, w * 0.5, h * 0.5, Math.max(w, h) * 0.82);
  vignette.addColorStop(0, 'rgba(14, 16, 20, 0)');
  vignette.addColorStop(1, 'rgba(8, 9, 12, 0.44)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  const gold = '#D2AE6D';
  const offWhite = '#F6F4EF';
  const muted = 'rgba(246, 244, 239, 0.68)';

  if (isPortrait) {
    const padX = 80;
    const cx = w / 2;
    let curY = 160;

    drawSalonAvatarBadge(ctx, {
      x: cx - 64,
      y: curY,
      size: 128,
      logoImg,
      salonName,
      bg: 'rgba(210, 174, 109, 0.14)',
      border: 'rgba(210, 174, 109, 0.55)',
      textColor: gold
    });
    curY += 174;

    ctx.fillStyle = gold;
    ctx.font = `600 20px ${FONT_SANS}`;
    ctx.textBaseline = 'top';
    drawTrackedText(ctx, 'BIENVENUE', cx, curY, 6, 'center');
    curY += 46;

    const titleSize = fitFontSize(ctx, salonName, w - padX * 2, { maxSize: 78, minSize: 44, weight: '700', family: FONT_SANS });
    ctx.font = `700 ${titleSize}px ${FONT_SANS}`;
    ctx.fillStyle = offWhite;
    ctx.textAlign = 'center';
    ctx.fillText(salonName, cx, curY);
    curY += titleSize + 24;

    if (slogan) {
      ctx.font = `400 28px ${FONT_SANS}`;
      ctx.fillStyle = muted;
      const lines = wrapTextLines(ctx, slogan, w - padX * 2, 2);
      lines.forEach((line, idx) => ctx.fillText(line, cx, curY + idx * 38));
      curY += lines.length * 38 + 26;
    }

    // Filet doré
    ctx.fillStyle = gold;
    ctx.fillRect(cx - 46, curY, 92, 2.5);
    curY += 44;

    if (promoText) {
      const ph = drawPromoPill(ctx, {
        text: promoText,
        x: cx,
        y: curY,
        maxWidth: w - padX * 2,
        align: 'center',
        bg: 'rgba(210, 174, 109, 0.16)',
        border: 'rgba(210, 174, 109, 0.48)',
        textColor: '#F4DFB4',
        dotColor: gold,
        fontSize: 24
      });
      curY += ph + 54;
    }

    if (qrInfo.active) {
      const cardW = 640;
      const cardH = 660;
      drawQrCard(ctx, {
        x: cx - cardW / 2,
        y: Math.min(curY + 20, h - cardH - 220),
        w: cardW,
        h: cardH,
        qrInfo,
        cardBg: '#F9F7F3',
        cardBorder: 'rgba(210, 174, 109, 0.45)',
        badgeBg: 'rgba(210, 174, 109, 0.16)',
        badgeColor: '#8B682A',
        starColor: '#C9963B'
      });
    }

    drawPaymentIconsRow(ctx, { x: cx, y: h - 118, align: 'center', isDark: true, scale: 1.2 });
    if (showStackBranding) {
      drawStackWatermark(ctx, { x: cx, y: h - 54, align: 'center', isDark: true });
    }
    return;
  }

  // Landscape T600 (1280×800)
  const padX = 76;
  const padBottom = 54;

  if (qrInfo.active) {
    const leftW = 660;
    const cardW = 412;
    const cardH = 590;
    const cardX = w - padX - cardW;
    const cardY = Math.round((h - cardH) / 2) - 10;

    let curY = 108;
    // En-tête marque (logo circulaire discret + eyebrow doré)
    if (logoImg) {
      drawSalonAvatarBadge(ctx, {
        x: padX,
        y: curY,
        size: 74,
        logoImg,
        salonName,
        bg: 'rgba(255, 255, 255, 0.08)',
        border: 'rgba(210, 174, 109, 0.55)',
        textColor: gold
      });
      ctx.fillStyle = gold;
      ctx.font = `600 14px ${FONT_SANS}`;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, 'BIENVENUE CHEZ', padX + 94, curY + 37, 4.2, 'left');
      curY += 108;
    } else {
      ctx.fillStyle = gold;
      ctx.fillRect(padX, curY + 8, 38, 2);
      ctx.font = `600 14px ${FONT_SANS}`;
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, 'BIENVENUE CHEZ', padX + 54, curY + 9, 4.2, 'left');
      curY += 54;
    }

    // Nom du salon
    const titleSize = fitFontSize(ctx, salonName, leftW, { maxSize: 66, minSize: 38, weight: '700', family: FONT_SANS });
    ctx.font = `700 ${titleSize}px ${FONT_SANS}`;
    ctx.fillStyle = offWhite;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(salonName, padX, curY);
    curY += titleSize + 20;

    // Filet cuivre/doré
    ctx.fillStyle = gold;
    ctx.fillRect(padX, curY, 64, 2.5);
    curY += 28;

    // Slogan
    if (slogan) {
      ctx.font = `400 22px ${FONT_SANS}`;
      ctx.fillStyle = muted;
      const lines = wrapTextLines(ctx, slogan, leftW - 20, 2);
      lines.forEach((line, idx) => ctx.fillText(line, padX, curY + idx * 32));
      curY += lines.length * 32 + 26;
    }

    // Bandeau Offre du moment
    if (promoText) {
      drawPromoPill(ctx, {
        text: promoText,
        x: padX,
        y: Math.min(curY + 8, h - 175),
        maxWidth: leftW - 10,
        align: 'left',
        bg: 'rgba(210, 174, 109, 0.16)',
        border: 'rgba(210, 174, 109, 0.50)',
        textColor: '#F5E1B8',
        dotColor: gold,
        fontSize: 18
      });
    }

    // Carte QR Code droite
    drawQrCard(ctx, {
      x: cardX,
      y: cardY,
      w: cardW,
      h: cardH,
      qrInfo,
      cardBg: '#FAF8F4',
      cardBorder: 'rgba(210, 174, 109, 0.45)',
      shadowColor: 'rgba(0, 0, 0, 0.45)',
      badgeBg: 'rgba(210, 174, 109, 0.18)',
      badgeColor: '#8B682A',
      starColor: '#C9963B'
    });

    // Bas de page : icônes de paiement lisibles + mention discrète
    drawPaymentIconsRow(ctx, { x: padX, y: h - padBottom - 6, align: 'left', isDark: true, scale: 1.28 });
    if (showStackBranding) {
      drawStackWatermark(ctx, { x: w - padX, y: h - 28, align: 'right', isDark: true });
    }
  } else {
    // Mode épuré sans QR : composition luxe centrée
    const cx = w / 2;
    let curY = logoImg ? 154 : 210;

    if (logoImg) {
      drawSalonAvatarBadge(ctx, {
        x: cx - 58,
        y: curY,
        size: 116,
        logoImg,
        salonName,
        bg: 'rgba(255, 255, 255, 0.08)',
        border: 'rgba(210, 174, 109, 0.6)',
        textColor: gold
      });
      curY += 152;
    }

    ctx.fillStyle = gold;
    ctx.font = `600 15px ${FONT_SANS}`;
    ctx.textBaseline = 'top';
    drawTrackedText(ctx, 'BIENVENUE', cx, curY, 6, 'center');
    curY += 38;

    const titleSize = fitFontSize(ctx, salonName, w - 180, { maxSize: 78, minSize: 44, weight: '700', family: FONT_SANS });
    ctx.font = `700 ${titleSize}px ${FONT_SANS}`;
    ctx.fillStyle = offWhite;
    ctx.textAlign = 'center';
    ctx.fillText(salonName, cx, curY);
    curY += titleSize + 24;

    ctx.fillStyle = gold;
    ctx.fillRect(cx - 42, curY, 84, 2.5);
    curY += 30;

    if (slogan) {
      ctx.font = `400 23px ${FONT_SANS}`;
      ctx.fillStyle = muted;
      ctx.fillText(slogan, cx, curY);
      curY += 46;
    }

    if (promoText) {
      drawPromoPill(ctx, {
        text: promoText,
        x: cx,
        y: curY + 8,
        maxWidth: w - 240,
        align: 'center',
        bg: 'rgba(210, 174, 109, 0.16)',
        border: 'rgba(210, 174, 109, 0.50)',
        textColor: '#F5E1B8',
        dotColor: gold,
        fontSize: 19
      });
    }

    drawPaymentIconsRow(ctx, { x: cx, y: h - 82, align: 'center', isDark: true, scale: 1.28 });
    if (showStackBranding) {
      drawStackWatermark(ctx, { x: w - 44, y: h - 30, align: 'right', isDark: true });
    }
  }
}

function renderSplitEditorial(ctx, w, h, opts) {
  const { salonName, slogan, promoText, qrInfo, photoImg, logoImg, showStackBranding } = opts;
  const isPortrait = h > w;

  // Fond crème / lin éditorial
  ctx.fillStyle = '#F7F5F0';
  ctx.fillRect(0, 0, w, h);

  const ink = '#17191C';
  const muted = '#67625A';
  const rule = '#D6CFC2';

  if (isPortrait) {
    const photoH = Math.round(h * 0.42);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, photoH);
    ctx.clip();
    if (photoImg) {
      drawImageCover(ctx, photoImg, 0, 0, w, photoH, 0.45);
    } else {
      drawArchitecturalFallbackBackdrop(ctx, 0, 0, w, photoH, 'editorial');
    }
    ctx.restore();

    const cx = w / 2;
    let curY = photoH + 64;

    ctx.fillStyle = muted;
    ctx.font = `600 18px ${FONT_SANS}`;
    ctx.textBaseline = 'top';
    drawTrackedText(ctx, 'BIENVENUE AU SALON', cx, curY, 5, 'center');
    curY += 38;

    const titleSize = fitFontSize(ctx, salonName, w - 120, { maxSize: 70, minSize: 40, weight: '400', family: FONT_SERIF });
    ctx.font = `400 ${titleSize}px ${FONT_SERIF}`;
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.fillText(salonName, cx, curY);
    curY += titleSize + 18;

    if (slogan) {
      ctx.font = `400 24px ${FONT_SANS}`;
      ctx.fillStyle = muted;
      const sLines = wrapTextLines(ctx, slogan, w - 140, 2);
      sLines.forEach((line, idx) => ctx.fillText(line, cx, curY + idx * 32));
      curY += sLines.length * 32 + 18;
    } else {
      curY += 6;
    }

    if (promoText) {
      const ph = drawPromoPill(ctx, {
        text: promoText,
        x: cx,
        y: curY,
        maxWidth: w - 140,
        align: 'center',
        bg: '#ECE7DD',
        border: '#D6CFC2',
        textColor: ink,
        dotColor: '#17191C',
        fontSize: 21
      });
      curY += ph + 40;
    }

    if (qrInfo.active) {
      const cardW = 620;
      const cardH = 590;
      drawQrCard(ctx, {
        x: cx - cardW / 2,
        y: Math.min(curY + 12, h - cardH - 180),
        w: cardW,
        h: cardH,
        qrInfo,
        cardBg: '#FFFFFF',
        cardBorder: '#E5DFD3',
        shadowColor: 'rgba(23, 25, 28, 0.08)',
        badgeBg: '#F4F0E8',
        badgeColor: '#544E46',
        starColor: '#C9963B'
      });
    }

    drawPaymentIconsRow(ctx, { x: cx, y: h - 104, align: 'center', isDark: false, scale: 1.15 });
    if (showStackBranding) {
      drawStackWatermark(ctx, { x: cx, y: h - 46, align: 'center', isDark: false });
    }
    return;
  }

  // Landscape 1280×800 : 48 % gauche photo bord à bord, 52 % droite éditorial
  const splitX = Math.round(w * 0.47);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, splitX, h);
  ctx.clip();
  if (photoImg) {
    drawImageCover(ctx, photoImg, 0, 0, splitX, h, 0.45);
    // Léger dégradé bas pour ancrer la photo dans le boîtier noir
    const bottomGrad = ctx.createLinearGradient(0, h * 0.65, 0, h);
    bottomGrad.addColorStop(0, 'rgba(20, 18, 16, 0)');
    bottomGrad.addColorStop(1, 'rgba(20, 18, 16, 0.48)');
    ctx.fillStyle = bottomGrad;
    ctx.fillRect(0, h * 0.65, splitX, h * 0.35);
  } else {
    drawArchitecturalFallbackBackdrop(ctx, 0, 0, splitX, h, 'editorial');
    // Monogramme éditorial élégant si aucune photo
    ctx.fillStyle = 'rgba(247, 245, 240, 0.14)';
    ctx.font = `400 180px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(salonName), splitX / 2, h / 2);
  }
  // Petit badge logo discret en haut à gauche sur la photo
  if (logoImg) {
    drawSalonAvatarBadge(ctx, {
      x: 36,
      y: 36,
      size: 62,
      logoImg,
      salonName,
      bg: 'rgba(255, 255, 255, 0.92)',
      border: 'rgba(255, 255, 255, 0.7)',
      textColor: ink
    });
  }
  ctx.restore();

  // Séparateur ultra-fin
  ctx.fillStyle = rule;
  ctx.fillRect(splitX, 0, 1, h);

  // Panneau droit éditorial (marge haute généreuse pour ne jamais coller au bord supérieur du T600)
  const rx = splitX + 58;
  const rw = w - rx - 54;
  const rcx = rx + rw / 2;
  let curY = qrInfo.active ? (promoText ? 72 : 90) : 185;

  ctx.fillStyle = muted;
  ctx.font = `600 13px ${FONT_SANS}`;
  ctx.textBaseline = 'top';
  drawTrackedText(ctx, 'MAISON DE COIFFURE', rcx, curY, 4.4, 'center');
  curY += 28;

  const titleSize = fitFontSize(ctx, salonName, rw, { maxSize: qrInfo.active && slogan ? 46 : 52, minSize: 30, weight: '400', family: FONT_SERIF });
  ctx.font = `400 ${titleSize}px ${FONT_SERIF}`;
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.fillText(salonName, rcx, curY);
  curY += titleSize + 14;

  // Filet éditorial centré
  ctx.fillStyle = '#B8AD9E';
  ctx.fillRect(rcx - 32, curY, 64, 1.8);
  curY += 16;

  if (slogan) {
    const sloganSize = qrInfo.active ? 16.5 : 20;
    const sloganLH = qrInfo.active ? 22 : 30;
    ctx.font = `400 ${sloganSize}px ${FONT_SANS}`;
    ctx.fillStyle = muted;
    ctx.textAlign = 'center';
    const lines = wrapTextLines(ctx, slogan, rw - 16, qrInfo.active ? 2 : 2);
    lines.forEach((line, idx) => ctx.fillText(line, rcx, curY + idx * sloganLH));
    curY += lines.length * sloganLH + (qrInfo.active ? 14 : 24);
  }

  if (promoText) {
    const ph = drawPromoPill(ctx, {
      text: promoText,
      x: rcx,
      y: curY,
      maxWidth: rw,
      align: 'center',
      bg: '#ECE6DB',
      border: '#D5CCBE',
      textColor: ink,
      dotColor: '#8A6D43',
      fontSize: 15.5
    });
    curY += ph + 22;
  } else {
    curY += 12;
  }

  if (qrInfo.active) {
    const cardW = Math.min(rw, 430);
    const cardH = Math.min(406, Math.max(300, h - curY - 96));
    drawQrCard(ctx, {
      x: rcx - cardW / 2,
      y: curY,
      w: cardW,
      h: cardH,
      qrInfo,
      cardBg: '#FFFFFF',
      cardBorder: '#E5DFD4',
      shadowColor: 'rgba(23, 25, 28, 0.07)',
      badgeBg: '#F4F0E8',
      badgeColor: '#5C5449',
      titleColor: ink,
      subColor: muted,
      starColor: '#C89232',
      radius: 24
    });
  } else if (logoImg) {
    // En mode sans QR, afficher un petit cartouche de bienvenue calme
    ctx.font = `400 18px ${FONT_SANS}`;
    ctx.fillStyle = muted;
    ctx.textAlign = 'center';
    ctx.fillText('Paiement simple et sécurisé au comptoir', rcx, curY + 24);
  }

  drawPaymentIconsRow(ctx, { x: rcx, y: h - 56, align: 'center', isDark: false, scale: 0.92 });
  if (showStackBranding) {
    drawStackWatermark(ctx, { x: w - 34, y: h - 22, align: 'right', isDark: false });
  }
}

function renderOrganiqueSpa(ctx, w, h, opts) {
  const { salonName, slogan, promoText, qrInfo, photoImg, logoImg, showStackBranding } = opts;
  const isPortrait = h > w;

  // Dégradé beige sable chaud & organique
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#F3ECE2');
  bgGrad.addColorStop(0.55, '#ECE3D5');
  bgGrad.addColorStop(1, '#E5DAC8');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Halo sauge discret en arrière-plan
  const sageHalo = ctx.createRadialGradient(w * 0.85, h * 0.15, 20, w * 0.85, h * 0.15, Math.max(w, h) * 0.65);
  sageHalo.addColorStop(0, 'rgba(79, 111, 91, 0.10)');
  sageHalo.addColorStop(1, 'rgba(79, 111, 91, 0)');
  ctx.fillStyle = sageHalo;
  ctx.fillRect(0, 0, w, h);

  const deepBotanical = '#223029';
  const sage = '#4F6F5B';
  const terracotta = '#BC7452';
  const muted = '#5C655F';

  if (isPortrait) {
    const cx = w / 2;
    const archW = 540;
    const archH = 660;
    const archX = cx - archW / 2;
    const archY = 92;

    // Arche extérieure décorative
    ctx.save();
    drawArchPath(ctx, archX - 14, archY - 14, archW + 28, archH + 28, 28);
    ctx.strokeStyle = 'rgba(79, 111, 91, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Photo découpée en arche miroir
    ctx.save();
    drawArchPath(ctx, archX, archY, archW, archH, 22);
    ctx.clip();
    if (photoImg) drawImageCover(ctx, photoImg, archX, archY, archW, archH, 0.45);
    else drawArchitecturalFallbackBackdrop(ctx, archX, archY, archW, archH, 'spa');
    ctx.restore();

    let curY = archY + archH + 58;
    ctx.fillStyle = terracotta;
    ctx.font = `600 18px ${FONT_SANS}`;
    ctx.textBaseline = 'top';
    drawTrackedText(ctx, 'INSTANT DE BIEN-ÊTRE', cx, curY, 4.8, 'center');
    curY += 38;

    const titleSize = fitFontSize(ctx, salonName, w - 120, { maxSize: 66, minSize: 38, weight: '400', family: FONT_SERIF });
    ctx.font = `400 ${titleSize}px ${FONT_SERIF}`;
    ctx.fillStyle = deepBotanical;
    ctx.textAlign = 'center';
    ctx.fillText(salonName, cx, curY);
    curY += titleSize + 18;

    if (slogan) {
      ctx.font = `400 24px ${FONT_SANS}`;
      ctx.fillStyle = muted;
      const sLines = wrapTextLines(ctx, slogan, w - 140, 2);
      sLines.forEach((line, idx) => ctx.fillText(line, cx, curY + idx * 32));
      curY += sLines.length * 32 + 16;
    } else {
      curY += 6;
    }

    if (promoText) {
      const ph = drawPromoPill(ctx, {
        text: promoText,
        x: cx,
        y: curY,
        maxWidth: w - 140,
        align: 'center',
        bg: 'rgba(188, 116, 82, 0.13)',
        border: 'rgba(188, 116, 82, 0.36)',
        textColor: '#7C452C',
        dotColor: terracotta,
        fontSize: 21
      });
      curY += ph + 34;
    }

    if (qrInfo.active) {
      const cardW = 600;
      const cardH = Math.min(540, h - curY - 175);
      drawQrCard(ctx, {
        x: cx - cardW / 2,
        y: curY + 8,
        w: cardW,
        h: cardH,
        qrInfo,
        cardBg: '#FBF8F3',
        cardBorder: 'rgba(79, 111, 91, 0.22)',
        shadowColor: 'rgba(34, 48, 41, 0.09)',
        badgeBg: 'rgba(79, 111, 91, 0.12)',
        badgeColor: sage,
        titleColor: deepBotanical,
        subColor: muted,
        qrDarkColor: deepBotanical,
        starColor: terracotta
      });
    }

    drawPaymentIconsRow(ctx, { x: cx, y: h - 104, align: 'center', isDark: false, scale: 1.15 });
    if (showStackBranding) {
      drawStackWatermark(ctx, { x: cx, y: h - 46, align: 'center', isDark: false });
    }
    return;
  }

  // Landscape 1280×800 : Arche miroir à gauche, contenu organique + QR à droite
  const archX = 64;
  const archY = 66;
  const archW = 440;
  const archH = h - 132;

  // Double filet arche botanique décalé
  ctx.save();
  drawArchPath(ctx, archX - 10, archY - 10, archW + 20, archH + 20, 26);
  ctx.strokeStyle = 'rgba(79, 111, 91, 0.34)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // Photo en arche (miroir de salon)
  ctx.save();
  drawArchPath(ctx, archX, archY, archW, archH, 20);
  ctx.clip();
  if (photoImg) {
    drawImageCover(ctx, photoImg, archX, archY, archW, archH, 0.42);
  } else {
    drawArchitecturalFallbackBackdrop(ctx, archX, archY, archW, archH, 'spa');
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = `400 130px ${FONT_SERIF}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(getInitials(salonName), archX + archW / 2, archY + archH * 0.54);
  }
  ctx.restore();

  // Zone droite (marge haute équilibrée et alignée sous la courbe de l'arche miroir)
  const rx = archX + archW + 64;
  const rw = w - rx - 58;
  const rcx = rx + rw / 2;
  let curY = qrInfo.active ? (promoText ? 72 : 90) : 182;

  if (logoImg && !qrInfo.active) {
    drawSalonAvatarBadge(ctx, {
      x: rcx - 44,
      y: curY,
      size: 88,
      logoImg,
      salonName,
      bg: '#FBF8F3',
      border: 'rgba(79, 111, 91, 0.35)',
      textColor: deepBotanical
    });
    curY += 116;
  }

  ctx.fillStyle = terracotta;
  ctx.font = `600 13px ${FONT_SANS}`;
  ctx.textBaseline = 'top';
  drawTrackedText(ctx, 'SOIN & BIEN-ÊTRE', rcx, curY, 4.4, 'center');
  curY += 28;

  const titleSize = fitFontSize(ctx, salonName, rw, { maxSize: qrInfo.active && slogan ? 46 : 52, minSize: 30, weight: '400', family: FONT_SERIF });
  ctx.font = `400 ${titleSize}px ${FONT_SERIF}`;
  ctx.fillStyle = deepBotanical;
  ctx.textAlign = 'center';
  ctx.fillText(salonName, rcx, curY);
  curY += titleSize + 12;

  // Ornement organique (filet + point terracotta)
  ctx.fillStyle = 'rgba(79, 111, 91, 0.38)';
  ctx.fillRect(rcx - 42, curY + 4, 30, 1.5);
  ctx.fillRect(rcx + 12, curY + 4, 30, 1.5);
  ctx.beginPath();
  ctx.arc(rcx, curY + 4.7, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = terracotta;
  ctx.fill();
  curY += 18;

  if (slogan) {
    const sloganSize = qrInfo.active ? 16.5 : 21;
    const sloganLH = qrInfo.active ? 22 : 32;
    ctx.font = `400 ${sloganSize}px ${FONT_SANS}`;
    ctx.fillStyle = muted;
    ctx.textAlign = 'center';
    const lines = wrapTextLines(ctx, slogan, rw - 16, 2);
    lines.forEach((line, idx) => ctx.fillText(line, rcx, curY + idx * sloganLH));
    curY += lines.length * sloganLH + (qrInfo.active ? 14 : 24);
  }

  if (promoText) {
    const ph = drawPromoPill(ctx, {
      text: promoText,
      x: rcx,
      y: curY,
      maxWidth: rw,
      align: 'center',
      bg: 'rgba(188, 116, 82, 0.13)',
      border: 'rgba(188, 116, 82, 0.34)',
      textColor: '#7D452B',
      dotColor: terracotta,
      fontSize: 15.5
    });
    curY += ph + 20;
  } else {
    curY += 10;
  }

  if (qrInfo.active) {
    const cardW = Math.min(rw, 444);
    const cardH = Math.min(406, Math.max(300, h - curY - 96));
    drawQrCard(ctx, {
      x: rcx - cardW / 2,
      y: curY,
      w: cardW,
      h: cardH,
      qrInfo,
      cardBg: '#FBF8F3',
      cardBorder: 'rgba(79, 111, 91, 0.22)',
      shadowColor: 'rgba(34, 48, 41, 0.08)',
      badgeBg: 'rgba(79, 111, 91, 0.12)',
      badgeColor: sage,
      titleColor: deepBotanical,
      subColor: muted,
      qrDarkColor: deepBotanical,
      starColor: terracotta,
      radius: 26
    });
  }

  drawPaymentIconsRow(ctx, { x: rcx, y: h - 54, align: 'center', isDark: false, scale: 0.92 });
  if (showStackBranding) {
    drawStackWatermark(ctx, { x: w - 34, y: h - 22, align: 'right', isDark: false });
  }
}

function renderBoostConversion(ctx, w, h, opts) {
  const { salonName, slogan, promoText, qrInfo, photoImg, logoImg, brandPalette, showStackBranding } = opts;
  const isPortrait = h > w;
  const pal = brandPalette || TPE_BRAND_PALETTES.SAUGE;

  // Fond fort contraste aux couleurs de la marque du salon
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, pal.deep);
  bgGrad.addColorStop(1, pal.deepEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Texture photo très subtile (18%) pour donner du relief sans nuire au contraste
  if (photoImg) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    drawImageCover(ctx, photoImg, 0, 0, w, h, 0.45);
    ctx.restore();
  }

  // Halo accent vibrant
  const glow = ctx.createRadialGradient(w * 0.18, h * 0.16, 20, w * 0.18, h * 0.16, Math.max(w, h) * 0.7);
  glow.addColorStop(0, `${pal.primary}38`);
  glow.addColorStop(1, `${pal.primary}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  if (isPortrait) {
    const cx = w / 2;
    let curY = 110;

    drawSalonAvatarBadge(ctx, {
      x: cx - 50,
      y: curY,
      size: 100,
      logoImg,
      salonName,
      bg: 'rgba(255, 255, 255, 0.12)',
      border: `${pal.primary}99`,
      textColor: '#FFFFFF'
    });
    curY += 130;

    const titleSize = fitFontSize(ctx, salonName, w - 120, { maxSize: 66, minSize: 38, weight: '800', family: FONT_SANS });
    ctx.font = `800 ${titleSize}px ${FONT_SANS}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(salonName, cx, curY);
    curY += titleSize + 18;

    if (slogan) {
      ctx.font = `500 25px ${FONT_SANS}`;
      ctx.fillStyle = 'rgba(248, 250, 252, 0.80)';
      const sLines = wrapTextLines(ctx, slogan, w - 140, 2);
      sLines.forEach((line, idx) => ctx.fillText(line, cx, curY + idx * 34));
      curY += sLines.length * 34 + 18;
    } else {
      curY += 6;
    }

    if (promoText) {
      const ph = drawPromoPill(ctx, {
        text: promoText,
        x: cx,
        y: curY,
        maxWidth: w - 120,
        align: 'center',
        bg: pal.primary,
        border: null,
        textColor: '#061510',
        dotColor: null,
        fontSize: 23
      });
      curY += ph + 44;
    }

    if (qrInfo.active) {
      const cardW = 780;
      const cardH = 820;
      drawQrCard(ctx, {
        x: cx - cardW / 2,
        y: Math.min(curY + 12, h - cardH - 200),
        w: cardW,
        h: cardH,
        qrInfo,
        cardBg: '#FFFFFF',
        cardBorder: null,
        shadowColor: 'rgba(0, 0, 0, 0.42)',
        badgeBg: pal.soft,
        badgeColor: pal.ink,
        titleColor: '#0F172A',
        subColor: '#475569',
        starColor: '#F59E0B',
        radius: 36
      });
    }

    drawPaymentIconsRow(ctx, { x: cx, y: h - 114, align: 'center', isDark: true, scale: 1.2 });
    if (showStackBranding) {
      drawStackWatermark(ctx, { x: cx, y: h - 52, align: 'center', isDark: true });
    }
    return;
  }

  // Landscape 1280×800 : Grande carte QR blanche ultra-lisible à droite (scannable à 1 mètre)
  const padX = 68;

  if (qrInfo.active) {
    const cardW = 500;
    const cardH = h - 144;
    const cardX = w - padX - cardW;
    const cardY = 72;
    const leftW = cardX - padX - 48;

    let curY = 88;

    // Identité salon en haut à gauche
    drawSalonAvatarBadge(ctx, {
      x: padX,
      y: curY,
      size: 66,
      logoImg,
      salonName,
      bg: 'rgba(255, 255, 255, 0.12)',
      border: `${pal.primary}99`,
      textColor: '#FFFFFF'
    });
    ctx.fillStyle = pal.primary;
    ctx.font = `700 13.5px ${FONT_SANS}`;
    ctx.textBaseline = 'top';
    drawTrackedText(ctx, 'BIENVENUE', padX + 84, curY + 12, 3.2, 'left');
    ctx.fillStyle = '#FFFFFF';
    const smallSalonSize = fitFontSize(ctx, salonName, leftW - 90, { maxSize: 28, minSize: 20, weight: '700', family: FONT_SANS });
    ctx.font = `700 ${smallSalonSize}px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(salonName, padX + 84, curY + 32);
    curY += 126;

    // Accroche commerciale grand format
    const headline = qrInfo.title || 'Votre avis compte';
    ctx.fillStyle = '#FFFFFF';
    const headSize = fitFontSize(ctx, headline, leftW, { maxSize: 54, minSize: 34, weight: '800', family: FONT_SANS });
    ctx.font = `800 ${headSize}px ${FONT_SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const headLines = wrapTextLines(ctx, headline, leftW, 2);
    headLines.forEach((line, idx) => ctx.fillText(line, padX, curY + idx * (headSize + 8)));
    curY += headLines.length * (headSize + 8) + 18;

    // Sous-accroche ou slogan
    const subCopy = slogan || qrInfo.subtitle;
    if (subCopy) {
      ctx.font = `500 22px ${FONT_SANS}`;
      ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
      const subLines = wrapTextLines(ctx, subCopy, leftW - 12, 2);
      subLines.forEach((line, idx) => ctx.fillText(line, padX, curY + idx * 32));
      curY += subLines.length * 32 + 28;
    }

    // Bandeau offre du moment très visible
    if (promoText) {
      drawPromoPill(ctx, {
        text: promoText,
        x: padX,
        y: Math.min(curY + 8, h - 196),
        maxWidth: leftW,
        align: 'left',
        bg: pal.primary,
        border: null,
        textColor: '#05150F',
        dotColor: null,
        fontSize: 18.5
      });
    }

    // Carte QR blanche grand format à droite
    drawQrCard(ctx, {
      x: cardX,
      y: cardY,
      w: cardW,
      h: cardH,
      qrInfo: {
        ...qrInfo,
        badge: qrInfo.badge || 'SCANNEZ ICI'
      },
      cardBg: '#FFFFFF',
      cardBorder: null,
      shadowColor: 'rgba(0, 0, 0, 0.42)',
      badgeBg: pal.soft,
      badgeColor: pal.ink,
      titleColor: '#0F172A',
      subColor: '#475569',
      starColor: '#F59E0B',
      radius: 32
    });

    drawPaymentIconsRow(ctx, { x: padX, y: h - 66, align: 'left', isDark: true, scale: 0.98 });
    if (showStackBranding) {
      drawStackWatermark(ctx, { x: w - padX, y: h - 24, align: 'right', isDark: true });
    }
  } else {
    // Sans QR : mise en avant marque + offre du moment
    const cx = w / 2;
    let curY = 160;
    drawSalonAvatarBadge(ctx, {
      x: cx - 56,
      y: curY,
      size: 112,
      logoImg,
      salonName,
      bg: 'rgba(255, 255, 255, 0.12)',
      border: `${pal.primary}99`,
      textColor: '#FFFFFF'
    });
    curY += 148;

    const titleSize = fitFontSize(ctx, salonName, w - 160, { maxSize: 74, minSize: 42, weight: '800', family: FONT_SANS });
    ctx.font = `800 ${titleSize}px ${FONT_SANS}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(salonName, cx, curY);
    curY += titleSize + 24;

    if (slogan) {
      ctx.font = `500 24px ${FONT_SANS}`;
      ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
      ctx.fillText(slogan, cx, curY);
      curY += 48;
    }

    if (promoText) {
      drawPromoPill(ctx, {
        text: promoText,
        x: cx,
        y: curY + 12,
        maxWidth: w - 200,
        align: 'center',
        bg: pal.primary,
        border: null,
        textColor: '#05150F',
        dotColor: null,
        fontSize: 22
      });
    }

    drawPaymentIconsRow(ctx, { x: cx, y: h - 74, align: 'center', isDark: true, scale: 1 });
    if (showStackBranding) {
      drawStackWatermark(ctx, { x: w - 44, y: h - 28, align: 'right', isDark: true });
    }
  }
}

function renderSignatureMinimaliste(ctx, w, h, opts) {
  const { salonName, slogan, promoText, qrInfo, logoImg, showStackBranding } = opts;
  const isPortrait = h > w;

  // Noir mat pur sans photo — fusion totale avec le boîtier noir du T600
  ctx.fillStyle = '#0B0C0E';
  ctx.fillRect(0, 0, w, h);

  // Halo zénithal presque imperceptible
  const subtle = ctx.createRadialGradient(w * 0.5, h * 0.28, 10, w * 0.5, h * 0.28, Math.max(w, h) * 0.65);
  subtle.addColorStop(0, 'rgba(255, 255, 255, 0.045)');
  subtle.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = subtle;
  ctx.fillRect(0, 0, w, h);

  const white = '#F8FAFC';
  const muted = 'rgba(248, 250, 252, 0.54)';

  if (isPortrait) {
    const cx = w / 2;
    let curY = 210;

    drawSalonAvatarBadge(ctx, {
      x: cx - 72,
      y: curY,
      size: 144,
      logoImg,
      salonName,
      bg: '#13151A',
      border: 'rgba(255, 255, 255, 0.22)',
      textColor: white,
      isCircle: false
    });
    curY += 206;

    const titleSize = fitFontSize(ctx, salonName.toUpperCase(), w - 140, { maxSize: 64, minSize: 36, weight: '600', family: FONT_SANS });
    ctx.font = `600 ${titleSize}px ${FONT_SANS}`;
    ctx.fillStyle = white;
    ctx.textBaseline = 'top';
    drawTrackedText(ctx, salonName.toUpperCase(), cx, curY, 4, 'center');
    curY += titleSize + 28;

    if (slogan) {
      ctx.font = `400 26px ${FONT_SANS}`;
      ctx.fillStyle = muted;
      const lines = wrapTextLines(ctx, slogan, w - 160, 2);
      lines.forEach((line, idx) => ctx.fillText(line, cx, curY + idx * 36));
      curY += lines.length * 36 + 34;
    }

    if (promoText) {
      const ph = drawPromoPill(ctx, {
        text: promoText,
        x: cx,
        y: curY,
        maxWidth: w - 160,
        align: 'center',
        bg: 'rgba(255, 255, 255, 0.06)',
        border: 'rgba(255, 255, 255, 0.16)',
        textColor: white,
        dotColor: white,
        fontSize: 22
      });
      curY += ph + 50;
    }

    if (qrInfo.active) {
      const cardW = 560;
      const cardH = 590;
      drawQrCard(ctx, {
        x: cx - cardW / 2,
        y: Math.min(curY + 24, h - cardH - 220),
        w: cardW,
        h: cardH,
        qrInfo,
        cardBg: '#FFFFFF',
        cardBorder: null,
        shadowColor: 'rgba(0, 0, 0, 0.5)',
        badgeBg: '#F1F5F9',
        badgeColor: '#0F172A',
        starColor: '#0F172A',
        radius: 26
      });
    }

    drawPaymentIconsRow(ctx, { x: cx, y: h - 116, align: 'center', isDark: true, scale: 1.15 });
    if (showStackBranding) {
      drawStackWatermark(ctx, { x: cx, y: h - 52, align: 'center', isDark: true });
    }
    return;
  }

  // Landscape 1280×800
  if (qrInfo.active) {
    const padX = 84;
    const cardW = 376;
    const cardH = 532;
    const cardX = w - padX - cardW;
    const cardY = Math.round((h - cardH) / 2) - 16;
    const leftW = cardX - padX - 72;

    // Séparateur vertical architectural ultra-fin
    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.fillRect(cardX - 38, cardY + 24, 1, cardH - 48);

    let curY = 152;
    drawSalonAvatarBadge(ctx, {
      x: padX,
      y: curY,
      size: 92,
      logoImg,
      salonName,
      bg: '#13151A',
      border: 'rgba(255, 255, 255, 0.20)',
      textColor: white,
      isCircle: false
    });
    curY += 130;

    const upperSalon = salonName.toUpperCase();
    const titleSize = fitFontSize(ctx, upperSalon, leftW, { maxSize: 52, minSize: 30, weight: '600', family: FONT_SANS });
    ctx.font = `600 ${titleSize}px ${FONT_SANS}`;
    ctx.fillStyle = white;
    ctx.textBaseline = 'top';
    drawTrackedText(ctx, upperSalon, padX, curY, 3, 'left');
    curY += titleSize + 20;

    if (slogan) {
      ctx.font = `400 21px ${FONT_SANS}`;
      ctx.fillStyle = muted;
      const lines = wrapTextLines(ctx, slogan, leftW, 2);
      lines.forEach((line, idx) => ctx.fillText(line, padX, curY + idx * 32));
      curY += lines.length * 32 + 26;
    }

    if (promoText) {
      drawPromoPill(ctx, {
        text: promoText,
        x: padX,
        y: Math.min(curY + 6, h - 175),
        maxWidth: leftW,
        align: 'left',
        bg: 'rgba(255, 255, 255, 0.06)',
        border: 'rgba(255, 255, 255, 0.16)',
        textColor: white,
        dotColor: white,
        fontSize: 17
      });
    }

    drawQrCard(ctx, {
      x: cardX,
      y: cardY,
      w: cardW,
      h: cardH,
      qrInfo,
      cardBg: '#FFFFFF',
      cardBorder: null,
      shadowColor: 'rgba(0, 0, 0, 0.45)',
      badgeBg: '#F1F5F9',
      badgeColor: '#0F172A',
      titleColor: '#0F172A',
      subColor: '#475569',
      starColor: '#111827',
      radius: 24
    });

    drawPaymentIconsRow(ctx, { x: padX, y: h - 56, align: 'left', isDark: true, scale: 0.96 });
    if (showStackBranding) {
      drawStackWatermark(ctx, { x: w - padX, y: h - 26, align: 'right', isDark: true });
    }
  } else {
    // Pure symétrie monochrome
    const cx = w / 2;
    let curY = 176;

    drawSalonAvatarBadge(ctx, {
      x: cx - 64,
      y: curY,
      size: 128,
      logoImg,
      salonName,
      bg: '#13151A',
      border: 'rgba(255, 255, 255, 0.20)',
      textColor: white,
      isCircle: false
    });
    curY += 174;

    const upperSalon = salonName.toUpperCase();
    const titleSize = fitFontSize(ctx, upperSalon, w - 200, { maxSize: 64, minSize: 36, weight: '600', family: FONT_SANS });
    ctx.font = `600 ${titleSize}px ${FONT_SANS}`;
    ctx.fillStyle = white;
    ctx.textBaseline = 'top';
    drawTrackedText(ctx, upperSalon, cx, curY, 5.5, 'center');
    curY += titleSize + 24;

    if (slogan) {
      ctx.font = `400 22px ${FONT_SANS}`;
      ctx.fillStyle = muted;
      ctx.textAlign = 'center';
      ctx.fillText(slogan, cx, curY);
      curY += 46;
    }

    if (promoText) {
      drawPromoPill(ctx, {
        text: promoText,
        x: cx,
        y: curY + 8,
        maxWidth: w - 280,
        align: 'center',
        bg: 'rgba(255, 255, 255, 0.06)',
        border: 'rgba(255, 255, 255, 0.16)',
        textColor: white,
        dotColor: white,
        fontSize: 18
      });
    }

    drawPaymentIconsRow(ctx, { x: cx, y: h - 74, align: 'center', isDark: true, scale: 0.98 });
    if (showStackBranding) {
      drawStackWatermark(ctx, { x: w - 44, y: h - 28, align: 'right', isDark: true });
    }
  }
}

/**
 * Charge une image en sécurité CORS (ne bloque jamais ni ne taint le canvas)
 */
export function loadImageCorsSafe(src, timeoutMs = 4500) {
  return new Promise((resolve) => {
    if (!src || typeof Image === 'undefined') return resolve(null);
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(val);
    };
    const timer = setTimeout(() => finish(null), timeoutMs);
    const img = new Image();
    if (!String(src).startsWith('data:') && !String(src).startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

/**
 * Rend le visuel complet sur le Canvas fourni (synchrone une fois les images chargées)
 */
function formatDisplaySalonName(raw) {
  const str = String(raw || '').trim();
  if (!str) return 'Votre Salon';
  if (str === str.toLowerCase()) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }
  return str;
}

export function renderTpeSplashscreenToCanvas(canvas, {
  themeId = 'NOIR_ATELIER',
  salonName = 'Votre Salon',
  slogan = '',
  promoText = '',
  qrInfo = { active: false },
  photoImg = null,
  logoImg = null,
  brandKey = 'SAUGE',
  showStackBranding = true
} = {}) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const cleanName = formatDisplaySalonName(salonName);
  const cleanSlogan = String(slogan || '').trim();
  const cleanPromo = String(promoText || '').trim();
  const brandPalette = TPE_BRAND_PALETTES[String(brandKey || 'SAUGE').toUpperCase()] || TPE_BRAND_PALETTES.SAUGE;

  const opts = {
    salonName: cleanName,
    slogan: cleanSlogan,
    promoText: cleanPromo,
    qrInfo: qrInfo || { active: false },
    photoImg,
    logoImg,
    brandPalette,
    showStackBranding: Boolean(showStackBranding)
  };

  switch (themeId) {
    case 'SPLIT_EDITORIAL':
      renderSplitEditorial(ctx, w, h, opts);
      break;
    case 'ORGANIQUE_SPA':
      renderOrganiqueSpa(ctx, w, h, opts);
      break;
    case 'BOOST_CONVERSION':
      renderBoostConversion(ctx, w, h, opts);
      break;
    case 'SIGNATURE_MINIMALISTE':
      renderSignatureMinimaliste(ctx, w, h, opts);
      break;
    case 'NOIR_ATELIER':
    default:
      renderNoirAtelier(ctx, w, h, opts);
      break;
  }
}

/**
 * Génère le visuel haute définition prêt pour Stripe Terminal (File < 1.85 Mo)
 * + une miniature dataURL légère pour l'aperçu temps réel dans le châssis T600/S700.
 */
export async function genererVisuelSplashscreenTPE({
  themeId = 'NOIR_ATELIER',
  isS700 = false,
  salonName = 'Votre Salon',
  slogan = '',
  promoText = '',
  qrConfig = {},
  photoUrl = null,
  logoUrl = null,
  brandKey = 'SAUGE',
  showStackBranding = true,
  previewOnly = false
} = {}) {
  const targetWidth = isS700 ? 1080 : 1280;
  const targetHeight = isS700 ? 1920 : 800;

  const theme = TPE_SPLASHSCREEN_THEMES.find((t) => t.id === themeId) || TPE_SPLASHSCREEN_THEMES[0];
  const [photoImg, logoImg] = await Promise.all([
    theme.usesPhoto && photoUrl ? loadImageCorsSafe(photoUrl) : Promise.resolve(null),
    logoUrl ? loadImageCorsSafe(logoUrl) : Promise.resolve(null)
  ]);

  const displaySalonName = formatDisplaySalonName(salonName);
  const qrInfo = buildQrPayload({ ...qrConfig, salonName: displaySalonName });

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  renderTpeSplashscreenToCanvas(canvas, {
    themeId: theme.id,
    salonName,
    slogan,
    promoText,
    qrInfo,
    photoImg,
    logoImg,
    brandKey,
    showStackBranding
  });

  // Miniature nette pour le châssis de prévisualisation
  const previewCanvas = document.createElement('canvas');
  const pScale = isS700 ? (360 / targetWidth) : (640 / targetWidth);
  previewCanvas.width = Math.round(targetWidth * pScale);
  previewCanvas.height = Math.round(targetHeight * pScale);
  previewCanvas.getContext('2d').drawImage(canvas, 0, 0, previewCanvas.width, previewCanvas.height);

  let previewDataUrl = null;
  try {
    previewDataUrl = previewCanvas.toDataURL('image/jpeg', 0.90);
  } catch (_) {
    // Sécurité anti-taint : re-rendre sans photo externe si jamais le serveur distant a omis CORS
    renderTpeSplashscreenToCanvas(canvas, {
      themeId: theme.id,
      salonName,
      slogan,
      promoText,
      qrInfo,
      photoImg: null,
      logoImg: null,
      brandKey,
      showStackBranding
    });
    previewCanvas.getContext('2d').drawImage(canvas, 0, 0, previewCanvas.width, previewCanvas.height);
    previewDataUrl = previewCanvas.toDataURL('image/jpeg', 0.90);
  }

  if (previewOnly) {
    return { file: null, previewDataUrl, width: targetWidth, height: targetHeight, qrActive: qrInfo.active };
  }

  const toBlobAsync = (mime, quality) => new Promise((res) => canvas.toBlob(res, mime, quality));

  // Signature Minimaliste : PNG sans perte si < 1.5 Mo ; thèmes photo : JPEG 0.92 (net & < 450 Ko)
  let finalBlob = null;
  let ext = 'jpg';
  if (theme.id === 'SIGNATURE_MINIMALISTE') {
    const pngBlob = await toBlobAsync('image/png', 1);
    if (pngBlob && pngBlob.size <= 1.5 * 1024 * 1024) {
      finalBlob = pngBlob;
      ext = 'png';
    }
  }
  if (!finalBlob) {
    finalBlob = await toBlobAsync('image/jpeg', 0.92);
    ext = 'jpg';
    if (finalBlob && finalBlob.size > 1.85 * 1024 * 1024) {
      finalBlob = await toBlobAsync('image/jpeg', 0.84);
    }
  }
  if (!finalBlob) {
    throw new Error("Impossible d'exporter le visuel du terminal.");
  }

  const file = new File([finalBlob], `tpe-studio-${theme.id.toLowerCase()}.${ext}`, { type: finalBlob.type });
  return {
    file,
    previewDataUrl,
    width: targetWidth,
    height: targetHeight,
    sizeBytes: finalBlob.size,
    qrActive: qrInfo.active
  };
}
