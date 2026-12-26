// Génère les pages Codex du wiki (artefacts et passifs) depuis la source
// unique js/data/. Usage :
//   node tools/generate-codex.js <dossier Codex du wiki>
// Exemple : node tools/generate-codex.js ../Infernity/content/Codex
const fs = require('fs');
const path = require('path');
const { loadData } = require('./load-data');

const targetDir = process.argv[2];
if (!targetDir) { console.error('Usage : node tools/generate-codex.js <dossier Codex du wiki>'); process.exit(1); }
const data = loadData();

const BANNER = `> ⚠️ Page générée automatiquement depuis la source unique des données
> (\`js/data/\` du dépôt de la plateforme, voir son \`DATA.md\`).
> Ne pas modifier à la main : corriger les données puis régénérer avec
> \`node tools/generate-codex.js\`.

`;
const GROUPS = [
  ['Commun', 'communs'], ['Peu commun', 'peu communs'], ['Rare', 'rares'],
  ['Épique', 'épiques'], ['Légendaire', 'légendaires']
];
const esc = s => String(s).replace(/\|/g, '\\|');

function artifactsPage() {
  let out = BANNER;
  for (const [rarity, label] of GROUPS) {
    const items = data.ALL_ARTIFACTS.filter(a => a.rarity === rarity);
    out += `## Artefacts ${label}\n\n| Id | Nom | Rareté | Catégorie | Effet |\n|---|---|---|---|---|\n`;
    for (const a of items) out += `| ${a.id} | **${esc(a.name)}** | ${a.rarity} | ${esc(a.slot || a.category || '')} | ${esc(a.effect)} |\n`;
    out += '\n';
  }
  return out;
}
function passivesPage() {
  let out = BANNER;
  for (const [rarity, label] of GROUPS) {
    const items = data.ALL_PASSIVES.filter(p => p.rarity === rarity);
    out += `## Passifs ${label}\n\n| Id | Nom | Rareté | Famille | Budget | Achat hub | Effet |\n|---|---|---|---|---|---|---|\n`;
    for (const p of items) out += `| ${p.id} | **${esc(p.name)}** | ${p.rarity} | ${esc(p.family || '')} | ${p.cost} pt${p.cost > 1 ? 's' : ''} | ${p.unlockCost} PI | ${esc(p.effect)} |\n`;
    out += '\n';
  }
  return out;
}

fs.writeFileSync(path.join(targetDir, 'Codex des artefacts.md'), artifactsPage());
fs.writeFileSync(path.join(targetDir, 'Codex des passifs.md'), passivesPage());
console.log(`Codex régénéré dans ${targetDir} : ${data.ALL_ARTIFACTS.length} artefacts, ${data.ALL_PASSIVES.length} passifs.`);
