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

test('2. Tarifs reels STACK alignes (Essentiel 490 EUR/an = 40.83 EUR/mois) et TabSimulateur corrige', () => {
  assert.equal(TARIFS_STACK.ESSENTIAL.prix_annuel, 490);
  assert.equal(TARIFS_STACK.ESSENTIAL.prix_mensuel, 40.83);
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

test('3. Contrats UI Mode Cameleon & /apercu/:token : 5 ecrans, ZERO emoji, ZERO photo fondateur', () => {
  const newFiles = [
    'src/components/dashboard/TabDemoStudio.jsx',
    'src/components/dashboard/CockpitDemoView.jsx',
    'src/components/dashboard/ModalPropositionSnapshot.jsx',
    'src/pages/ApercuPropositionPage.jsx',
    'src/utils/carillonCaisse.js',
    'src/constants/tarifsStack.js'
  ];

  for (const rel of newFiles) {
    const content = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.doesNotMatch(content, EMOJI_REGEX, `Emoji interdit detecte dans ${rel}`);
  }

  const apercuSrc = fs.readFileSync(path.join(srcDir, 'pages/ApercuPropositionPage.jsx'), 'utf8');
  for (const screen of ['1', '2', '3', '4', '5']) {
    assert.match(apercuSrc, new RegExp(`data-apercu-screen="${screen}"`), `Ecran ${screen} manquant`);
  }
  assert.match(apercuSrc, /noindex, nofollow/);
  assert.match(apercuSrc, /@media print/);
  assert.match(apercuSrc, /Engagement 12 mois · 14 jours satisfait ou remboursé · TPE T600 inclus · TVA non applicable, art\. 293 B du CGI/);
  assert.doesNotMatch(apercuSrc.toLowerCase(), /sans engagement/);
  const apercuCodeOnly = apercuSrc.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(apercuCodeOnly, /avatar|portrait|photo_agent|photo_fondateur/i);

  const appSrc = fs.readFileSync(path.join(srcDir, 'App.jsx'), 'utf8');
  assert.match(appSrc, /path="\/apercu\/:token"/);

  const navSrc = fs.readFileSync(path.join(srcDir, 'components/common/Navigation.jsx'), 'utf8');
  assert.match(navSrc, /Tournée & Démo Terrain/);

  const studioSrc = fs.readFileSync(path.join(srcDir, 'components/dashboard/TabDemoStudio.jsx'), 'utf8');
  assert.match(studioSrc, /Activer sur ma démo & TPE/);
  assert.match(studioSrc, /Convertir en dossier d'installation/);
  assert.match(studioSrc, /Lecteur Stripe Reader T600 de démonstration/);
});
