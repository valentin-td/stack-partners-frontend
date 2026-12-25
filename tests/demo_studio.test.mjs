import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TARIFS_STACK, CONDITIONS_STACK, calculerRoiSalon } from '../src/constants/tarifsStack.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const srcDir = path.join(rootDir, 'src');

const EMOJI_REGEX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;

function walkJsFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkJsFiles(full));
    else if (/\.(js|jsx|mjs)$/.test(entry.name)) out.push(full);
  }
  return out;
}

test('1. Autonomie stricte Render : ZERO import cross-repo vers APP-GITHUB', () => {
  const files = walkJsFiles(srcDir);
  assert.ok(files.length > 5);
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(
      content,
      /(?:from|import|require)\s*\(?['"][^'"]*(?:APP-GITHUB|APP-main)/,
      `Import cross-repo interdit detecte dans ${path.relative(rootDir, file)}`
    );
  }
});

test('2. Tarifs reels STACK alignes (Essentiel 590 EUR/an = 49.17 EUR/mois, 0 SMS) et TabSimulateur corrige', () => {
  assert.equal(TARIFS_STACK.ESSENTIAL.prix_annuel, 590);
  assert.equal(TARIFS_STACK.ESSENTIAL.prix_mensuel, 49.17);
  assert.equal(TARIFS_STACK.ESSENTIAL.sms_inclus_mois, 0);
  assert.equal(TARIFS_STACK.PRO.prix_mensuel, 69);
  assert.equal(TARIFS_STACK.PREMIUM.prix_mensuel, 99);
  assert.match(CONDITIONS_STACK.resume, /Engagement 12 mois/);
  assert.doesNotMatch(CONDITIONS_STACK.resume.toLowerCase(), /sans engagement/);

  const simSrc = fs.readFileSync(path.join(srcDir, 'components/dashboard/TabSimulateur.jsx'), 'utf8');
  assert.doesNotMatch(simSrc, /prix:\s*39\.00/);
  assert.doesNotMatch(simSrc, /100% sans engagement de duree/);
  assert.match(simSrc, /tarifsStack/);

  const roi = calculerRoiSalon({ coutMensuelActuel: 200, lapinsParMois: 5, panierMoyen: 40, planStack: 'PRO' });
  assert.equal(roi.economie_directe_annuelle, 1572);
  assert.equal(roi.ca_recupere_annuel, 1920);
  assert.equal(roi.gain_net_annuel, 3492);
});

test('3. Redirection propre /apercu/:token vers stack-app.fr (source unique de verite) et badges tracking tournee', () => {
  const newFiles = [
    'src/App.jsx',
    'src/components/dashboard/TabDemoStudio.jsx',
    'src/components/dashboard/CockpitDemoView.jsx',
    'src/components/dashboard/ModalPropositionSnapshot.jsx',
    'src/utils/carillonCaisse.js',
    'src/constants/tarifsStack.js'
  ];

  for (const rel of newFiles) {
    const content = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.doesNotMatch(content, EMOJI_REGEX, `Emoji interdit detecte dans ${rel}`);
  }

  // Zero copie dupliquee lourde d'ApercuPropositionPage dans stack-partners-frontend
  assert.equal(fs.existsSync(path.join(srcDir, 'pages/ApercuPropositionPage.jsx')), false);

  // Redirection propre preservant ?preview=1
  const appSrc = fs.readFileSync(path.join(srcDir, 'App.jsx'), 'utf8');
  assert.match(appSrc, /path="\/apercu\/:token"/);
  assert.match(appSrc, /useLocation/);
  assert.match(appSrc, /window\.location\.replace\(targetUrl\)/);
  assert.match(appSrc, /FRONTEND_PRO_URL/);

  const navSrc = fs.readFileSync(path.join(srcDir, 'components/common/Navigation.jsx'), 'utf8');
  assert.match(navSrc, /Tournée & Démo Terrain/);

  const studioSrc = fs.readFileSync(path.join(srcDir, 'components/dashboard/TabDemoStudio.jsx'), 'utf8');
  assert.match(studioSrc, /Activer sur ma démo & TPE/);
  assert.match(studioSrc, /Convertir en dossier d'installation/);
  assert.match(studioSrc, /Lecteur Stripe Reader T600 de démonstration/);
  assert.match(studioSrc, /A testé son salon/);
  assert.match(studioSrc, /opened_deep_dive/);
  assert.match(studioSrc, /A exploré l'interface/);
  assert.match(studioSrc, /Partagé \(associé \/ comptable\)/);
  assert.match(studioSrc, /Lien expiré rouvert/);
  assert.doesNotMatch(studioSrc, /ville:\s*'Strasbourg'/);
  assert.match(studioSrc, /resolveProspectCity/);
  assert.doesNotMatch(studioSrc, /ville:\s*gVille\s*\|\|\s*prev\.ville/);
  assert.match(studioSrc, /objective:\s*qrObjective/);
  assert.match(studioSrc, /googleReviewUrl:/);
  assert.match(studioSrc, /forfait_recommande/);
  assert.match(studioSrc, /Essentiel \(590 €\/an\)/);
  assert.match(studioSrc, /Pro \(690 €\/an\)/);
  assert.match(studioSrc, /Premium \(990 €\/an\)/);
  assert.match(studioSrc, /last_install_request/);
  assert.match(studioSrc, /data-prospect-install-badge/);
  assert.match(studioSrc, /Installation demandée/);
  assert.match(studioSrc, /is_preview_test/);
  assert.match(studioSrc, /formatPhoneFr/);

  const modalSnapSrc = fs.readFileSync(path.join(srcDir, 'components/dashboard/ModalPropositionSnapshot.jsx'), 'utf8');
  assert.doesNotMatch(modalSnapSrc, /\|\|\s*'Strasbourg'/);
  assert.match(modalSnapSrc, /isStaleStrasbourg/);
  assert.match(modalSnapSrc, /forfait_recommande/);
  assert.match(modalSnapSrc, /Essentiel \(590 €\/an\)/);
  assert.match(modalSnapSrc, /Pro \(690 €\/an\)/);
  assert.match(modalSnapSrc, /Premium \(990 €\/an\)/);
  assert.match(modalSnapSrc, /objective:\s*qrObjective/);
  assert.match(modalSnapSrc, /googleReviewUrl:/);

  const cockpitSrc = fs.readFileSync(path.join(srcDir, 'components/dashboard/CockpitDemoView.jsx'), 'utf8');
  assert.match(cockpitSrc, /roi_cout_actuel_mensuel\s*\?\?\s*115/);
  assert.match(cockpitSrc, /roi_nb_lapins_mois\s*\?\?\s*prospect\?\.roi_lapins_mois\s*\?\?\s*3/);

  const tpeStudioSrc = fs.readFileSync(path.join(srcDir, 'utils/tpeSplashscreenStudio.js'), 'utf8');
  assert.match(tpeStudioSrc, /effectiveObjective/);
  assert.match(tpeStudioSrc, /formatDisplaySalonName/);
  assert.match(tpeStudioSrc, /scale:\s*1\.28/);
  assert.match(CONDITIONS_STACK.resume, /propriété de STACK la 1re année/);
});
