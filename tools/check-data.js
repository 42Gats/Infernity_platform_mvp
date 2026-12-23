// Valide la source unique des données : ids stables uniques, noms uniques,
// raretés et récompenses cohérentes. Usage : node tools/check-data.js
const { loadData } = require('./load-data');
const data = loadData();
let errors = 0;
const err = msg => { console.error('ERREUR : ' + msg); errors++; };

const RARITIES = ['Commun', 'Peu commun', 'Rare', 'Épique', 'Légendaire'];
function checkCatalog(list, label, idPattern) {
  const ids = new Set(), names = new Set();
  for (const item of list) {
    if (!item.id || !idPattern.test(item.id)) err(`${label} « ${item.name} » : id manquant ou invalide (${item.id})`);
    if (ids.has(item.id)) err(`${label} : id dupliqué ${item.id}`);
    if (names.has(item.name)) err(`${label} : nom dupliqué « ${item.name} »`);
    if (!RARITIES.includes(item.rarity)) err(`${label} « ${item.name} » : rareté inconnue ${item.rarity}`);
    if (!item.effect) err(`${label} « ${item.name} » : effet manquant`);
    ids.add(item.id); names.add(item.name);
  }
  console.log(`${label} : ${list.length} entrées, ids et noms uniques.`);
}
checkCatalog(data.ALL_ARTIFACTS, 'Artefacts', /^art_\d{3,}$/);
checkCatalog(data.ALL_PASSIVES, 'Passifs', /^pas_\d{3,}$/);

const QUEST_REWARDS = { Facile: 10, Moyenne: 20, Difficile: 30 };
const questIds = new Set();
for (const q of data.ALL_QUESTS) {
  if (questIds.has(q.id)) err(`Quête : id dupliqué ${q.id}`);
  if (QUEST_REWARDS[q.diff] !== q.reward) err(`Quête ${q.id} : récompense ${q.reward}, attendue ${QUEST_REWARDS[q.diff]} (${q.diff})`);
  questIds.add(q.id);
}
console.log(`Quêtes : ${data.ALL_QUESTS.length} entrées, récompenses 10/20/30 cohérentes.`);

const unlockIds = new Set();
for (const u of data.UNLOCKABLE_CLASSES_RACES) {
  if (!u.id) err(`Classe/race « ${u.name} » : id manquant`);
  if (unlockIds.has(u.id)) err(`Classe/race : id dupliqué ${u.id}`);
  unlockIds.add(u.id);
}
console.log(`Classes & races : ${data.UNLOCKABLE_CLASSES_RACES.length} entrées.`);

if (errors) { console.error(`\n${errors} erreur(s).`); process.exit(1); }
console.log('\nDonnées valides.');
