// --- ÉTAT DE LA SAUVEGARDE ---
// --- ÉTAT DE LA SAUVEGARDE INITIAL ---
const DEFAULT_HUB_STATE = {
    coins: 50,
    startLevel: 1,
    xpBonus: 0,
    currentLevel: 1,
    currentXp: 0,
    artifactSlots: 1,
    passiveBudget: 3,
    potionsQty: 0,
    potionsQuality: 1,
    potionsRemaining: null, // null = à recharger depuis potionsQty
    relaneQuests: 0,
    relaneLoot: 0,
    relaneBoss: 0,
    teleporterMax: 1,
    foundArtifacts: [],
    unlockedArtifacts: [],
    foundPassives: [],
    purchasedPassives: [],
    discoveredCompanions: [],
    activeCompanion: null, // UN seul compagnon part à l'aventure par run (id ou null)
    unlockedClassesRaces: [],
    inProgressClassesRaces: [],
    activeRunQuests: [],
    companions: { scout: 1, healer: 1, smith: 1, tricks: 1 },
    selectedArtifacts: [],
    selectedPassives: [],
    // Relances restantes pour la run en cours (rechargées à chaque run
    // depuis les relances achetées au hub : relaneQuests/Loot/Boss)
    rerollsRemaining: { quests: 0, loot: 0, boss: 0 },
    rerollsInitialized: false,
    runStartFloor: 1, // étage de départ de la run en cours (téléporteur)
    runEnded: false, // garde-fou anti-double-versement de fin de run
    runHistory: [], // bilans des runs terminées
    completedRunQuests: [], // ids des quêtes de run validées pendant la run
    unlockableProgress: {} // progression des quêtes de classes/races : { id: {current, target} }
};

let hubState = JSON.parse(JSON.stringify(DEFAULT_HUB_STATE));

let mjUnlocked = false;
let lootAnimating = false; // Verrou anti-double-clic pour la roulette

let dungeonMapState = {
    currentFloor: 1,
    scoutBonus: 0, // Nœuds révélés en plus grâce à l'Éclaireur (0 à 5), par-dessus la vision de base
    nodes: [],            // [{level, rooms: [{id, type, category, desc, edges, x, y}]}]
    currentRoomId: null,  // salle où se trouve le groupe
    visitedPath: [],      // chemin parcouru (ids de salles)
    selectedRoomId: null  // salle inspectée dans le panneau de détail
};

// --- UTILITAIRES (doivent être définis AVANT les fonctions qui les utilisent) ---
function calcProb(p1, p10, f) { return p1 + ((f - 1) / 9) * (p10 - p1); }

function badgeStyle(r) {
    const map = { Commun: 'bg-stone-800 text-stone-300 border-stone-600', 'Peu commun': 'bg-emerald-950 text-emerald-300 border-emerald-700', Rare: 'bg-blue-950 text-blue-300 border-blue-700', Épique: 'bg-purple-950 text-purple-300 border-purple-700', Légendaire: 'bg-amber-950 text-amber-300 border-amber-700' };
    return map[r] || map.Commun;
}
function borderStyle(r) {
    const map = { Commun: 'border-stone-600', 'Peu commun': 'border-emerald-600', Rare: 'border-blue-500', Épique: 'border-purple-500', Légendaire: 'border-amber-500' };
    return map[r] || map.Commun;
}
function pickRarity(ref1, ref10, floor) {
    const probs = {}; let total = 0;
    for (const k of Object.keys(ref1)) { probs[k] = calcProb(ref1[k], ref10[k], floor); total += probs[k]; }
    const r = Math.random() * total; let acc = 0;
    for (const [k, v] of Object.entries(probs)) { acc += v; if (r <= acc) return k; }
    return Object.keys(probs)[0];
}

const REROLL_TYPES = {
    quests: { key: 'relaneQuests', label: 'Quêtes' },
    loot: { key: 'relaneLoot', label: 'Butin' },
    boss: { key: 'relaneBoss', label: 'Coffre de boss' }
};

function normalizeRerolls() {
    if (!hubState.rerollsInitialized) {
        // Première fois (ou ancienne sauvegarde) : on part des relances achetées
        hubState.rerollsRemaining = {
            quests: hubState.relaneQuests || 0,
            loot: hubState.relaneLoot || 0,
            boss: hubState.relaneBoss || 0
        };
        hubState.rerollsInitialized = true;
    }
    if (!hubState.rerollsRemaining || typeof hubState.rerollsRemaining !== 'object') {
        hubState.rerollsRemaining = { quests: 0, loot: 0, boss: 0 };
    }
    for (const t of Object.keys(REROLL_TYPES)) {
        hubState.rerollsRemaining[t] = Math.max(0, parseInt(hubState.rerollsRemaining[t]) || 0);
    }
}

// Le MJ reste libre de tirer/relancer quand il le souhaite (relances
// offertes ou gagnées autrement) : le compteur suit simplement les
// relances achetées au hub, sans jamais bloquer un tirage.
function useReroll(type) {
    normalizeRerolls();
    if (hubState.rerollsRemaining[type] > 0) {
        // Kruglo le Tricheur : chance de conserver la relance (wiki Compagnons)
        if (isCompanionActive('tricks')) {
            const chance = tricksKeepChance(hubState.companions.tricks || 1);
            const roll = Math.floor(Math.random() * 100) + 1;
            if (roll <= chance) {
                alert(`Kruglo a truqué les dés (${roll} ≤ ${chance} %) : la relance est conservée !`);
                saveHubState();
                return { used: true, kept: true, roll, chance };
            }
            hubState.rerollsRemaining[type]--;
            alert(`Kruglo échoue à conserver la relance (${roll} > ${chance} %) : elle est consommée.`);
            saveHubState();
            return { used: true, kept: false, roll, chance };
        }
        hubState.rerollsRemaining[type]--;
        saveHubState();
        return { used: true, kept: false };
    }
    alert("Aucune relance achetée restante pour cette catégorie. Le MJ peut quand même relancer librement (relance offerte ou gagnée autrement).");
    return { used: false, kept: false };
}
function grantReroll(type) {
    normalizeRerolls();
    hubState.rerollsRemaining[type]++;
    saveHubState();
}
function resetRerolls() {
    if (!confirm("Recharger les relances de la run depuis les améliorations du hub ?")) return;
    hubState.rerollsRemaining = {
        quests: hubState.relaneQuests || 0,
        loot: hubState.relaneLoot || 0,
        boss: hubState.relaneBoss || 0
    };
    saveHubState();
}
function renderRerollCounters() {
    normalizeRerolls();
    const html = `<div class="flex flex-wrap items-center gap-3 text-xs">
        <span class="text-amber-400 font-bold"><i class="fa-solid fa-rotate-right mr-1"></i>Relances de la run :</span>
        ${Object.entries(REROLL_TYPES).map(([type, cfg]) => `
            <span class="flex items-center gap-1.5 bg-infernal-900 border border-infernal-700 rounded-lg px-2.5 py-1.5">
                <span class="text-stone-300 font-semibold">${cfg.label} : <strong class="${hubState.rerollsRemaining[type] > 0 ? 'text-emerald-300' : 'text-stone-500'}">${hubState.rerollsRemaining[type]}</strong><span class="text-stone-500"> / ${hubState[cfg.key] || 0} achetée(s)</span></span>
                <button onclick="useReroll('${type}')" title="Marquer une relance comme utilisée" class="bg-red-900 hover:bg-red-800 text-red-100 px-2 py-0.5 rounded font-bold transition">Utilisée</button>
                <button onclick="grantReroll('${type}')" title="Relance offerte ou gagnée autrement" class="bg-emerald-900 hover:bg-emerald-800 text-emerald-100 px-2 py-0.5 rounded font-bold transition">+ offerte</button>
            </span>`).join('')}
        <button onclick="resetRerolls()" title="Nouvelle run : recharger depuis le hub" class="bg-infernal-700 hover:bg-infernal-600 text-stone-200 px-2.5 py-1.5 rounded-lg font-bold transition">↻ Recharger (nouvelle run)</button>
    </div>`;
    ['reroll-counters-loot', 'reroll-counters-quests', 'reroll-counters-mj'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerHTML = html;
    });
}

// ===========================
// FIN DE RUN : PI DE PROGRESSION, BONUS, QUÊTES
// PI = min(15 x (étage final - 1) + salle, 2 x salles terminées)
// + bonus de premier étage (1 PI par tranche de 2 salles, si la run
// se termine à l'étage 1) + quêtes réussies (10/20/30 PI).
// Le plafond empêche le farm par téléporteur sans punir les runs
// profondes : on ne gagne jamais de PI pour des salles non jouées.
// ===========================
function computeRunPi(startFloor, endFloor, endRoom, questPi, adjustment) {
    startFloor = Math.max(1, Math.min(10, parseInt(startFloor) || 1));
    endFloor = Math.max(startFloor, Math.min(10, parseInt(endFloor) || startFloor));
    endRoom = Math.max(0, Math.min(10, parseInt(endRoom) || 0));
    const rooms = (endFloor - startFloor) * 10 + endRoom;
    const depth = 15 * (endFloor - 1) + endRoom;
    const progression = Math.min(depth, 2 * rooms);
    const floor1Bonus = (startFloor === 1 && endFloor === 1) ? Math.ceil(endRoom / 2) : 0;
    const quests = Math.max(0, parseInt(questPi) || 0);
    const adj = parseInt(adjustment) || 0;
    return { rooms, depth, progression, floor1Bonus, quests, adjustment: adj,
             total: Math.max(0, progression + floor1Bonus + quests + adj) };
}

function endRunDefaults() {
    const cur = dungeonRoomById(dungeonMapState.currentRoomId);
    let endFloor = dungeonMapState.currentFloor || 1;
    let endRoom = cur ? cur.level : 0;
    if (endRoom === 0 && endFloor > (hubState.runStartFloor || 1)) { endFloor -= 1; endRoom = 10; }
    return { start: hubState.runStartFloor || 1, endFloor, endRoom };
}

function renderEndRunPanel() {
    const el = document.getElementById('end-run-panel');
    if (!el) return;
    if (hubState.runEnded) {
        const last = (hubState.runHistory || [])[hubState.runHistory.length - 1];
        el.innerHTML = `<div class="text-center py-2">
            <span class="text-xs font-bold text-emerald-300 uppercase tracking-wider">✅ Run terminée et PI versés</span>
            ${last ? `<p class="text-xs text-stone-300 mt-2">${last.outcome} — étage ${last.startFloor} → étage ${last.endFloor}, salle ${last.endRoom} : <strong class="text-amber-300">+${last.total} PI</strong> (progression ${last.progression}${last.floor1Bonus ? `, bonus étage 1 +${last.floor1Bonus}` : ''}, quêtes ${last.quests}${last.adjustment ? `, ajustement MJ ${last.adjustment > 0 ? '+' : ''}${last.adjustment}` : ''})</p>` : ''}
            <p class="text-[11px] text-stone-500 italic mt-1">Générez l'étage de départ de la prochaine run (bouton « Générer l'étage » ci-dessus) pour rouvrir le panneau.</p>
        </div>`;
        return;
    }
    const d = endRunDefaults();
    const quests = getActiveQuests();
    const num = (id, val, min, max) => `<input type="number" id="${id}" value="${val}" min="${min}" max="${max}" onchange="updateEndRunPreview()" class="w-16 bg-infernal-800 border border-infernal-600 rounded px-2 py-1 text-white font-bold text-xs text-center focus:outline-none focus:border-amber-500">`;
    el.innerHTML = `
        <div class="flex flex-wrap items-center gap-4 text-xs">
            <span class="text-amber-400 font-bold"><i class="fa-solid fa-flag-checkered mr-1"></i>Fin de run :</span>
            <label class="text-stone-300">Issue
                <select id="er-outcome" class="bg-infernal-800 border border-infernal-600 rounded px-2 py-1 text-white font-bold text-xs focus:outline-none focus:border-amber-500">
                    <option>Défaite</option><option>Victoire</option><option>Abandon</option>
                </select></label>
            <label class="text-stone-300">Étage de départ ${num('er-start', d.start, 1, 10)}</label>
            <label class="text-stone-300">Dernier étage ${num('er-end-floor', d.endFloor, 1, 10)}</label>
            <label class="text-stone-300">Dernière salle terminée ${num('er-end-room', d.endRoom, 0, 10)}</label>
            <label class="text-stone-300">Ajustement MJ (PI) ${num('er-adjust', 0, -999, 999)}</label>
        </div>
        <div class="mt-3 text-xs">
            <span class="text-stone-400 font-semibold">Quêtes réussies :</span>
            <div class="flex flex-wrap gap-2 mt-1.5">
                ${quests.length ? quests.map(q => `<label class="flex items-center gap-1.5 bg-infernal-800 border border-infernal-700 rounded-lg px-2.5 py-1.5 cursor-pointer text-stone-200"><input type="checkbox" class="er-quest" value="${q.reward}" ${(hubState.completedRunQuests || []).includes(q.id) ? 'checked' : ''} onchange="updateEndRunPreview()"> ${q.name} <span class="text-amber-300 font-bold">+${q.reward} PI</span></label>`).join('') : '<span class="text-stone-500 italic">Aucune quête active.</span>'}
            </div>
        </div>
        <div id="er-preview" class="mt-3 text-xs text-stone-300"></div>
        <button onclick="confirmEndRun()" class="mt-3 bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold transition shadow">Terminer la run et verser les PI</button>
        <span class="text-[11px] text-stone-500 italic ml-2">Verse les PI, enregistre le bilan, puis remet XP, relances, quêtes et loadout à zéro pour la prochaine run.</span>`;
    updateEndRunPreview();
}

function readEndRunInputs() {
    const questPi = [...document.querySelectorAll('.er-quest')].filter(c => c.checked).reduce((a, c) => a + (parseInt(c.value) || 0), 0);
    return {
        outcome: document.getElementById('er-outcome').value,
        start: parseInt(document.getElementById('er-start').value) || 1,
        endFloor: parseInt(document.getElementById('er-end-floor').value) || 1,
        endRoom: parseInt(document.getElementById('er-end-room').value) || 0,
        questPi,
        adjustment: parseInt(document.getElementById('er-adjust').value) || 0
    };
}

function updateEndRunPreview() {
    const el = document.getElementById('er-preview');
    if (!el) return;
    const i = readEndRunInputs();
    const r = computeRunPi(i.start, i.endFloor, i.endRoom, i.questPi, i.adjustment);
    el.innerHTML = `Salles terminées : <strong class="text-white">${r.rooms}</strong> · Progression : <strong class="text-white">${r.progression} PI</strong>${r.progression < r.depth ? ` <span class="text-stone-500">(plafond 2 PI/salle, profondeur brute ${r.depth})</span>` : ''}${r.floor1Bonus ? ` · Bonus étage 1 : <strong class="text-white">+${r.floor1Bonus} PI</strong>` : ''} · Quêtes : <strong class="text-white">${r.quests} PI</strong>${r.adjustment ? ` · Ajustement MJ : <strong class="text-white">${r.adjustment > 0 ? '+' : ''}${r.adjustment} PI</strong>` : ''} · <span class="text-amber-300 font-black">Total : +${r.total} PI</span>`;
}

function confirmEndRun() {
    if (hubState.runEnded) return;
    const i = readEndRunInputs();
    const r = computeRunPi(i.start, i.endFloor, i.endRoom, i.questPi, i.adjustment);
    if (!confirm(`Terminer la run (${i.outcome.toLowerCase()}) et verser ${r.total} PI ?\n\nProgression ${r.progression} + bonus étage 1 ${r.floor1Bonus} + quêtes ${r.quests} + ajustement ${r.adjustment}.\nXP, relances, quêtes et loadout seront remis à zéro.`)) return;
    hubState.coins += r.total;
    hubState.runHistory = hubState.runHistory || [];
    hubState.runHistory.push({ date: new Date().toISOString(), outcome: i.outcome,
        startFloor: i.start, endFloor: i.endFloor, endRoom: i.endRoom,
        progression: r.progression, floor1Bonus: r.floor1Bonus, quests: r.quests,
        adjustment: r.adjustment, total: r.total });
    hubState.runEnded = true;
    hubState.currentLevel = hubState.startLevel || 1;
    hubState.currentXp = 0;
    hubState.rerollsRemaining = { quests: hubState.relaneQuests || 0, loot: hubState.relaneLoot || 0, boss: hubState.relaneBoss || 0 };
    hubState.selectedArtifacts = [];
    hubState.selectedPassives = [];
    hubState.potionsRemaining = hubState.potionsQty || 0;
    mjRollRunQuestsInternal();
    saveHubState();
}

// Les sauvegardes anciennes référencent artefacts/passifs par NOM.
// On les convertit en ids stables (art_001, pas_001...) au chargement,
// pour qu'un renommage futur ne casse plus les sauvegardes.
function migrateNamesToIds() {
    const toIds = (list, catalog) => [...new Set((list || []).map(entry => {
        if (catalog.some(i => i.id === entry)) return entry;
        const found = catalog.find(i => i.name === entry);
        return found ? found.id : entry; // inconnu : conservé tel quel
    }))];
    hubState.foundArtifacts = toIds(hubState.foundArtifacts, window.ALL_ARTIFACTS || []);
    hubState.unlockedArtifacts = toIds(hubState.unlockedArtifacts, window.ALL_ARTIFACTS || []);
    hubState.selectedArtifacts = toIds(hubState.selectedArtifacts, window.ALL_ARTIFACTS || []);
    hubState.foundPassives = toIds(hubState.foundPassives, window.ALL_PASSIVES || []);
    hubState.purchasedPassives = toIds(hubState.purchasedPassives, window.ALL_PASSIVES || []);
    hubState.selectedPassives = toIds(hubState.selectedPassives, window.ALL_PASSIVES || []);
}

function loadState() {
    const saved = localStorage.getItem('infernity_state_v5');
    if (saved) {
        try { hubState = { ...JSON.parse(JSON.stringify(DEFAULT_HUB_STATE)), ...JSON.parse(saved) }; } catch(e) { console.error("Erreur chargement save", e); }
    }
    normalizeGroupXp();
    normalizeRerolls();
    migrateNamesToIds();
    normalizeActiveCompanion();
    cleanLoadout();
    if (!hubState.activeRunQuests || hubState.activeRunQuests.length === 0) {
        mjRollRunQuestsInternal();
    }
    // Persiste l'état chargé/normalisé (et les quêtes tirées au premier
    // lancement) pour qu'un simple rechargement ne les fasse pas changer.
    saveHubState();
}

function saveHubState() {
    localStorage.setItem('infernity_state_v5', JSON.stringify(hubState));
    applyHubStateToDOM();
}

function resetGameDatabase() {
    if (confirm("Voulez-vous vraiment réinitialiser complètement la sauvegarde et la base de données aux valeurs de base ?")) {
        localStorage.removeItem('infernity_state_v5');
        hubState = JSON.parse(JSON.stringify(DEFAULT_HUB_STATE));
        mjUnlocked = false;
        dungeonMapState = {
            currentFloor: 1,
            scoutBonus: 0,
            nodes: [],
            currentRoomId: null,
            visitedPath: [],
            selectedRoomId: null
        };
        localStorage.removeItem('infernity_dungeon_v1');
        mjRollRunQuestsInternal();
        saveHubState();
        alert("La sauvegarde a été réinitialisée avec succès !");
        switchTab('hub');
    }
}

function applyHubStateToDOM() {
    const coinsEl = document.getElementById('global-coins-display');
    if (coinsEl) coinsEl.innerText = hubState.coins;
    const coinsInput = document.getElementById('mj-coins-input');
    if (coinsInput) coinsInput.value = hubState.coins;

    renderHubClientView();
    renderHubMjView();
    renderLoadoutSelectors();
    renderCodex();
    renderCompanions();
    renderUnlockables();
    renderActiveQuests();
    renderUnlockableQuests();
    renderGroupXp();
    renderRerollCounters();
    renderPotionsPanel();
    renderEndRunPanel();
}

function setMjCoinsFromInput() {
    const val = parseInt(document.getElementById('mj-coins-input').value);
    if (!isNaN(val)) { hubState.coins = Math.max(0, val); saveHubState(); }
}

// --- VUE CLIENT HUB ---
function renderHubClientView() {
    const container = document.getElementById('hub-upgrades-grid');
    if (!container) return;
    container.innerHTML = '';
    window.HUB_UPGRADES_CONFIG.forEach(upg => {
        const currentVal = hubState[upg.key];
        const nextVal = currentVal + 1;
        const nextCost = upg.costs[nextVal] ? upg.costs[nextVal] : null;
        const displayVal = upg.labels ? upg.labels[currentVal] : (currentVal + ' ' + upg.unit);

        const card = document.createElement('div');
        card.className = "bg-infernal-900/60 border border-infernal-700 rounded-xl p-4 flex flex-col justify-between";
        card.innerHTML = `
            <div>
                <div class="flex justify-between items-start mb-2">
                    <h3 class="font-bold text-white text-sm">${upg.name}</h3>
                    <span class="text-xs bg-red-900/60 text-red-300 px-2 py-0.5 rounded border border-red-700/50">${displayVal}</span>
                </div>
                <p class="text-xs text-stone-400 mb-3">Amélioration permanente du Hub.</p>
            </div>
            <div class="flex justify-between items-center text-xs pt-2 border-t border-infernal-800">
                <span class="text-stone-400">Coût suivant :</span>
                <span class="font-bold ${nextCost ? 'text-amber-400' : 'text-stone-500'}">${nextCost ? nextCost + ' PI' : 'Max atteint'}</span>
            </div>
        `;
        container.appendChild(card);
    });
}

// --- VUE MJ HUB ---
function renderHubMjView() {
    const container = document.getElementById('mj-hub-controls');
    if (!container) return;
    container.innerHTML = '';
    window.HUB_UPGRADES_CONFIG.forEach(upg => {
        const currentVal = hubState[upg.key];
        const nextCost = upg.costs[currentVal + 1];
        const displayVal = upg.labels ? upg.labels[currentVal] : currentVal;

        const card = document.createElement('div');
        card.className = "bg-infernal-800 border border-infernal-700 rounded-xl p-3 flex flex-col justify-between text-xs";
        card.innerHTML = `
            <div>
                <div class="font-bold text-white mb-1">${upg.name}</div>
                <div class="text-stone-400 mb-2">Valeur actuelle : <span class="text-red-400 font-bold">${displayVal}</span></div>
            </div>
            <div class="flex gap-2">
                <button onclick="mjDecreaseUpgrade('${upg.key}', ${currentVal}, ${upg.min})" class="flex-1 bg-red-950 hover:bg-red-900 text-red-200 py-1.5 rounded font-medium ${currentVal <= upg.min ? 'opacity-50 cursor-not-allowed' : ''}">- (Rembourser)</button>
                <button onclick="mjIncreaseUpgrade('${upg.key}', ${currentVal}, ${upg.max}, ${nextCost})" class="flex-1 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 py-1.5 rounded font-medium ${!nextCost || hubState.coins < nextCost ? 'opacity-50 cursor-not-allowed' : ''}">+ (${nextCost ? nextCost + ' PI' : 'Max'})</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function mjIncreaseUpgrade(key, current, max, cost) {
    if (current >= max || !cost) return;
    if (hubState.coins < cost) { alert("PI insuffisantes !"); return; }
    hubState.coins -= cost; hubState[key] += 1;
    const rt = Object.keys(REROLL_TYPES).find(t => REROLL_TYPES[t].key === key);
    if (rt) { normalizeRerolls(); hubState.rerollsRemaining[rt]++; }
    saveHubState();
}
function mjDecreaseUpgrade(key, current, min) {
    if (current <= min) return;
    const upg = window.HUB_UPGRADES_CONFIG.find(u => u.key === key);
    const refundCost = upg.costs[current];
    if (refundCost) hubState.coins += refundCost;
    hubState[key] -= 1;
    const rt = Object.keys(REROLL_TYPES).find(t => REROLL_TYPES[t].key === key);
    if (rt) { normalizeRerolls(); hubState.rerollsRemaining[rt] = Math.max(0, hubState.rerollsRemaining[rt] - 1); }
    cleanLoadout(); // les limites ont pu baisser (emplacements, budget)
    saveHubState();
}

// --- TIRAGE DES 5 QUÊTES DE RUN ---
function mjRollRunQuestsInternal() {
    const faciles = window.ALL_QUESTS.filter(q => q.diff === 'Facile');
    const moyennes = window.ALL_QUESTS.filter(q => q.diff === 'Moyenne');
    const difficiles = window.ALL_QUESTS.filter(q => q.diff === 'Difficile');
    const qFacile = faciles[Math.floor(Math.random() * faciles.length)];
    const qMoyenne = moyennes[Math.floor(Math.random() * moyennes.length)];
    const qDifficile = difficiles[Math.floor(Math.random() * difficiles.length)];
    const remaining = window.ALL_QUESTS.filter(q => q.id !== qFacile.id && q.id !== qMoyenne.id && q.id !== qDifficile.id);
    remaining.sort(() => Math.random() - 0.5);
    hubState.activeRunQuests = [qFacile, qMoyenne, qDifficile, remaining[0], remaining[1]];
    hubState.completedRunQuests = [];
}
function mjRollRunQuests() {
    mjRollRunQuestsInternal();
    saveHubState();
    alert("Les 5 quêtes de la run ont été tirées avec succès (1 Facile, 1 Moyenne, 1 Difficile + 2 aléatoires) !");
}

// Les quêtes actives peuvent être stockées en objets (tirage MJ) ou en
// ids (ancienne sauvegarde importée) : on résout les deux formes.
function getActiveQuests() {
    return (hubState.activeRunQuests || [])
        .map(q => (q && typeof q === 'object') ? q : (window.ALL_QUESTS || []).find(x => x.id === q))
        .filter(Boolean);
}

function toggleRunQuestCompleted(id) {
    hubState.completedRunQuests = hubState.completedRunQuests || [];
    const idx = hubState.completedRunQuests.indexOf(id);
    if (idx > -1) hubState.completedRunQuests.splice(idx, 1);
    else hubState.completedRunQuests.push(id);
    saveHubState();
}

// --- QUÊTES DE CLASSES & RACES EN COURS ---
function unlockableProgressOf(item) {
    hubState.unlockableProgress = hubState.unlockableProgress || {};
    if (!hubState.unlockableProgress[item.id]) {
        const m = String(item.quest || '').match(/\d+/);
        hubState.unlockableProgress[item.id] = { current: 0, target: m ? parseInt(m[0]) : 1 };
    }
    return hubState.unlockableProgress[item.id];
}
function adjustUnlockableProgress(id, delta) {
    const item = (window.UNLOCKABLE_CLASSES_RACES || []).find(i => i.id === id);
    if (!item) return;
    const prog = unlockableProgressOf(item);
    prog.current = Math.max(0, prog.current + delta);
    saveHubState();
}
function setUnlockableTarget(id, val) {
    const item = (window.UNLOCKABLE_CLASSES_RACES || []).find(i => i.id === id);
    if (!item) return;
    unlockableProgressOf(item).target = Math.max(1, parseInt(val) || 1);
    saveHubState();
}
function completeUnlockableQuest(id) {
    const item = (window.UNLOCKABLE_CLASSES_RACES || []).find(i => i.id === id);
    if (!item) return;
    if (!confirm(`Valider la quête de ${item.name} et débloquer définitivement ?`)) return;
    hubState.unlockedClassesRaces = hubState.unlockedClassesRaces || [];
    if (!hubState.unlockedClassesRaces.includes(id)) hubState.unlockedClassesRaces.push(id);
    hubState.inProgressClassesRaces = (hubState.inProgressClassesRaces || []).filter(x => x !== id);
    saveHubState();
    alert(`${item.name} débloqué définitivement !`);
}
function renderUnlockableQuests() {
    const container = document.getElementById('unlockable-quests-container');
    if (!container) return;
    const inProgress = (hubState.inProgressClassesRaces || [])
        .map(id => (window.UNLOCKABLE_CLASSES_RACES || []).find(i => i.id === id))
        .filter(item => item && !(hubState.unlockedClassesRaces || []).includes(item.id));
    if (!inProgress.length) {
        container.innerHTML = `<div class="text-stone-500 text-xs italic text-center py-4">Aucune quête de classe ou de race en cours. Elles apparaissent ici quand une salle mystère en révèle une (statut « En cours » dans l'onglet Classes & Races).</div>`;
        return;
    }
    container.innerHTML = inProgress.map(item => {
        const prog = unlockableProgressOf(item);
        const pct = Math.min(100, Math.round(100 * prog.current / prog.target));
        const done = prog.current >= prog.target;
        return `<div class="bg-infernal-900/90 border ${done ? 'border-emerald-700/70' : 'border-amber-700/60'} rounded-xl p-4">
            <div class="flex justify-between items-start mb-2">
                <span class="text-sm font-bold text-white">${item.name}</span>
                <span class="text-[10px] px-2 py-0.5 rounded border ${item.type === 'Classe' ? 'bg-purple-950 text-purple-300 border-purple-700' : 'bg-blue-950 text-blue-300 border-blue-700'}">${item.type} — quête en cours ⏳</span>
            </div>
            <p class="text-xs text-stone-300 mb-1"><strong class="text-amber-400">Salle :</strong> ${item.room} · <strong class="text-stone-400">Prérequis :</strong> ${item.prereq}</p>
            <p class="text-xs text-stone-200 italic mb-3">${item.quest}</p>
            <div class="flex items-center gap-2 text-xs">
                <button onclick="adjustUnlockableProgress('${item.id}', -1)" class="bg-infernal-700 hover:bg-infernal-600 text-white w-7 h-7 rounded-lg font-black transition">−</button>
                <div class="flex-1 bg-infernal-950 border border-infernal-700 rounded-full h-3 overflow-hidden"><div class="${done ? 'bg-emerald-500' : 'bg-amber-500'} h-full transition-all" style="width:${pct}%"></div></div>
                <button onclick="adjustUnlockableProgress('${item.id}', 1)" class="bg-infernal-700 hover:bg-infernal-600 text-white w-7 h-7 rounded-lg font-black transition">+</button>
                <span class="text-stone-200 font-bold whitespace-nowrap">${prog.current} / <input type="number" value="${prog.target}" min="1" onchange="setUnlockableTarget('${item.id}', this.value)" class="w-12 bg-infernal-800 border border-infernal-600 rounded px-1 py-0.5 text-white text-center font-bold focus:outline-none focus:border-amber-500"></span>
                <button onclick="completeUnlockableQuest('${item.id}')" class="${done ? 'bg-emerald-700 hover:bg-emerald-600' : 'bg-infernal-700 hover:bg-infernal-600'} text-white px-3 py-1.5 rounded-lg font-bold transition whitespace-nowrap">Valider le déblocage</button>
            </div>
        </div>`;
    }).join('');
}

function renderActiveQuests() {
    const container = document.getElementById('active-quests-container');
    if (!container) return;
    container.innerHTML = '';
    const quests = getActiveQuests();
    if (quests.length === 0) {
        container.innerHTML = `<div class="text-stone-500 text-xs italic text-center py-6 col-span-2">Aucune quête active pour cette run. Le MJ doit en effectuer le tirage depuis ses outils.</div>`;
        return;
    }
    quests.forEach(q => {
        const card = document.createElement('div');
        card.className = "bg-infernal-900/90 border border-infernal-700 rounded-xl p-4 flex flex-col justify-between";
        card.innerHTML = `
            <div>
                <div class="flex justify-between items-start mb-2">
                    <span class="text-xs font-mono text-amber-400 font-bold">${q.id} — ${q.name}</span>
                    <span class="text-[10px] bg-amber-950 text-amber-300 px-2 py-0.5 rounded border border-amber-700/50">+${q.reward} PI</span>
                </div>
                <p class="text-xs text-stone-300 mb-3">${q.desc}</p>
            </div>
            <div class="flex justify-between items-center text-[11px] text-stone-500 pt-2 border-t border-infernal-800">
                <span>Type : ${q.type} · <span class="text-red-400 font-bold">Difficulté : ${q.diff}</span></span>
                ${(hubState.completedRunQuests || []).includes(q.id)
                    ? `<button onclick="toggleRunQuestCompleted('${q.id}')" class="bg-emerald-800 hover:bg-emerald-700 text-emerald-100 px-2.5 py-1 rounded-lg font-bold transition">✅ Réussie (annuler)</button>`
                    : `<button onclick="toggleRunQuestCompleted('${q.id}')" class="bg-infernal-700 hover:bg-emerald-800 text-stone-200 px-2.5 py-1 rounded-lg font-bold transition">Valider la quête</button>`}
            </div>
        `;
        container.appendChild(card);
    });
    const btnContainer = document.getElementById('mj-quest-draw-btn-container');
    if (btnContainer) btnContainer.innerHTML = mjUnlocked ? `<button onclick="mjRollRunQuests()" class="bg-amber-700 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow transition flex items-center gap-1.5"><i class="fa-solid fa-dice"></i> Retirer les 5 quêtes</button>` : '';
}

// --- COMPAGNONS ---
function renderCompanions() {
    const container = document.getElementById('companions-grid');
    if (!container) return;
    container.innerHTML = '';
    const compCosts = { 2: 25, 3: 50, 4: 85, 5: 125 };
    window.COMPANIONS_DATA.forEach(comp => {
        const isDiscovered = hubState.discoveredCompanions.includes(comp.id);
        const lvl = hubState.companions[comp.id] || 1;
        const nextCost = compCosts[lvl + 1];
        const card = document.createElement('div');
        card.className = `border rounded-xl p-5 flex flex-col justify-between ${isDiscovered ? 'bg-infernal-900 border-infernal-700' : 'bg-infernal-900/40 border-infernal-800'}`;
        if (!isDiscovered && !mjUnlocked) {
            card.innerHTML = `<div><div class="flex justify-between items-start mb-2"><h3 class="font-bold text-stone-500 text-base">??? (Compagnon Inconnu)</h3></div><p class="text-xs text-stone-600 italic mb-4">Ce compagnon n'a pas encore été découvert au cours d'une run.</p></div><div class="text-[11px] text-stone-600 pt-2 border-t border-infernal-800">Statut : Non rencontré</div>`;
        } else {
            card.innerHTML = `<div><div class="flex justify-between items-start mb-2"><h3 class="font-bold text-white text-base">${comp.name}</h3><span class="text-xs bg-amber-950 text-amber-300 px-2 py-0.5 rounded border border-amber-700/50">${isDiscovered ? 'Camp Niv. ' + lvl : 'Bloqué (Non découvert)'}</span></div>${isDiscovered && hubState.activeCompanion === comp.id ? '<span class="inline-block text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-700/50 font-bold mb-2">⭐ Compagnon de la run</span>' : ''}<p class="text-xs text-stone-300 mb-4">${comp.desc}</p>${isDiscovered ? `<div class="mb-3"><button onclick="setActiveCompanion('${comp.id}')" class="px-2.5 py-1 rounded text-[11px] font-bold transition ${hubState.activeCompanion === comp.id ? 'bg-emerald-900 hover:bg-emerald-800 text-emerald-100' : 'bg-infernal-700 hover:bg-infernal-600 text-stone-200'}">${hubState.activeCompanion === comp.id ? '⭐ Part avec l\'équipe (cliquer pour retirer)' : 'Partir avec'}</button></div>` + companionActionHtml(comp.id, lvl) : ''}</div><div class="pt-3 border-t border-infernal-800 flex justify-between items-center text-xs"><span class="text-stone-400">${isDiscovered ? 'Amélioration camp : <strong class="text-amber-400">' + (nextCost ? nextCost + ' PI' : 'Max') + '</strong>' : 'En attente de découverte'}</span>${mjUnlocked ? `<div class="flex gap-2 items-center"><button onclick="mjToggleCompanion('${comp.id}')" class="px-2 py-1 rounded text-[10px] font-bold ${isDiscovered ? 'bg-amber-900 text-amber-200' : 'bg-emerald-900 text-emerald-200'}">${isDiscovered ? 'Masquer' : 'Découvrir'}</button>${isDiscovered ? `<button onclick="mjUpdateCompanion('${comp.id}', -1)" class="bg-red-950 text-red-200 px-2 py-1 rounded ${lvl <= 1 ? 'opacity-50' : ''}">-</button><button onclick="mjUpdateCompanion('${comp.id}', 1)" class="bg-emerald-950 text-emerald-300 px-2 py-1 rounded ${!nextCost || hubState.coins < nextCost ? 'opacity-50' : ''}">+</button>` : ''}</div>` : '<span class="text-stone-500 italic">Vue Joueur</span>'}</div>`;
        }
        container.appendChild(card);
    });
}
function mjToggleCompanion(id) {
    const idx = hubState.discoveredCompanions.indexOf(id);
    if (idx > -1) { hubState.discoveredCompanions.splice(idx, 1); if (hubState.activeCompanion === id) hubState.activeCompanion = null; }
    else hubState.discoveredCompanions.push(id);
    saveHubState();
}
// Un seul compagnon part à l'aventure : ses effets seuls s'appliquent.
// Le MJ peut changer de compagnon actif à tout moment (garde-fou, pas de blocage).
function isCompanionActive(id) {
    return hubState.activeCompanion === id && (hubState.discoveredCompanions || []).includes(id);
}
function setActiveCompanion(id) {
    if (!(hubState.discoveredCompanions || []).includes(id)) return;
    hubState.activeCompanion = hubState.activeCompanion === id ? null : id;
    saveHubState();
}
function normalizeActiveCompanion() {
    if (!hubState.activeCompanion || !(hubState.discoveredCompanions || []).includes(hubState.activeCompanion)) hubState.activeCompanion = null;
}
function mjUpdateCompanion(id, delta) {
    let lvl = hubState.companions[id] || 1;
    const compCosts = { 2: 25, 3: 50, 4: 85, 5: 125 };
    if (delta > 0 && lvl < 5) { const cost = compCosts[lvl + 1]; if (hubState.coins < cost) { alert("PI insuffisantes !"); return; } hubState.coins -= cost; hubState.companions[id] = lvl + 1; }
    else if (delta < 0 && lvl > 1) { hubState.coins += compCosts[lvl]; hubState.companions[id] = lvl - 1; }
    saveHubState();
}

// --- CODEX ---
function renderCodex() {
    const type = document.getElementById('codex-type-filter').value;
    const rarity = document.getElementById('codex-rarity-filter').value;
    const container = document.getElementById('codex-container');
    if (!container) return;
    container.innerHTML = '';
    const list = type === 'artifacts' ? window.ALL_ARTIFACTS : window.ALL_PASSIVES;
    const filtered = list.filter(item => rarity === 'all' || item.rarity === rarity);
    filtered.forEach(item => {
        const isArtifact = type === 'artifacts';
        const isFound = isArtifact ? hubState.foundArtifacts.includes(item.id) : hubState.foundPassives.includes(item.id);
        const isUnlocked = isArtifact ? hubState.unlockedArtifacts.includes(item.id) : hubState.purchasedPassives.includes(item.id);
        const card = document.createElement('div');
        card.className = `border rounded-xl p-4 flex flex-col justify-between ${isFound || isUnlocked ? 'bg-infernal-900/90 border-infernal-700' : 'bg-infernal-900/40 border-infernal-800 opacity-75'}`;
        if (!isFound && !isUnlocked && !mjUnlocked) {
            card.innerHTML = `<div><div class="flex justify-between items-start mb-2"><h4 class="font-bold text-stone-500 text-sm">??? (Inconnu)</h4><span class="text-[10px] px-2 py-0.5 rounded border ${badgeStyle(item.rarity)}">${item.rarity}</span></div><p class="text-xs text-stone-600 italic mb-3">Jamais découvert au cours des expéditions.</p></div><div class="text-[11px] text-stone-600 pt-2 border-t border-infernal-800">Statut : Bloqué (???)</div>`;
        } else {
            const costDisplay = isArtifact ? 'Artefact' : `Coût : <strong class="text-amber-400">${item.unlockCost} PI</strong> <span class="text-stone-500">(Budget ${item.cost} pt${item.cost>1?'s':''})</span>`;
            card.innerHTML = `<div><div class="flex justify-between items-start mb-2"><h4 class="font-bold text-white text-sm">${item.name}</h4><span class="text-[10px] px-2 py-0.5 rounded border ${badgeStyle(item.rarity)}">${item.rarity}</span></div><p class="text-xs text-stone-300 mb-3">${item.slot ? `<span class="text-amber-300 font-semibold">${item.slot}</span> — ` : ''}${item.effect}</p></div><div class="pt-2 border-t border-infernal-800 flex justify-between items-center text-[11px]"><span class="text-stone-400">${costDisplay}</span>${mjUnlocked ? renderMjCodexAction(item, isArtifact, isFound, isUnlocked) : renderClientCodexStatus(isArtifact, isFound, isUnlocked)}</div>`;
        }
        container.appendChild(card);
    });
}
function renderClientCodexStatus(isArtifact, isFound, isUnlocked) {
    if (isArtifact) { if (isUnlocked) return `<span class="text-emerald-400 font-bold">Débloqué (Sacrifié)</span>`; if (isFound) return `<span class="text-amber-400 font-medium">Trouvé en run (Non sacrifié)</span>`; }
    else { if (isUnlocked) return `<span class="text-emerald-400 font-bold">Acheté Hub</span>`; if (isFound) return `<span class="text-amber-400 font-medium">Découvert (Non acheté)</span>`; }
    return `<span class="text-stone-500">Inconnu</span>`;
}
function renderMjCodexAction(item, isArtifact, isFound, isUnlocked) {
    if (isArtifact) return `<div class="flex gap-1 items-center"><button onclick="mjToggleFoundArtifact('${item.id}')" class="px-2 py-1 rounded text-[10px] font-bold ${isFound ? 'bg-amber-900 text-amber-200' : 'bg-stone-700 text-stone-300'}">${isFound ? 'Trouvé ✅' : 'Marquer Trouvé'}</button><button onclick="mjToggleArtifact('${item.id}')" class="px-2 py-1 rounded text-[10px] font-bold ${isUnlocked ? 'bg-emerald-900 text-emerald-200' : 'bg-stone-800 text-stone-400'}">${isUnlocked ? 'Sacrifié (Débloqué) ✅' : 'Valider Sacrifice'}</button></div>`;
    else return `<div class="flex gap-1 items-center"><button onclick="mjToggleFoundPassive('${item.id}')" class="px-2 py-1 rounded text-[10px] font-bold ${isFound ? 'bg-amber-900 text-amber-200' : 'bg-stone-700 text-stone-300'}">${isFound ? 'Découvert ✅' : 'Marquer Découvert'}</button><button onclick="mjBuyPassive('${item.id}', ${item.unlockCost})" class="px-2 py-1 rounded text-[10px] font-bold ${isUnlocked ? 'bg-emerald-900 text-emerald-200' : 'bg-stone-800 text-stone-400'}">${isUnlocked ? 'Acheté Hub ✅' : 'Acheter (' + item.unlockCost + ' PI)'}</button></div>`;
}
function mjToggleFoundArtifact(id) { const i = hubState.foundArtifacts.indexOf(id); if (i > -1) hubState.foundArtifacts.splice(i, 1); else hubState.foundArtifacts.push(id); saveHubState(); }
function mjToggleArtifact(id) { const i = hubState.unlockedArtifacts.indexOf(id); if (i > -1) hubState.unlockedArtifacts.splice(i, 1); else { hubState.unlockedArtifacts.push(id); if (!hubState.foundArtifacts.includes(id)) hubState.foundArtifacts.push(id); } saveHubState(); }
function mjToggleFoundPassive(id) { const i = hubState.foundPassives.indexOf(id); if (i > -1) hubState.foundPassives.splice(i, 1); else hubState.foundPassives.push(id); saveHubState(); }
function mjBuyPassive(id, cost) { const i = hubState.purchasedPassives.indexOf(id); if (i > -1) { hubState.coins += cost; hubState.purchasedPassives.splice(i, 1); } else { if (hubState.coins < cost) { alert("PI insuffisantes !"); return; } hubState.coins -= cost; hubState.purchasedPassives.push(id); if (!hubState.foundPassives.includes(id)) hubState.foundPassives.push(id); } saveHubState(); }

// --- SIMULATEUR DE LOADOUT ---
function renderLoadoutSelectors() {
    const artContainer = document.getElementById('loadout-artifacts-list');
    if (!artContainer) return;
    artContainer.innerHTML = '';
    const availableArts = window.ALL_ARTIFACTS.filter(a => hubState.unlockedArtifacts.includes(a.id));
    if (availableArts.length === 0) artContainer.innerHTML = `<div class="text-stone-500 text-xs italic text-center py-2">Aucun artefact débloqué par sacrifice permanent.</div>`;
    else availableArts.forEach(art => { const sel = hubState.selectedArtifacts.includes(art.id); const div = document.createElement('div'); div.className = `p-2.5 rounded-lg border flex justify-between items-center text-xs ${sel ? 'bg-infernal-700/60 border-purple-500/50 text-white' : 'bg-infernal-900 border-infernal-700 text-stone-400'}`; div.innerHTML = `<div><span class="font-bold">${art.name}</span> <span class="text-[10px] text-purple-300">(${art.rarity}${art.slot ? ' · ' + art.slot : ''})</span><p class="text-[11px] text-stone-300 mt-0.5">${art.effect}</p></div><button onclick="toggleArtifact('${art.id}')" class="px-2.5 py-1 rounded text-xs font-semibold ${sel ? 'bg-red-900 hover:bg-red-800 text-white' : 'bg-infernal-600 hover:bg-infernal-500 text-stone-200'}">${sel ? 'Retirer' : 'Équiper'}</button>`; artContainer.appendChild(div); });
    document.getElementById('selected-artifacts-count').innerText = hubState.selectedArtifacts.length;
    document.getElementById('max-artifact-slots-label').innerText = hubState.artifactSlots;

    const passContainer = document.getElementById('loadout-passives-list');
    passContainer.innerHTML = '';
    let currentCost = 0; hubState.selectedPassives.forEach(n => { const p = window.ALL_PASSIVES.find(i => i.id === n); if (p) currentCost += p.cost; });
    const availablePassives = window.ALL_PASSIVES.filter(p => hubState.purchasedPassives.includes(p.id));
    if (availablePassives.length === 0) passContainer.innerHTML = `<div class="text-stone-500 text-xs italic text-center py-2">Aucun passif acheté définitivement au Hub.</div>`;
    else availablePassives.forEach(pas => { const sel = hubState.selectedPassives.includes(pas.id); const div = document.createElement('div'); div.className = `p-2.5 rounded-lg border flex justify-between items-center text-xs ${sel ? 'bg-infernal-700/60 border-blue-500/50 text-white' : 'bg-infernal-900 border-infernal-700 text-stone-400'}`; div.innerHTML = `<div><span class="font-bold">${pas.name}</span> <span class="text-[10px] text-blue-300">(${pas.rarity} - ${pas.cost} pt${pas.cost>1?'s':''})</span><p class="text-[11px] text-stone-300 mt-0.5">${pas.effect}</p></div><button onclick="togglePassive('${pas.id}', ${pas.cost})" class="px-2.5 py-1 rounded text-xs font-semibold ${sel ? 'bg-red-900 hover:bg-red-800 text-white' : 'bg-infernal-600 hover:bg-infernal-500 text-stone-200'}">${sel ? 'Retirer' : 'Activer'}</button>`; passContainer.appendChild(div); });
    document.getElementById('selected-passives-cost').innerText = currentCost;
    document.getElementById('max-passive-budget-label').innerText = hubState.passiveBudget;
}
function toggleArtifact(id) { const i = hubState.selectedArtifacts.indexOf(id); if (i > -1) hubState.selectedArtifacts.splice(i, 1); else { if (hubState.selectedArtifacts.length >= hubState.artifactSlots) { alert(`Limite atteinte ! Votre Hub autorise seulement ${hubState.artifactSlots} emplacement(s).`); return; } hubState.selectedArtifacts.push(id); } saveHubState(); }
function togglePassive(id, cost) { const i = hubState.selectedPassives.indexOf(id); if (i > -1) hubState.selectedPassives.splice(i, 1); else { let cc = 0; hubState.selectedPassives.forEach(n => { const p = window.ALL_PASSIVES.find(i => i.id === n); if (p) cc += p.cost; }); if (cc + cost > hubState.passiveBudget) { alert(`Budget insuffisant ! Votre budget de passifs est de ${hubState.passiveBudget} points.`); return; } hubState.selectedPassives.push(id); } saveHubState(); }

// --- NAVIGATION & AUTH MJ ---
function switchTab(tabId) {
    if (tabId === 'mj' && !mjUnlocked) { document.getElementById('mj-auth-modal').classList.remove('hidden'); return; }
    ['hub','dungeon','loot','codex','companions','unlockables','quests','xp','mj'].forEach(id => { const el = document.getElementById(`tab-${id}`); const btn = document.getElementById(`btn-${id}`); if (el) el.classList.add('hidden'); if (btn) { btn.classList.remove('bg-red-800','text-white','shadow'); btn.classList.add('text-stone-400','hover:text-white','hover:bg-infernal-700'); } });
    const targetTab = document.getElementById(`tab-${tabId}`); const targetBtn = document.getElementById(`btn-${tabId}`);
    if (targetTab) { targetTab.classList.remove('hidden'); void targetTab.offsetWidth; }
    if (targetBtn) { targetBtn.classList.add('bg-red-800','text-white','shadow'); targetBtn.classList.remove('text-stone-400','hover:text-white','hover:bg-infernal-700'); }
    if (tabId === 'xp') renderGroupXp();
    if (tabId === 'dungeon') renderPlayerDungeonMap();
}
function verifyMjPin(e) {
    e.preventDefault();
    const pin = document.getElementById('mj-pin-input').value;
    if (pin === "3005") {
        mjUnlocked = true;
        document.getElementById('mj-auth-modal').classList.add('hidden');
        document.getElementById('mj-lock-icon').innerHTML = '<i class="fa-solid fa-unlock text-emerald-400"></i>';
        switchTab('mj');
        saveHubState();
    } else {
        document.getElementById('mj-auth-error').classList.remove('hidden');
    }
}
function closeMjAuth() { document.getElementById('mj-auth-modal').classList.add('hidden'); }
function lockMj() {
    mjUnlocked = false;
    document.getElementById('mj-lock-icon').innerHTML = '<i class="fa-solid fa-lock"></i>';
    switchTab('hub');
    saveHubState();
}

// --- EXPORT / IMPORT ---
function exportSave() { const s = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(buildExportData(), null, 2)); const a = document.createElement('a'); a.href = s; a.download = "infernity_save.json"; document.body.appendChild(a); a.click(); a.remove(); }
function importSave(e) {
    const fr = new FileReader();
    if (!e.target.files[0]) return;
    fr.readAsText(e.target.files[0], "UTF-8");
    fr.onload = (ev) => {
        let data;
        try { data = JSON.parse(ev.target.result); }
        catch (err) { alert("Import refusé : le fichier n'est pas du JSON valide. L'état actuel est inchangé."); return; }
        const result = applyImportedSave(data);
        if (!result.ok) { alert("Import refusé : " + result.error + " L'état actuel est inchangé."); return; }
        alert("Sauvegarde importée !" + (result.dungeonRestored ? " Le donjon en cours a été restauré." : "") + (result.cleaned.length ? " Loadout nettoyé : " + result.cleaned.join(', ') + "." : ""));
    };
}

// --- DONJON : GÉNÉRATION PAR NŒUDS & CARTE (style Slay the Spire) ---
// Modèle du wiki (Génération des parcours / Types de salles) :
// - Nœud 0 : Sanctuaire (repos long), relié à toutes les salles du nœud 1.
// - Nœuds 1 à 9 : 1 à 4 salles chacun, 1 à 3 connexions sortantes par salle
//   vers le nœud immédiatement suivant, au moins 1 connexion entrante par salle.
// - Nœud 10 : boss unique, convergence de toutes les salles du nœud 9.
// Le choix d'une salle détermine donc les salles accessibles ensuite.

const DUNGEON_STORAGE_KEY = 'infernity_dungeon_v1';
const DUNGEON_BASE_VISION = 2; // nœuds révélés par défaut, l'Éclaireur s'ajoute par-dessus

// Poids officiels du wiki (total 35) : combat 77,1 %, la résurrection vaut 0,5.
const DUNGEON_ROOM_WEIGHTS = [
    { type: 'Combat (Facile)', weight: 9 },
    { type: 'Combat (Moyen)', weight: 9 },
    { type: 'Combat (Difficile)', weight: 9 },
    { type: 'Défi', weight: 2.5 },
    { type: 'Repos', weight: 2 },
    { type: "Sacrifice d'artefact", weight: 1.5 },
    { type: 'Mystère', weight: 1.5 },
    { type: 'Résurrection', weight: 0.5 }
];

const DUNGEON_TYPE_META = {
    'Sanctuaire':            { icon: 'fa-landmark',      color: '#60a5fa', label: 'Sanctuaire' },
    'Combat (Facile)':       { icon: 'fa-skull',         color: '#f87171', label: 'Combat facile' },
    'Combat (Moyen)':        { icon: 'fa-skull',         color: '#ef4444', label: 'Combat moyen' },
    'Combat (Difficile)':    { icon: 'fa-skull-crossbones', color: '#dc2626', label: 'Combat difficile' },
    'Défi':                  { icon: 'fa-puzzle-piece',  color: '#f59e0b', label: 'Défi' },
    'Repos':                 { icon: 'fa-campground',    color: '#34d399', label: 'Repos' },
    "Sacrifice d'artefact":  { icon: 'fa-gem',           color: '#c084fc', label: 'Sacrifice' },
    'Mystère':               { icon: 'fa-eye',           color: '#a78bfa', label: 'Mystère' },
    'Résurrection':          { icon: 'fa-heart-pulse',   color: '#fb7185', label: 'Résurrection' },
    'Boss':                  { icon: 'fa-crown',         color: '#fbbf24', label: "Boss d'étage" },
    'Inconnu':               { icon: 'fa-question',      color: '#78716c', label: 'Inconnu' }
};

function pickDungeonRoomType() {
    const total = DUNGEON_ROOM_WEIGHTS.reduce((s, r) => s + r.weight, 0);
    let roll = Math.random() * total;
    for (const r of DUNGEON_ROOM_WEIGHTS) { roll -= r.weight; if (roll <= 0) return r.type; }
    return DUNGEON_ROOM_WEIGHTS[0].type;
}

// Modificateurs de salle : visibles sur la carte dès la révélation, pour que
// le choix du chemin soit éclairé. Jamais deux de la même famille, immunité
// réservée aux combats difficiles, aucun modificateur sur le boss.
function modifierTier(floor) { return floor <= 3 ? 0 : (floor <= 7 ? 1 : 2); }

function rollOneModifier(difficulty, excludedFamilies) {
    const pool = window.ROOM_MODIFIERS.filter(m =>
        !excludedFamilies.includes(m.family) && (!m.difficileOnly || difficulty === 'Difficile'));
    const m = pool[Math.floor(Math.random() * pool.length)];
    const rolled = { id: m.id };
    if (m.element) rolled.element = window.MODIFIER_ELEMENTS[Math.floor(Math.random() * window.MODIFIER_ELEMENTS.length)];
    return rolled;
}

function rollRoomModifiers(difficulty) {
    const chances = window.MODIFIER_CHANCES[difficulty];
    if (!chances || Math.random() >= chances.first) return [];
    const first = rollOneModifier(difficulty, []);
    const modifiers = [first];
    if (Math.random() < chances.second) {
        const firstDef = window.ROOM_MODIFIERS.find(m => m.id === first.id);
        modifiers.push(rollOneModifier(difficulty, [firstDef.family]));
    }
    return modifiers;
}

function modifierDisplay(modifier, floor) {
    const def = window.ROOM_MODIFIERS.find(m => m.id === modifier.id);
    if (!def) return { name: modifier.id, desc: '', icon: 'fa-triangle-exclamation' };
    let desc = def.desc;
    if (def.values) desc = desc.replace('{v}', def.values[modifierTier(floor)]);
    if (modifier.element) desc = desc.replace('{element}', modifier.element);
    return { name: def.name + (modifier.element ? ' (' + modifier.element + ')' : ''), desc, icon: def.icon };
}

function drawDungeonRoomContent(type, floor, playerCount, usedCombats) {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    if (type.startsWith('Combat')) {
        const d = type.includes('Facile') ? 'Facile' : (type.includes('Moyen') ? 'Moyen' : 'Difficile');
        // Tirage sans remise dans l'étage : on épuise les compositions de la
        // case avant d'en réutiliser une, pour éviter les doublons sur la carte.
        const pool = window.CATALOG_COMBATS_BY_FLOOR[floor][d];
        let available = usedCombats ? pool.filter(c => !usedCombats[d].has(c)) : pool;
        if (!available.length) { usedCombats[d].clear(); available = pool; }
        const base = pick(available);
        if (usedCombats) usedCombats[d].add(base);
        // Renforts selon le nombre de joueurs (catalogue calibré pour 3,
        // minimum) : +1 renfort par joueur supplémentaire, intégré à la
        // composition générée pour ne rien avoir à adapter à la table.
        const extra = Math.max(0, (playerCount || 3) - 3);
        if (!extra) return { category: 'Combat', modifiers: rollRoomModifiers(d), desc: `Combat ${d} : ${base}` };
        const renfort = window.COMBAT_REINFORCEMENTS[floor][d];
        const baseXp = parseInt((base.match(/(\d+) XP/) || [0, 0])[1]);
        const totalXp = baseXp + extra * renfort.xp;
        const baseText = base.replace(/\s*\(\d+ XP[^)]*\)/, '');
        const renfortText = extra > 1 ? `${extra} \u00d7 (${renfort.text})` : renfort.text;
        return { category: 'Combat', modifiers: rollRoomModifiers(d), desc: `Combat ${d} (${playerCount} joueurs) : ${baseText}, renfort : ${renfortText} (${totalXp} XP)` };
    }
    if (type === 'Défi') {
        // Tirage filtré par la fourchette d'étages du défi, sans remise
        // dans l'étage généré (comme les combats).
        const eligible = window.CATALOG_DEFIS.filter(d => floor >= d.min && floor <= d.max);
        let available = usedCombats ? eligible.filter(d => !usedCombats.defis.has(d.text)) : eligible;
        if (!available.length) { if (usedCombats) usedCombats.defis.clear(); available = eligible; }
        const defi = pick(available);
        if (usedCombats) usedCombats.defis.add(defi.text);
        return { category: 'Défi', desc: defi.text };
    }
    if (type === 'Mystère') return { category: 'Mystère', desc: pick(window.CATALOG_MYSTERES) };
    if (type === "Sacrifice d'artefact") return { category: 'Spécial', desc: window.CATALOG_SPECIALES[0] };
    if (type === 'Résurrection') return { category: 'Spécial', desc: window.CATALOG_SPECIALES[1] };
    return { category: 'Spécial', desc: window.CATALOG_SPECIALES[3] }; // Repos
}

// Nombre de salles d'un nœud : 1 à 4, biaisé vers 2-3 pour de vrais choix,
// plafonné par ce que le nœud précédent peut alimenter (3 sorties max/salle).
function rollDungeonRoomCount(prevCount) {
    const max = prevCount ? Math.min(4, prevCount * 3) : 4;
    const weights = [0.10, 0.32, 0.36, 0.22]; // 1, 2, 3, 4 salles
    let roll = Math.random();
    for (let n = 1; n <= 4; n++) { roll -= weights[n - 1]; if (roll <= 0) return Math.min(n, max); }
    return Math.min(3, max);
}

function dungeonRoomPosition(level, index, count) {
    return {
        x: 72 + level * 108,
        y: 232 + (index - (count - 1) / 2) * 106
    };
}

// Relie deux couches successives : chaque salle d'arrivée reçoit au moins une
// connexion, chaque salle de départ en émet 1 à 3, en privilégiant les salles
// proches verticalement pour garder une carte lisible (peu de croisements).
function connectDungeonLayers(fromRooms, toRooms) {
    const pos = (i, n) => (n === 1 ? 0.5 : i / (n - 1));
    const edges = new Map(fromRooms.map(r => [r.id, new Set()]));
    const byDistance = (i, rooms) => rooms
        .map((r, j) => ({ r, d: Math.abs(pos(i, fromRooms.length) - pos(j, rooms.length)) }))
        .sort((a, b) => a.d - b.d);

    // 1) Un parent principal par salle d'arrivée (le plus proche, avec un peu de hasard)
    toRooms.forEach((room, j) => {
        const candidates = fromRooms
            .map((r, i) => ({ r, d: Math.abs(pos(i, fromRooms.length) - pos(j, toRooms.length)) + Math.random() * 0.35 }))
            .sort((a, b) => a.d - b.d);
        edges.get(candidates[0].r.id).add(room.id);
    });
    // 2) Chaque salle de départ émet au moins une connexion, parfois 2 ou 3
    fromRooms.forEach((room, i) => {
        const out = edges.get(room.id);
        const nearest = byDistance(i, toRooms).map(c => c.r);
        if (out.size === 0) out.add(nearest[0].id);
        while (out.size < Math.min(3, toRooms.length) && Math.random() < (out.size === 1 ? 0.5 : 0.18)) {
            const pool = nearest.filter(r => !out.has(r.id)).slice(0, 2);
            if (!pool.length) break;
            out.add(pool[Math.floor(Math.random() * pool.length)].id);
        }
        room.edges = [...out];
    });
}

function generateDungeonFloor(floor, playerCount) {
    const nodes = [];
    // Nœud 0 : Sanctuaire
    const sanctuary = {
        id: 'n0_sanctuaire', type: 'Sanctuaire', category: 'Spécial',
        desc: window.CATALOG_SPECIALES[2], edges: [],
        ...dungeonRoomPosition(0, 0, 1)
    };
    nodes.push({ level: 0, rooms: [sanctuary] });

    let prevRooms = null;
    const usedCombats = { 'Facile': new Set(), 'Moyen': new Set(), 'Difficile': new Set(), defis: new Set() };
    for (let level = 1; level <= 9; level++) {
        const count = rollDungeonRoomCount(prevRooms ? prevRooms.length : 0);
        const rooms = [];
        for (let i = 0; i < count; i++) {
            const type = pickDungeonRoomType();
            rooms.push({
                id: `n${level}_r${i}`, type, edges: [],
                ...drawDungeonRoomContent(type, floor, playerCount, usedCombats),
                ...dungeonRoomPosition(level, i, count)
            });
        }
        if (prevRooms) connectDungeonLayers(prevRooms, rooms);
        nodes.push({ level, rooms });
        prevRooms = rooms;
    }
    // Nœud 10 : boss, convergence obligatoire
    const bossName = window.FLOOR_BOSSES[floor] || 'Boss Suprême';
    const boss = {
        id: 'n10_boss', type: 'Boss', category: 'Boss', desc: bossName, edges: [],
        ...dungeonRoomPosition(10, 0, 1)
    };
    nodes.push({ level: 10, rooms: [boss] });

    sanctuary.edges = nodes[1].rooms.map(r => r.id);
    prevRooms.forEach(r => { r.edges = [boss.id]; });
    return nodes;
}

function dungeonRoomById(id) {
    for (const node of dungeonMapState.nodes) {
        const room = node.rooms.find(r => r.id === id);
        if (room) return { room, level: node.level };
    }
    return null;
}

function dungeonCurrentLevel() {
    const cur = dungeonRoomById(dungeonMapState.currentRoomId);
    return cur ? cur.level : 0;
}

function dungeonReachableIds() {
    const cur = dungeonRoomById(dungeonMapState.currentRoomId);
    return cur ? cur.room.edges : [];
}

function saveDungeonState() {
    try { localStorage.setItem(DUNGEON_STORAGE_KEY, JSON.stringify(dungeonMapState)); } catch (e) { /* stockage indisponible */ }
}

function loadDungeonState() {
    try {
        const saved = JSON.parse(localStorage.getItem(DUNGEON_STORAGE_KEY) || 'null');
        if (saved && Array.isArray(saved.nodes) && saved.nodes.length) {
            // Migration : scoutVisibleNodes (vision totale) -> scoutBonus (bonus Éclaireur)
            if (saved.scoutBonus === undefined) {
                saved.scoutBonus = Math.max(0, Math.min(5, (saved.scoutVisibleNodes || 1) - DUNGEON_BASE_VISION));
                delete saved.scoutVisibleNodes;
            }
            dungeonMapState = saved;
        }
    } catch (e) { /* carte illisible : on repart sans parcours */ }
}

function generateDungeon() {
    const floor = parseInt(document.getElementById('dungeon-floor').value);
    const playerSelect = document.getElementById('dungeon-players');
    const playerCount = playerSelect ? Math.max(3, parseInt(playerSelect.value) || 3) : 3;
    if (floor > (hubState.teleporterMax || 1) && !confirm(`Le téléporteur du hub ne va que jusqu'à l'étage ${hubState.teleporterMax || 1}. Générer quand même l'étage ${floor} ? (override MJ)`)) return;
    if (hubState.runEnded) { hubState.runEnded = false; hubState.runStartFloor = floor; hubState.potionsRemaining = hubState.potionsQty || 0; saveHubState(); }
    dungeonMapState = {
        currentFloor: floor,
        scoutBonus: isCompanionActive('scout') ? (hubState.companions.scout || 1) : 0, // Bawky seulement s'il est le compagnon de la run (le MJ peut ajuster ensuite sur la carte)
        playerCount,
        nodes: generateDungeonFloor(floor, playerCount),
        currentRoomId: 'n0_sanctuaire',
        visitedPath: ['n0_sanctuaire'],
        selectedRoomId: null
    };
    saveDungeonState();
    renderDungeonMjSummary();
    renderPlayerDungeonMap();
    switchTab('dungeon');
}

// Résumé affiché dans les outils MJ après génération (le détail se lit sur la carte)
function renderDungeonMjSummary() {
    const out = document.getElementById('dungeon-output');
    if (!out || !dungeonMapState.nodes.length) return;
    const rooms = dungeonMapState.nodes.flatMap(n => n.rooms);
    const byType = {};
    rooms.forEach(r => { byType[r.type] = (byType[r.type] || 0) + 1; });
    const stats = Object.entries(byType)
        .map(([t, n]) => `<span class="px-2 py-0.5 rounded border border-infernal-600 bg-infernal-900 text-stone-300">${DUNGEON_TYPE_META[t] ? DUNGEON_TYPE_META[t].label : t} × ${n}</span>`)
        .join(' ');
    out.innerHTML = `<div class="text-xs space-y-3">
        <div class="flex justify-between items-center pb-2 border-b border-infernal-700">
            <h4 class="font-bold text-amber-400">Parcours généré — Étage ${dungeonMapState.currentFloor} · ${dungeonMapState.playerCount || 3} joueurs</h4>
            <span class="text-stone-400">${rooms.length} salles, sanctuaire et boss inclus</span>
        </div>
        <div class="flex flex-wrap gap-1.5">${stats}</div>
        <p class="text-stone-400">La carte complète est dans l'onglet <strong class="text-stone-200">Donjon (Parcours)</strong> : cliquez une salle pour voir son contenu exact, et une salle accessible (pulsante) pour y déplacer le groupe. Le parcours et la position sont conservés automatiquement, même après rechargement de la page.</p>
    </div>`;
}

function dungeonSelectRoom(id) {
    if (mjUnlocked && dungeonReachableIds().includes(id)) { dungeonMovePartyTo(id); return; }
    dungeonMapState.selectedRoomId = id;
    saveDungeonState();
    renderPlayerDungeonMap();
}

function dungeonMovePartyTo(id) {
    if (!dungeonReachableIds().includes(id)) return;
    dungeonMapState.currentRoomId = id;
    dungeonMapState.visitedPath.push(id);
    dungeonMapState.selectedRoomId = null;
    saveDungeonState();
    renderPlayerDungeonMap();
}

function mjUndoDungeonMove() {
    if (dungeonMapState.visitedPath.length <= 1) return;
    dungeonMapState.visitedPath.pop();
    dungeonMapState.currentRoomId = dungeonMapState.visitedPath[dungeonMapState.visitedPath.length - 1];
    dungeonMapState.selectedRoomId = null;
    saveDungeonState();
    renderPlayerDungeonMap();
}

function mjResetDungeonPosition() {
    dungeonMapState.currentRoomId = 'n0_sanctuaire';
    dungeonMapState.visitedPath = ['n0_sanctuaire'];
    dungeonMapState.selectedRoomId = null;
    saveDungeonState();
    renderPlayerDungeonMap();
}

function mjGenerateNextFloor() {
    const next = Math.min(10, dungeonMapState.currentFloor + 1);
    const select = document.getElementById('dungeon-floor');
    if (select) select.value = String(next);
    generateDungeon();
}

function mjRerollRoomModifier(roomId, index) {
    const found = dungeonRoomById(roomId);
    if (!found || !found.room.modifiers || !found.room.modifiers[index]) return;
    const d = found.room.type.includes('Facile') ? 'Facile' : (found.room.type.includes('Moyen') ? 'Moyen' : 'Difficile');
    const otherFamilies = found.room.modifiers
        .filter((_, i) => i !== index)
        .map(m => (window.ROOM_MODIFIERS.find(x => x.id === m.id) || {}).family);
    found.room.modifiers[index] = rollOneModifier(d, otherFamilies);
    saveDungeonState();
    renderPlayerDungeonMap();
}

function mjRemoveRoomModifier(roomId, index) {
    const found = dungeonRoomById(roomId);
    if (!found || !found.room.modifiers) return;
    found.room.modifiers.splice(index, 1);
    saveDungeonState();
    renderPlayerDungeonMap();
}

function mjUpdateScoutVisibility(val) {
    dungeonMapState.scoutBonus = Math.max(0, Math.min(5, parseInt(val) || 0));
    saveDungeonState();
    renderPlayerDungeonMap();
}

function renderPlayerDungeonMap() {
    const c = document.getElementById('dungeon-map-container');
    if (!c) return;
    if (!dungeonMapState.nodes.length) {
        c.innerHTML = `<div class="text-center text-stone-500 py-16 italic text-sm">Aucun parcours généré pour le moment. ${mjUnlocked ? 'Générez un étage depuis les outils MJ.' : 'Le Maître du Jeu doit préparer l\'étage depuis ses outils.'}</div>`;
        return;
    }
    const floor = dungeonMapState.currentFloor;
    const currentLevel = dungeonCurrentLevel();
    const scout = DUNGEON_BASE_VISION + (dungeonMapState.scoutBonus || 0);
    const reachable = dungeonReachableIds();
    const visited = new Set(dungeonMapState.visitedPath);
    const pathEdges = new Set();
    for (let i = 0; i + 1 < dungeonMapState.visitedPath.length; i++) {
        pathEdges.add(dungeonMapState.visitedPath[i] + '>' + dungeonMapState.visitedPath[i + 1]);
    }
    // Brouillard de guerre : la structure (positions et connexions) est visible,
    // mais le type des salles n'est révélé qu'à portée de l'Éclaireur.
    const isRevealed = (room, level) =>
        visited.has(room.id) || level <= currentLevel + scout || room.type === 'Boss' || room.type === 'Sanctuaire';

    // --- Connexions (SVG) ---
    let edgesSvg = '';
    dungeonMapState.nodes.forEach(node => {
        node.rooms.forEach(room => {
            room.edges.forEach(targetId => {
                const target = dungeonRoomById(targetId).room;
                const onPath = pathEdges.has(room.id + '>' + targetId);
                const isNext = room.id === dungeonMapState.currentRoomId;
                const stroke = onPath ? '#f59e0b' : (isNext ? '#fbbf24' : '#57534e');
                const width = onPath || isNext ? 3 : 1.6;
                const opacity = onPath || isNext ? 0.95 : 0.45;
                const midX = (room.x + target.x) / 2;
                edgesSvg += `<path d="M ${room.x} ${room.y} C ${midX} ${room.y}, ${midX} ${target.y}, ${target.x} ${target.y}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-opacity="${opacity}" ${isNext ? 'stroke-dasharray="7 5" class="dungeon-edge-next"' : ''}/>`;
            });
        });
    });

    // --- Étiquettes de nœuds ---
    let labels = '';
    dungeonMapState.nodes.forEach(node => {
        const x = dungeonRoomPosition(node.level, 0, 1).x;
        const name = node.level === 0 ? 'Sanctuaire' : (node.level === 10 ? 'Boss' : 'Nœud ' + node.level);
        labels += `<div class="absolute -translate-x-1/2 text-[10px] font-bold uppercase tracking-wider ${node.level === currentLevel ? 'text-amber-400' : 'text-stone-500'}" style="left:${x}px;top:6px">${name}</div>`;
    });

    // --- Salles ---
    let roomsHtml = '';
    dungeonMapState.nodes.forEach(node => {
        node.rooms.forEach(room => {
            const revealed = isRevealed(room, node.level);
            const meta = DUNGEON_TYPE_META[revealed ? room.type : 'Inconnu'];
            const isCurrent = room.id === dungeonMapState.currentRoomId;
            const isReachable = reachable.includes(room.id);
            const isVisited = visited.has(room.id);
            const isPast = node.level < currentLevel && !isVisited;
            const size = room.type === 'Boss' ? 62 : (room.type === 'Sanctuaire' ? 54 : 46);
            const ring = isCurrent
                ? 'box-shadow:0 0 0 3px #f59e0b,0 0 22px rgba(245,158,11,.55);'
                : (isReachable ? 'box-shadow:0 0 0 2px rgba(251,191,36,.8),0 0 16px rgba(251,191,36,.35);' : '');
            roomsHtml += `<button type="button" onclick="dungeonSelectRoom('${room.id}')"
                title="${revealed ? meta.label : 'Salle inconnue'}${isReachable && mjUnlocked ? ' — cliquer pour y déplacer le groupe' : ''}"
                class="dungeon-room absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex flex-col items-center justify-center border-2 ${isReachable ? 'dungeon-room-reachable' : ''}"
                style="left:${room.x}px;top:${room.y}px;width:${size}px;height:${size}px;background:#1c0a0a;border-color:${meta.color};color:${meta.color};opacity:${isPast ? 0.35 : 1};${ring}">
                <i class="fa-solid ${meta.icon} ${room.type === 'Boss' ? 'text-xl' : 'text-base'}"></i>
                ${isCurrent ? '<span class="absolute -top-2 -right-2 text-sm">📍</span>' : ''}
                ${revealed && room.modifiers && room.modifiers.length ? `<span class="absolute -bottom-2 -right-2 text-[10px] font-black bg-amber-500 text-stone-900 rounded-full px-1.5 py-0.5" title="Modificateur de salle">⚠${room.modifiers.length > 1 ? '×' + room.modifiers.length : ''}</span>` : ''}
            </button>
            ${revealed ? `<div class="absolute -translate-x-1/2 text-[9px] font-semibold text-stone-400 whitespace-nowrap pointer-events-none" style="left:${room.x}px;top:${room.y + size / 2 + 3}px;opacity:${isPast ? 0.35 : 1}">${meta.label}</div>` : ''}`;
        });
    });

    // --- Panneau de détail / choix suivants ---
    const focusId = dungeonMapState.selectedRoomId || dungeonMapState.currentRoomId;
    const focus = dungeonRoomById(focusId);
    let detailHtml = '';
    if (focus) {
        const { room, level } = focus;
        const revealed = isRevealed(room, level);
        const meta = DUNGEON_TYPE_META[revealed ? room.type : 'Inconnu'];
        const showDesc = mjUnlocked || visited.has(room.id);
        const isReachable = reachable.includes(room.id);
        detailHtml = `<div class="bg-infernal-900 border border-infernal-700 rounded-xl p-4 text-xs space-y-2">
            <div class="flex flex-wrap justify-between items-center gap-2">
                <span class="font-black text-white text-sm"><i class="fa-solid ${meta.icon} mr-1.5" style="color:${meta.color}"></i>${revealed ? meta.label : 'Salle inconnue'} <span class="text-stone-500 font-semibold">— ${level === 0 ? 'Sanctuaire' : (level === 10 ? 'Boss' : 'Nœud ' + level)}</span></span>
                ${room.id === dungeonMapState.currentRoomId ? '<span class="px-2 py-0.5 rounded bg-amber-900 text-amber-200 font-bold">📍 Position du groupe</span>' : ''}
                ${isReachable ? '<span class="px-2 py-0.5 rounded bg-emerald-900 text-emerald-200 font-bold">Accessible depuis la position actuelle</span>' : ''}
            </div>
            <p class="text-stone-300">${showDesc ? room.desc : (revealed ? 'Le contenu exact de cette salle sera révélé par le MJ à l\'entrée.' : 'Au-delà de la portée de l\'Éclaireur : type inconnu, mais ses connexions sont visibles sur la carte.')}</p>
            ${revealed && room.modifiers && room.modifiers.length ? `<div class="space-y-1">${room.modifiers.map((m, i) => { const d = modifierDisplay(m, floor); return `<div class="flex flex-wrap items-center gap-2 bg-amber-950/60 border border-amber-800 rounded-lg px-2.5 py-1.5"><span class="font-black text-amber-300">⚠ <i class="fa-solid ${d.icon}"></i> ${d.name}</span><span class="text-amber-100/80">${d.desc}</span>${mjUnlocked ? `<span class="ml-auto flex gap-1"><button onclick="mjRerollRoomModifier('${room.id}', ${i})" class="bg-amber-800 hover:bg-amber-700 text-white px-2 py-0.5 rounded font-bold">Retirer au sort</button><button onclick="mjRemoveRoomModifier('${room.id}', ${i})" class="bg-stone-700 hover:bg-stone-600 text-white px-2 py-0.5 rounded font-bold">Retirer</button></span>` : ''}</div>`; }).join('')}</div>` : ''}
            ${isReachable && mjUnlocked ? `<button onclick="dungeonMovePartyTo('${room.id}')" class="bg-red-800 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg font-bold transition">Déplacer le groupe ici ➔</button>` : ''}
            ${room.type === 'Boss' && room.id === dungeonMapState.currentRoomId ? `<div class="flex flex-wrap items-center gap-2 pt-1"><span class="text-amber-300 font-bold">👑 Le groupe affronte le boss de l'étage ${floor}.${(dungeonMapState.playerCount || 3) > 3 ? ` PV du boss \u00d7 ${(1 + 0.3 * ((dungeonMapState.playerCount || 3) - 3)).toFixed(1).replace('.', ',')} (${dungeonMapState.playerCount} joueurs).` : ''}</span>${mjUnlocked && floor < 10 ? `<button onclick="mjGenerateNextFloor()" class="bg-amber-700 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg font-bold transition">Générer l'étage ${floor + 1} ➔</button>` : ''}</div>` : ''}
        </div>`;
    }
    const choicesHtml = reachable.length ? `<div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="text-stone-400 font-bold">Prochains choix :</span>
        ${reachable.map(id => {
            const t = dungeonRoomById(id);
            const revealed = isRevealed(t.room, t.level);
            const meta = DUNGEON_TYPE_META[revealed ? t.room.type : 'Inconnu'];
            return `<button onclick="dungeonSelectRoom('${id}')" class="px-2.5 py-1.5 rounded-lg border font-bold transition hover:bg-infernal-700" style="border-color:${meta.color};color:${meta.color}"><i class="fa-solid ${meta.icon} mr-1"></i>${revealed ? meta.label : 'Inconnu'}${revealed && t.room.modifiers && t.room.modifiers.length ? ' ⚠' + (t.room.modifiers.length > 1 ? '×' + t.room.modifiers.length : '') : ''}${mjUnlocked ? ' ➔' : ''}</button>`;
        }).join('')}
    </div>` : '';

    const legendHtml = `<div class="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-stone-400">
        ${Object.values(DUNGEON_TYPE_META).filter(m => m.label !== 'Inconnu').map(m => `<span><i class="fa-solid ${m.icon} mr-1" style="color:${m.color}"></i>${m.label}</span>`).join('')}
        <span><i class="fa-solid fa-question mr-1 text-stone-500"></i>Hors de portée de l'Éclaireur</span>
        <span class="text-amber-400 font-bold">⚠ Modificateur de salle (ennemis renforcés)</span>
    </div>`;

    c.innerHTML = `<div class="w-full space-y-4">
        <div class="flex flex-wrap justify-between items-center bg-infernal-800 p-4 rounded-xl border border-infernal-700 gap-4">
            <div>
                <span class="text-xs font-bold text-amber-400 uppercase tracking-wider">Étage ${floor} · ${dungeonMapState.playerCount || 3} joueurs — ${currentLevel === 0 ? 'Sanctuaire' : (currentLevel === 10 ? 'Boss' : 'Nœud ' + currentLevel + ' / 10')}</span>
                <h4 class="text-white font-black text-base">Carte du parcours</h4>
                <p class="text-[11px] text-stone-400">Chaque salle choisie détermine les suivantes : suivez les connexions. ${mjUnlocked ? 'Cliquez une salle pulsante pour y déplacer le groupe.' : 'Le MJ déplace le groupe ; cliquez une salle pour l\'inspecter.'}</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
                ${mjUnlocked ? `
                    <div class="flex items-center gap-1.5 bg-infernal-900 px-3 py-1.5 rounded-lg border border-infernal-700 text-xs">
                        <span class="text-amber-400 font-bold"><i class="fa-solid fa-eye"></i> Éclaireur :</span>
                        <select onchange="mjUpdateScoutVisibility(this.value)" class="bg-infernal-800 border border-infernal-600 rounded px-2 py-1 text-white font-bold text-xs focus:outline-none focus:border-amber-500">
                            ${[0,1,2,3,4,5].map(n => `<option value="${n}" ${(dungeonMapState.scoutBonus || 0) === n ? 'selected' : ''}>+${n} (vision ${DUNGEON_BASE_VISION + n})</option>`).join('')}
                        </select>
                    </div>
                    <button onclick="mjUndoDungeonMove()" ${dungeonMapState.visitedPath.length <= 1 ? 'disabled' : ''} class="bg-infernal-700 hover:bg-infernal-600 disabled:opacity-40 text-stone-200 px-3 py-1.5 rounded-lg text-xs font-bold transition">↩ Annuler le déplacement</button>
                    <button onclick="mjResetDungeonPosition()" class="bg-infernal-700 hover:bg-infernal-600 text-stone-200 px-3 py-1.5 rounded-lg text-xs font-bold transition">Retour au sanctuaire</button>
                ` : '<span class="text-xs text-stone-400 italic">🔒 Le MJ pilote la progression</span>'}
            </div>
        </div>
        <div class="dungeon-scroll overflow-x-auto rounded-xl border border-infernal-700 bg-infernal-950/60">
            <div class="relative" style="width:1224px;height:464px">
                <svg class="absolute inset-0" width="1224" height="464" viewBox="0 0 1224 464">${edgesSvg}</svg>
                ${labels}
                ${roomsHtml}
            </div>
        </div>
        ${choicesHtml}
        ${detailHtml}
        ${legendHtml}
    </div>`;
}

// Restaure la carte et la position après un rechargement de page
loadDungeonState();
renderPlayerDungeonMap();

// ===========================
// LOOT : TABLEAUX DE PROBABILITÉS OFFICIELS
// ===========================
// Plus de résultat « aucun » : son ancienne probabilité est convertie en
// artefact commun garanti (les autres raretés sont inchangées).
const ARTEFACT_PROBS = {
    Facile:   { 1: { "Commun": 90, "Peu commun": 9, "Rare": 0.9, "Épique": 0.09, "Légendaire": 0.01 }, 10: { "Commun": 45, "Peu commun": 25, "Rare": 18, "Épique": 9, "Légendaire": 3 } },
    Moyen:    { 1: { "Commun": 82, "Peu commun": 14, "Rare": 3.5, "Épique": 0.45, "Légendaire": 0.05 }, 10: { "Commun": 34, "Peu commun": 25, "Rare": 23, "Épique": 13, "Légendaire": 5 } },
    Difficile:{ 1: { "Commun": 72, "Peu commun": 20, "Rare": 6, "Épique": 1.8, "Légendaire": 0.2 }, 10: { "Commun": 20, "Peu commun": 25, "Rare": 27, "Épique": 18, "Légendaire": 10 } }
};

const PASSIVE_PROBS = {
    1: { "Commun": 90, "Peu commun": 8, "Rare": 1.5, "Épique": 0.4, "Légendaire": 0.1 },
    10: { "Commun": 10, "Peu commun": 20, "Rare": 30, "Épique": 25, "Légendaire": 15 }
};

function pickRarity(ref1, ref10, floor) {
    const probs = {}; let total = 0;
    for (const k of Object.keys(ref1)) { probs[k] = calcProb(ref1[k], ref10[k], floor); total += probs[k]; }
    const r = Math.random() * total; let acc = 0;
    for (const [k, v] of Object.entries(probs)) { acc += v; if (r <= acc) return k; }
    return Object.keys(probs)[0];
}

function badgeStyle(r) {
    const map = { Commun: 'bg-stone-800 text-stone-300 border-stone-600', 'Peu commun': 'bg-emerald-950 text-emerald-300 border-emerald-700', Rare: 'bg-blue-950 text-blue-300 border-blue-700', Épique: 'bg-purple-950 text-purple-300 border-purple-700', Légendaire: 'bg-amber-950 text-amber-300 border-amber-700' };
    return map[r] || map.Commun;
}
function borderStyle(r) {
    const map = { Commun: 'border-stone-600', 'Peu commun': 'border-emerald-600', Rare: 'border-blue-500', Épique: 'border-purple-500', Légendaire: 'border-amber-500' };
    return map[r] || map.Commun;
}

// ===========================
// TIRAGE D'ARTEFACT PAR RARETÉ PRÉCISE (SALLES DE DÉFI)
// ===========================
function rollLootByRarity() {
    if (lootAnimating) return;

    const rarityEl = document.getElementById('loot-rarity-select');
    const box = document.getElementById('loot-animation-container');

    if (!rarityEl || !box) return;

    const rarity = rarityEl.value;
    const pool = window.ALL_ARTIFACTS.filter(a => a.rarity === rarity);
    let won = null;

    if (pool.length) {
        won = pool[Math.floor(Math.random() * pool.length)];
        if (!hubState.foundArtifacts.includes(won.id)) {
            hubState.foundArtifacts.push(won.id);
            saveHubState();
        }
    }

    const CENTER_INDEX = 17;
    const items = [];
    for (let i = 0; i < 35; i++) {
        const p = window.ALL_ARTIFACTS.filter(a => a.rarity === rarity);
        items.push(p.length ? p[Math.floor(Math.random()*p.length)] : window.ALL_ARTIFACTS[0]);
    }
    if (won) {
        items[CENTER_INDEX] = won;
    }

    const ITEM_WIDTH = 140;
    const GAP = 16;
    const STEP = ITEM_WIDTH + GAP;
    const OFFSET = (CENTER_INDEX * STEP) - (430 - (ITEM_WIDTH / 2)) - STEP;

    box.innerHTML = `<div class="text-xs text-purple-400 font-bold mb-2 uppercase tracking-wider">Tirage Défi (Rareté : ${rarity})...</div>
    <div class="roulette-container w-full bg-infernal-900 border border-infernal-600 rounded-xl py-6 px-4 relative my-2"><div class="roulette-pointer"></div><div id="roulette-track" class="roulette-track" style="transform:translateX(0)">${items.map(it => `<div class="w-[140px] flex-shrink-0 bg-infernal-800 border ${borderStyle(it.rarity)} rounded-xl p-3 flex flex-col items-center justify-center text-center shadow-lg"><span class="text-[10px] px-2 py-0.5 rounded border ${badgeStyle(it.rarity)} mb-1">${it.rarity}</span><div class="font-black text-white text-xs truncate w-full">${it.name}</div></div>`).join('')}</div></div>
    <div class="text-[11px] text-stone-500 italic mt-2">Roulette de défi magique...</div>`;

    lootAnimating = true;

    setTimeout(() => {
        const t = document.getElementById('roulette-track');
        if (t) {
            t.style.transition = 'transform 6s cubic-bezier(0.05, 0.7, 0.1, 1)';
            t.style.transform = `translateX(-${OFFSET}px)`;
        }
    }, 100);

    setTimeout(() => {
        if (won) {
            box.innerHTML = `<div class="text-center" style="animation: bounceLimited 1.5s ease-out 3;">
                <span class="text-xs font-bold text-amber-400 uppercase tracking-wider">🎉 Artefact de Défi Obtenu !</span>
                <h4 class="font-black text-white text-lg mb-1">${won.name}</h4>
                <span class="text-[10px] inline-block px-2.5 py-0.5 rounded border ${badgeStyle(rarity)} mb-2">${rarity}</span>
                <p class="text-xs text-stone-300 text-center mb-3 max-w-md mx-auto">${won.effect}</p>
                <button onclick="rollLootByRarity()" class="bg-purple-700 hover:bg-purple-600 text-white px-4 py-2 rounded-lg text-xs font-bold transition shadow">Relancer</button>
            </div>`;
        } else {
            box.innerHTML = `<div class="text-center"><span class="text-xs font-bold text-red-400 uppercase tracking-wider">💨 Aucun Artefact</span><p class="text-xs text-stone-400 my-3">Aucun artefact disponible pour cette rareté.</p><button onclick="rollLootByRarity()" class="bg-infernal-700 hover:bg-infernal-600 text-white px-4 py-2 rounded-lg text-xs font-bold transition">Réessayer</button></div>`;
        }
        lootAnimating = false;
    }, 6200);
}
function rollLootRoulette() {
    // Anti-double-clic : ignorer si animation en cours
    if (lootAnimating) return;

    const floorEl = document.getElementById('loot-floor-select');
    const diffEl = document.getElementById('loot-difficulty');
    const box = document.getElementById('loot-animation-container');

    if (!floorEl || !diffEl || !box) {
        console.warn('rollLootRoulette: éléments manquants', { floorEl, diffEl, box });
        return;
    }

    const floor = parseInt(floorEl.value);
    const diff = diffEl.value;

    const ref = ARTEFACT_PROBS[diff];
    const rarity = pickRarity(ref[1], ref[10], floor);
    let won = null;
    const pool = window.ALL_ARTIFACTS.filter(a => a.rarity === rarity);
    if (pool.length) { won = pool[Math.floor(Math.random() * pool.length)]; if (!hubState.foundArtifacts.includes(won.id)) { hubState.foundArtifacts.push(won.id); saveHubState(); } }

    // Construire la piste : 35 items, le gagnant sera exactement au centre (index 17)
    const CENTER_INDEX = 17;
    const items = [];
    for (let i = 0; i < 35; i++) {
        const r = ["Commun","Peu commun","Rare","Épique","Légendaire"][Math.floor(Math.random()*5)];
        const p = window.ALL_ARTIFACTS.filter(a => a.rarity === r);
        items.push(p.length ? p[Math.floor(Math.random()*p.length)] : window.ALL_ARTIFACTS[0]);
    }
    // Placer le vrai résultat au centre
    if (won) items[CENTER_INDEX] = won;

    const ITEM_WIDTH = 140;
    const GAP = 16;
    const STEP = ITEM_WIDTH + GAP;
    const OFFSET = (CENTER_INDEX * STEP) - (430 - (ITEM_WIDTH / 2)) - STEP;

    box.innerHTML = `<div class="text-xs text-amber-400 font-bold mb-2 uppercase tracking-wider">Tirage (Étage ${floor} — ${diff})...</div>
    <div class="roulette-container w-full bg-infernal-900 border border-infernal-600 rounded-xl py-6 px-4 relative my-2"><div class="roulette-pointer"></div><div id="roulette-track" class="roulette-track" style="transform:translateX(0)">${items.map(it => `<div class="w-[140px] flex-shrink-0 bg-infernal-800 border ${borderStyle(it.rarity)} rounded-xl p-3 flex flex-col items-center justify-center text-center shadow-lg"><span class="text-[10px] px-2 py-0.5 rounded border ${badgeStyle(it.rarity)} mb-1">${it.rarity}</span><div class="font-black text-white text-xs truncate w-full">${it.name}</div></div>`).join('')}</div></div>
    <div class="text-[11px] text-stone-500 italic mt-2">Roulette magique...</div>`;

    // Verrouiller pendant l'animation
    lootAnimating = true;

    // Animation plus lente (6s) avec courbe d'easing plus dramatique pour la tension
    setTimeout(() => {
        const t = document.getElementById('roulette-track');
        if (t) {
            t.style.transition = 'transform 6s cubic-bezier(0.05, 0.7, 0.1, 1)';
            t.style.transform = `translateX(-${OFFSET}px)`;
        }
    }, 100);

    // Déverrouiller après l'animation + affichage résultat
    setTimeout(() => {
        if (won) {
            box.innerHTML = `<div class="text-center" style="animation: bounceLimited 1.5s ease-out 3;">
                <span class="text-xs font-bold text-amber-400 uppercase tracking-wider">🎉 Artefact Obtenu !</span>
                <h4 class="font-black text-white text-lg mb-1">${won.name}</h4>
                <span class="text-[10px] inline-block px-2.5 py-0.5 rounded border ${badgeStyle(rarity)} mb-2">${rarity}</span>
                <p class="text-xs text-stone-300 text-center mb-3 max-w-md mx-auto">${won.effect}</p>
                <button onclick="rollLootRoulette()" class="bg-amber-700 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-xs font-bold transition shadow">Relancer</button>
            </div>`;
        } else {
            box.innerHTML = `<div class="text-center"><span class="text-xs font-bold text-red-400 uppercase tracking-wider">💨 Aucun Artefact</span><p class="text-xs text-stone-400 my-3">Aucun artefact disponible pour cette rareté.</p><button onclick="rollLootRoulette()" class="bg-infernal-700 hover:bg-infernal-600 text-white px-4 py-2 rounded-lg text-xs font-bold transition">Réessayer</button></div>`;
        }
        lootAnimating = false; // Déverrouiller
    }, 6200);
}

// ===========================
// COFFRE BOSS (3 PASSIFS)
// ===========================
function rollBossPassives() {
    const floor = parseInt(document.getElementById('boss-floor-select').value);
    const box = document.getElementById('loot-animation-container');
    if (!box) return;

    const rarity = pickRarity(PASSIVE_PROBS[1], PASSIVE_PROBS[10], floor);
    const pool = window.ALL_PASSIVES.filter(p => p.rarity === rarity);
    // Tirage 1-parmi-3 aux familles variées : jamais deux passifs de la même famille
    const picks = []; const copy = [...pool];
    while (picks.length < 3 && copy.length) {
        const idx = Math.floor(Math.random()*copy.length);
        const cand = copy[idx]; copy.splice(idx,1);
        if (!picks.some(p => p.family && p.family === cand.family)) picks.push(cand);
    }
    while (picks.length < 3 && pool.length > picks.length) { const c = pool[Math.floor(Math.random()*pool.length)]; if (!picks.includes(c)) picks.push(c); }
    // NE PAS ajouter à foundPassives ici — seulement celui choisi le sera

    box.innerHTML = `<div class="text-center py-8"><div class="inline-block animate-spin text-amber-400 text-3xl mb-3"><i class="fa-solid fa-chest"></i>📦</div><div class="text-xs text-amber-400 font-bold uppercase tracking-wider">Ouverture Coffre Boss (Étage ${floor})</div><p class="text-xs text-stone-400 mt-1">Tirage de 3 passifs <strong class="text-white">${rarity}</strong>...</p></div>`;
    setTimeout(() => {
        let h = `<div class="w-full"><div class="text-center mb-4"><span class="text-xs font-bold text-amber-400 uppercase tracking-wider">🏆 Coffre Ouvert ! (Rareté : <span class="text-white">${rarity}</span>)</span><p class="text-xs text-stone-300 mt-1">Choisissez l'un des 3 passifs :</p></div><div class="grid grid-cols-1 md:grid-cols-3 gap-4">`;
        picks.forEach(p => {

            h += `<div class="bg-infernal-900 border ${borderStyle(p.rarity)} rounded-xl p-4 flex flex-col justify-between shadow-xl hover:scale-105 transition"><div><div class="flex justify-between items-start mb-2"><span class="font-bold text-white text-sm">${p.name}</span><span class="text-[10px] px-2 py-0.5 rounded border ${badgeStyle(p.rarity)}">${p.rarity}</span></div><p class="text-xs text-stone-300 mb-4">${p.family ? `<span class="text-amber-300 font-semibold">${p.family}</span> — ` : ''}${p.effect}</p>${isDiscovered ? companionActionHtml(comp.id, lvl) : ''}</div><div class="pt-3 border-t border-infernal-800 flex justify-between items-center text-xs"><span class="text-stone-400">Budget : ${p.cost} pt(s)</span><button onclick="chooseBossPassive('${p.id}')" class="bg-amber-700 hover:bg-amber-600 text-white px-3 py-1 rounded text-xs font-bold transition">Prendre</button></div></div>`;
        });
        h += `</div><div class="text-center mt-6"><button onclick="rollBossPassives()" class="bg-infernal-700 hover:bg-infernal-600 text-stone-300 px-4 py-2 rounded-lg text-xs font-bold transition">Relancer coffre</button></div></div>`;
        box.innerHTML = h;
    }, 2000);
}

// Appelé quand le joueur choisit un des 3 passifs du coffre de boss.
// Le coffre se referme sur le choix : aucun nouveau tirage automatique.
// (Le MJ peut toujours rouvrir un coffre manuellement s'il le souhaite.)
function chooseBossPassive(id) {
    if (!hubState.foundPassives.includes(id)) {
        hubState.foundPassives.push(id);
        saveHubState();
    }
    const passive = (window.ALL_PASSIVES || []).find(p => p.id === id);
    const name = passive ? passive.name : id;
    const box = document.getElementById('loot-animation-container');
    if (box) {
        box.innerHTML = `<div class="text-center" style="animation: bounceLimited 1.5s ease-out 3;">
            <span class="text-xs font-bold text-amber-400 uppercase tracking-wider">🏆 Passif de boss choisi !</span>
            <h4 class="font-black text-white text-lg mb-1">${name}</h4>
            ${passive ? `<span class="text-[10px] inline-block px-2.5 py-0.5 rounded border ${badgeStyle(passive.rarity)} mb-2">${passive.rarity}</span>
            <p class="text-xs text-stone-300 text-center mb-3 max-w-md mx-auto">${passive.effect}</p>` : ''}
            <p class="text-[11px] text-stone-500 italic">Ajouté au codex comme passif découvert (achat définitif au hub).</p>
        </div>`;
    }
}

// --- XP DU GROUPE (PARTAGÉE) & CALCULATEUR DE COMBAT ---
const XP_BASE_BY_DIFFICULTY = { Facile: 1, Moyen: 2, Difficile: 3, Boss: 5 };
let pendingXpGain = null; // XP issue du dernier calcul, en attente de validation MJ

function xpNeededForLevel(level) { return Math.max(1, parseInt(level) || 1) * 5; }

// Normalise currentLevel / currentXp et applique les montées de niveau (seuil = niveau × 5, XP excédentaire conservée)
function normalizeGroupXp() {
    let level = Math.max(1, parseInt(hubState.currentLevel) || 1);
    let xp = Math.max(0, parseInt(hubState.currentXp) || 0);
    while (xp >= xpNeededForLevel(level)) { xp -= xpNeededForLevel(level); level++; }
    hubState.currentLevel = level;
    hubState.currentXp = xp;
}

// Ajoute (positif) ou retire (négatif) de l'XP au groupe, avec montées/descentes de niveau
function addXpToGroup(amount) {
    amount = parseInt(amount) || 0;
    if (!amount) return;
    normalizeGroupXp();
    let level = hubState.currentLevel;
    let xp = hubState.currentXp + amount;
    while (xp >= xpNeededForLevel(level)) { xp -= xpNeededForLevel(level); level++; }
    while (xp < 0 && level > 1) { level--; xp += xpNeededForLevel(level); }
    hubState.currentLevel = level;
    hubState.currentXp = Math.max(0, xp);
}

// Calcule l'XP d'un combat selon les règles INFERNITY (sans rien appliquer) :
// XP normale = XP de base + étage - 1 (inclut le modificateur d'étage, exclut le bonus)
// Bonus appliqué = min(bonus permanent débloqué au Hub, plancher(XP normale / 2))
function computeCombatXp(difficulty, floor) {
    const base = XP_BASE_BY_DIFFICULTY[difficulty] || 1;
    const safeFloor = Math.max(1, parseInt(floor) || 1);
    const normalXp = base + safeFloor - 1;
    const modeEl = document.getElementById('xp-bonus-mode');
    const mode = modeEl ? modeEl.value : 'hub';
    const bonusUnlocked = mode === 'none' ? 0 : Math.min(5, Math.max(0, parseInt(hubState.xpBonus) || 0));
    const bonusApplied = Math.min(bonusUnlocked, Math.floor(normalXp / 2));
    return { base, floor: safeFloor, normalXp, mode, bonusUnlocked, bonusApplied, totalXp: normalXp + bonusApplied };
}

// Aperçu de la progression après un gain d'XP, sans modifier l'état
function xpAfterGain(amount) {
    let level = hubState.currentLevel;
    let xp = hubState.currentXp + amount;
    while (xp >= xpNeededForLevel(level)) { xp -= xpNeededForLevel(level); level++; }
    return { level, xp };
}

function clearXpPreview() {
    pendingXpGain = null;
    const resultDiv = document.getElementById('xp-result');
    if (resultDiv) resultDiv.innerHTML = `<div class="text-center text-stone-500 italic text-sm py-6">Paramètres modifiés : cliquez sur « Calculer l'XP » pour mettre à jour l'aperçu.</div>`;
}

// Calcule l'aperçu d'XP pour le combat sélectionné
function calculateXp() {
    const difficultyEl = document.getElementById('xp-difficulty');
    const floorEl = document.getElementById('xp-floor');
    const resultDiv = document.getElementById('xp-result');
    if (!difficultyEl || !floorEl || !resultDiv) return;

    normalizeGroupXp();
    const difficulty = difficultyEl.value;
    const calc = computeCombatXp(difficulty, floorEl.value);
    pendingXpGain = calc.totalXp;

    const levelBefore = hubState.currentLevel;
    const neededBefore = xpNeededForLevel(levelBefore);
    const after = xpAfterGain(calc.totalXp);
    const levelsGained = after.level - levelBefore;

    let bonusLine;
    if (calc.mode === 'none') {
        bonusLine = `Bonus permanent : non appliqué (mode « Sans bonus »).`;
    } else if (calc.bonusUnlocked === 0) {
        bonusLine = `Bonus permanent : aucun palier acheté au Hub (+0 XP).`;
    } else if (calc.bonusApplied < calc.bonusUnlocked) {
        bonusLine = `Bonus permanent du Hub : +${calc.bonusApplied} XP appliqués (plafonnés à la moitié de l'XP normale : plancher(${calc.normalXp} / 2) = ${Math.floor(calc.normalXp / 2)}, sur +${calc.bonusUnlocked} débloqués).`;
    } else {
        bonusLine = `Bonus permanent du Hub : +${calc.bonusApplied} XP appliqués (palier +${calc.bonusUnlocked} débloqué).`;
    }

    const levelUpBadge = levelsGained > 0
        ? `<div class="mt-4 text-center"><span class="inline-block bg-amber-600 text-white text-xs font-black px-3 py-1.5 rounded-full shadow">🎉 Montée au niveau ${after.level} !</span></div>`
        : '';

    const applyZone = mjUnlocked
        ? `<div class="mt-5 text-center"><button onclick="applyPendingXp()" class="bg-emerald-700 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow transition"><i class="fa-solid fa-check mr-1.5"></i> Appliquer +${calc.totalXp} XP au groupe</button></div>`
        : `<p class="text-[11px] text-stone-500 text-center mt-4">Aperçu uniquement : activez le mode MJ pour appliquer l'XP au groupe.</p>`;

    resultDiv.innerHTML = `
        <div class="max-w-2xl mx-auto text-left">
            <h3 class="font-bold text-white text-base mb-3 flex items-center gap-2">
                <i class="fa-solid fa-chart-line text-amber-400"></i> ${difficulty} — Étage ${calc.floor}
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center mb-4">
                <div class="bg-infernal-900 border border-infernal-700 rounded-xl p-3">
                    <p class="text-[11px] text-stone-400 uppercase tracking-wide">XP de base</p>
                    <p class="text-xl font-bold text-amber-400">${calc.base} XP</p>
                </div>
                <div class="bg-infernal-900 border border-infernal-700 rounded-xl p-3">
                    <p class="text-[11px] text-stone-400 uppercase tracking-wide">XP normale (base + étage ${calc.floor} - 1)</p>
                    <p class="text-xl font-bold text-amber-400">${calc.normalXp} XP</p>
                </div>
                <div class="bg-infernal-900 border border-emerald-800/60 rounded-xl p-3">
                    <p class="text-[11px] text-stone-400 uppercase tracking-wide">XP totale gagnée</p>
                    <p class="text-2xl font-black text-emerald-400">+${calc.totalXp} XP</p>
                </div>
            </div>
            <p class="text-xs text-stone-300 mt-2">${bonusLine}</p>
            <p class="text-xs text-stone-400 mt-2">Avant : niveau ${levelBefore} (${hubState.currentXp} / ${neededBefore} XP) &nbsp;→&nbsp; Après : niveau ${after.level} (${after.xp} / ${xpNeededForLevel(after.level)} XP). Chaque membre du groupe reçoit la même quantité d'XP.</p>
            ${levelUpBadge}
            ${applyZone}
        </div>`;
}

// Validation MJ : applique l'XP calculée au groupe (partagée par tous les personnages)
function applyPendingXp() {
    if (!mjUnlocked) { alert("Seul le Maître du Jeu peut appliquer l'XP au groupe."); return; }
    if (pendingXpGain === null) { calculateXp(); if (pendingXpGain === null) return; }
    const gained = pendingXpGain;
    const levelBefore = hubState.currentLevel;
    addXpToGroup(gained);
    pendingXpGain = null;
    saveHubState();

    const resultDiv = document.getElementById('xp-result');
    if (resultDiv) {
        const lvlMsg = hubState.currentLevel > levelBefore
            ? `<span class="text-amber-400 font-bold">🎉 Le groupe monte au niveau ${hubState.currentLevel} !</span>`
            : `Le groupe reste au niveau ${hubState.currentLevel}.`;
        resultDiv.innerHTML = `<div class="text-center py-6">
            <div class="text-emerald-400 font-black text-lg mb-1">✅ +${gained} XP appliqués au groupe</div>
            <p class="text-sm text-stone-300">Nouvelle progression : niveau ${hubState.currentLevel} (${hubState.currentXp} / ${xpNeededForLevel(hubState.currentLevel)} XP).</p>
            <p class="text-sm mt-1">${lvlMsg}</p>
        </div>`;
    }
}

// --- GESTION MJ DE L'XP DU GROUPE ---
function mjAdjustXpFromInput(sign) {
    if (!mjUnlocked) return;
    const input = document.getElementById('mj-xp-amount');
    if (!input) return;
    const amount = Math.abs(parseInt(input.value) || 0);
    if (!amount) { alert("Indiquez un montant d'XP à ajouter ou à retirer."); input.focus(); return; }
    addXpToGroup(sign * amount);
    pendingXpGain = null;
    saveHubState();
    input.value = '';
}

function mjSetGroupLevelFromInput() {
    if (!mjUnlocked) return;
    const input = document.getElementById('mj-xp-level');
    if (!input) return;
    const lvl = parseInt(input.value);
    if (isNaN(lvl) || lvl < 1) { alert("Indiquez un niveau valide (minimum 1)."); return; }
    if (!confirm(`Fixer le niveau du groupe au niveau ${lvl} ? L'XP en cours sera remise à 0.`)) return;
    hubState.currentLevel = lvl;
    hubState.currentXp = 0;
    pendingXpGain = null;
    saveHubState();
    input.value = '';
}

// --- RENDU DE LA BARRE D'XP DU GROUPE ---
function renderGroupXp() {
    normalizeGroupXp();
    const level = hubState.currentLevel;
    const xp = hubState.currentXp;
    const needed = xpNeededForLevel(level);
    const pct = Math.min(100, Math.round((xp / needed) * 100));

    const levelEl = document.getElementById('group-xp-level');
    if (levelEl) levelEl.innerText = `Niveau ${level}`;
    const textEl = document.getElementById('group-xp-text');
    if (textEl) textEl.innerText = `${xp} / ${needed} XP — plus que ${needed - xp} XP avant le niveau ${level + 1}`;
    const barEl = document.getElementById('group-xp-bar-fill');
    if (barEl) barEl.style.width = pct + '%';

    // Infos sur le bonus permanent acheté au Hub (hubState.xpBonus, 0 à 5 paliers)
    const bonus = hubState.xpBonus;
    const cfg = (window.HUB_UPGRADES_CONFIG || []).find(u => u.key === 'xpBonus');
    const bonusInfoEl = document.getElementById('xp-bonus-hub-info');
    if (bonusInfoEl) {
        if (bonus === 0) {
            const nextCost = cfg && cfg.costs ? cfg.costs[1] : null;
            bonusInfoEl.innerHTML = `<i class="fa-solid fa-star text-stone-500"></i> Bonus permanent du Hub : <strong class="text-stone-300">aucun acheté</strong>${nextCost ? ` (palier 1 : +1 XP — ${nextCost} PI)` : ''}.`;
        } else {
            const nextCost = cfg && cfg.costs ? cfg.costs[bonus + 1] : null;
            bonusInfoEl.innerHTML = `<i class="fa-solid fa-star text-amber-400"></i> Bonus permanent du Hub : <strong class="text-amber-400">palier ${bonus}/5 (+${bonus} XP max)</strong>, plafonné à la moitié de l'XP normale.${bonus < 5 ? ` Palier suivant : +${bonus + 1} XP${nextCost ? ` (${nextCost} PI)` : ''}.` : ' <strong class="text-amber-400">Maximum atteint.</strong>'}`;
        }
    }
    const hubOption = document.querySelector('#xp-bonus-mode option[value="hub"]');
    if (hubOption) hubOption.textContent = bonus > 0 ? `Bonus du Hub (+${bonus} XP)` : 'Bonus du Hub (aucun acheté)';

    // Contrôles MJ visibles uniquement en mode MJ débloqué
    const mjControls = document.getElementById('mj-xp-controls');
    if (mjControls) mjControls.classList.toggle('hidden', !mjUnlocked);
    const amountInput = document.getElementById('mj-xp-amount');
    if (amountInput) amountInput.placeholder = `XP actuel : ${xp} (niveau ${level})`;
    const levelInput = document.getElementById('mj-xp-level');
    if (levelInput) levelInput.placeholder = `Niveau actuel : ${level}`;
}


// Sélection explicite des artefacts à sacrifier chez Morith (état d'UI, non sauvegardé)
let smithSelection = { rarity: 'Commun', ids: [] };
function setSmithRarity(rarity) { smithSelection = { rarity, ids: [] }; renderCompanions(); }
function toggleSmithSacrifice(id, checked) {
    smithSelection.ids = checked ? [...new Set([...smithSelection.ids, id])] : smithSelection.ids.filter(x => x !== id);
    const need = smithRecipe(hubState.companions.smith || 1).count;
    const counter = document.getElementById('smith-counter');
    if (counter) counter.textContent = `${smithSelection.ids.length}/${need} sélectionnés`;
    const btn = document.getElementById('smith-forge-btn');
    if (btn) { btn.disabled = smithSelection.ids.length !== need; btn.classList.toggle('opacity-50', btn.disabled); }
}
function companionActionHtml(id, lvl) {
    const active = isCompanionActive(id);
    const inactiveNote = active ? '' : '<p class="text-[11px] text-stone-500 italic mb-3">Pas le compagnon de cette run : effet inactif.</p>';
    if (id === 'healer') return inactiveNote + `<div class="mb-3"><button onclick="companionAction('healer')" ${active ? '' : 'disabled'} class="bg-emerald-900 hover:bg-emerald-800 text-emerald-100 px-2.5 py-1 rounded text-[11px] font-bold transition ${active ? '' : 'opacity-50'}">Pool de soins (${healerPoolDice(hubState.currentLevel || 1, lvl)}d4)</button></div>`;
    if (id === 'smith') {
        const r = smithRecipe(lvl);
        const rarity = smithSelection.rarity;
        const found = (hubState.foundArtifacts || []).map(fid => (window.ALL_ARTIFACTS || []).find(a => a.id === fid)).filter(a => a && a.rarity === rarity);
        const list = found.length ? found.map(a => {
            const equipped = (hubState.selectedArtifacts || []).includes(a.id);
            return `<label class="flex items-center gap-2 text-[11px] ${equipped ? 'text-stone-500' : 'text-stone-300'}"><input type="checkbox" ${equipped || !active ? 'disabled' : ''} ${smithSelection.ids.includes(a.id) ? 'checked' : ''} onchange="toggleSmithSacrifice('${a.id}', this.checked)"> ${a.name}${equipped ? ' <span class="italic">(équipé au loadout, non sacrifiable)</span>' : ''}</label>`;
        }).join('') : `<p class="text-[11px] text-stone-500 italic">Aucun artefact ${rarity} trouvé.</p>`;
        return inactiveNote + `<div class="mb-3">
            <div class="flex items-center gap-2 mb-2"><select id="smith-rarity" onchange="setSmithRarity(this.value)" class="bg-infernal-800 border border-infernal-600 rounded px-2 py-1 text-[11px] text-white">${RARITY_ORDER.slice(0, 4).map(x => `<option ${x === rarity ? 'selected' : ''}>${x}</option>`).join('')}</select>
            <span id="smith-counter" class="text-[11px] text-amber-300 font-bold">${smithSelection.ids.length}/${r.count} sélectionnés</span></div>
            <div class="flex flex-col gap-1 mb-2 max-h-40 overflow-y-auto">${list}</div>
            <button id="smith-forge-btn" onclick="companionAction('smith')" ${active && smithSelection.ids.length === r.count ? '' : 'disabled'} class="bg-amber-900 hover:bg-amber-800 text-amber-100 px-2.5 py-1 rounded text-[11px] font-bold transition ${active && smithSelection.ids.length === r.count ? '' : 'opacity-50'}">Forger (${r.count} artefacts choisis${r.doubleChance ? ', ' + r.doubleChance + ' % de double montée' : ''})</button>
            <p class="text-[10px] text-stone-500 mt-1">Les artefacts sacrifiés restent « trouvés » dans le Codex ; les joueurs ne les ont simplement plus sur eux.</p>
        </div>`;
    }
    if (id === 'tricks') return inactiveNote + `<p class="text-[11px] text-stone-400 mb-3">Conservation des relances : <strong class="text-amber-300">${tricksKeepChance(lvl)} %</strong>, tirée automatiquement quand une relance est marquée utilisée${active ? '' : ' (seulement si Kruglo est le compagnon de la run)'}.</p>`;
    if (id === 'scout') return inactiveNote + `<p class="text-[11px] text-stone-400 mb-3">Vision +${lvl} nœud(s), appliquée à la génération du donjon${active ? '' : ' seulement si Bawky est le compagnon de la run'}.</p>`;
    return '';
}

// ================= POINT 10 : SAUVEGARDE ROBUSTE, LOADOUT, COMPAGNONS, POTIONS =================

// --- Export / import ---
function buildExportData() {
    return { ...JSON.parse(JSON.stringify(hubState)), saveVersion: 2, dungeon: JSON.parse(JSON.stringify(dungeonMapState)) };
}
function validateSaveData(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, error: "la sauvegarde n'est pas un objet JSON." };
    const numeric = ['coins','startLevel','xpBonus','currentLevel','currentXp','artifactSlots','passiveBudget','potionsQty','potionsQuality','relaneQuests','relaneLoot','relaneBoss','teleporterMax','runStartFloor'];
    const arrays = ['foundArtifacts','unlockedArtifacts','foundPassives','purchasedPassives','discoveredCompanions','unlockedClassesRaces','inProgressClassesRaces','activeRunQuests','selectedArtifacts','selectedPassives','runHistory','completedRunQuests'];
    let known = 0;
    for (const k of numeric) if (k in data) { known++; if (typeof data[k] !== 'number' || isNaN(data[k])) return { ok: false, error: `le champ « ${k} » doit être un nombre.` }; }
    for (const k of arrays) if (k in data) { known++; if (!Array.isArray(data[k])) return { ok: false, error: `le champ « ${k} » doit être une liste.` }; }
    if ('companions' in data) { known++; if (!data.companions || typeof data.companions !== 'object' || Array.isArray(data.companions)) return { ok: false, error: "le champ « companions » doit être un objet." }; }
    if ('activeCompanion' in data) { known++; if (data.activeCompanion !== null && !['scout','healer','smith','tricks'].includes(data.activeCompanion)) return { ok: false, error: "le champ « activeCompanion » doit être un compagnon connu ou null." }; }
    if ('dungeon' in data && data.dungeon !== null) {
        if (typeof data.dungeon !== 'object' || !Array.isArray(data.dungeon.nodes)) return { ok: false, error: "le donjon inclus est invalide (nodes manquant)." };
    }
    if (!known) return { ok: false, error: "aucun champ de sauvegarde Infernity reconnu." };
    return { ok: true };
}
function applyImportedSave(data) {
    const v = validateSaveData(data);
    if (!v.ok) return v; // état actuel inchangé
    const { dungeon, saveVersion, ...state } = data;
    hubState = { ...JSON.parse(JSON.stringify(DEFAULT_HUB_STATE)), ...state };
    hubState.companions = { ...DEFAULT_HUB_STATE.companions, ...(state.companions || {}) };
    normalizeGroupXp(); normalizeRerolls(); migrateNamesToIds(); normalizeActiveCompanion();
    const cleaned = cleanLoadout();
    let dungeonRestored = false;
    if (dungeon && Array.isArray(dungeon.nodes) && dungeon.nodes.length) {
        dungeonMapState = dungeon;
        saveDungeonState();
        try { renderPlayerDungeonMap(); } catch (e) { console.warn('Donjon restauré mais non affichable :', e); }
        dungeonRestored = true;
    }
    saveHubState();
    return { ok: true, cleaned, dungeonRestored };
}

// --- Nettoyage du loadout ---
// Retire ids inconnus/non débloqués, puis l'excédent en commençant par la
// fin de liste (les derniers choisis partent en premier).
function cleanLoadout() {
    const removed = [];
    const arts = window.ALL_ARTIFACTS || [], pass = window.ALL_PASSIVES || [];
    const nameOf = (cat, id) => (cat.find(i => i.id === id) || {}).name || id;
    hubState.selectedArtifacts = (hubState.selectedArtifacts || []).filter(id => {
        const ok = arts.some(a => a.id === id) && (hubState.unlockedArtifacts || []).includes(id);
        if (!ok) removed.push(nameOf(arts, id));
        return ok;
    });
    while (hubState.selectedArtifacts.length > (hubState.artifactSlots || 0)) {
        removed.push(nameOf(arts, hubState.selectedArtifacts.pop()));
    }
    hubState.selectedPassives = (hubState.selectedPassives || []).filter(id => {
        const ok = pass.some(p => p.id === id) && (hubState.purchasedPassives || []).includes(id);
        if (!ok) removed.push(nameOf(pass, id));
        return ok;
    });
    const costOf = id => (pass.find(p => p.id === id) || {}).cost || 0;
    while (hubState.selectedPassives.reduce((sum, id) => sum + costOf(id), 0) > (hubState.passiveBudget || 0) && hubState.selectedPassives.length) {
        removed.push(nameOf(pass, hubState.selectedPassives.pop()));
    }
    if (removed.length) console.warn('Loadout nettoyé, retiré(s) :', removed.join(', '));
    return removed;
}

// --- Compagnons : valeurs du wiki (fiche Compagnons) ---
function healerPoolDice(teamLevel, campLevel) { // D = 1 + floor((N-1)/5) + (C-1), dés de d4
    return 1 + Math.floor((Math.max(1, teamLevel) - 1) / 5) + (Math.max(1, campLevel) - 1);
}
function rollHealerPool() {
    const dice = healerPoolDice(hubState.currentLevel || 1, hubState.companions.healer || 1);
    const rolls = Array.from({ length: dice }, () => Math.floor(Math.random() * 4) + 1);
    return { dice, rolls, total: rolls.reduce((a, b) => a + b, 0) };
}
function smithRecipe(campLevel) { // 3 artefacts, 2 dès le camp 3 ; +2 raretés : 30 % camp 4, 45 % camp 5
    return { count: campLevel >= 3 ? 2 : 3, doubleChance: campLevel >= 5 ? 45 : (campLevel >= 4 ? 30 : 0) };
}
function tricksKeepChance(campLevel) { return [10, 15, 20, 25, 30][Math.min(5, Math.max(1, campLevel)) - 1]; }
const RARITY_ORDER = ['Commun', 'Peu commun', 'Rare', 'Épique', 'Légendaire'];
function forgeWithSmith(rarity, selectedIds) {
    if (!isCompanionActive('smith')) return { ok: false, error: "Morith n'est pas le compagnon de cette run : forge inactive." };
    const recipe = smithRecipe(hubState.companions.smith || 1);
    const idx = RARITY_ORDER.indexOf(rarity);
    if (idx < 0 || idx >= RARITY_ORDER.length - 1) return { ok: false, error: "Rareté invalide ou déjà légendaire : Morith ne peut pas aller plus haut." };
    const sacrificed = [...new Set(selectedIds || [])];
    if (sacrificed.length !== recipe.count) return { ok: false, error: `Choisissez exactement ${recipe.count} artefacts ${rarity} à sacrifier (${sacrificed.length} sélectionné(s)).` };
    for (const id of sacrificed) {
        const a = (window.ALL_ARTIFACTS || []).find(x => x.id === id);
        if (!a || a.rarity !== rarity || !(hubState.foundArtifacts || []).includes(id)) return { ok: false, error: `Artefact invalide pour cette forge : ${(a && a.name) || id} (doit être ${rarity} et trouvé).` };
        if ((hubState.selectedArtifacts || []).includes(id)) return { ok: false, error: `${a.name} est équipé au loadout : déséquipez-le avant de le sacrifier.` };
    }
    const names = sacrificed.map(id => window.ALL_ARTIFACTS.find(a => a.id === id).name);
    if (!confirm(`Morith va sacrifier : ${names.join(', ')}. Ils resteront « trouvés » dans le Codex, mais les joueurs ne les auront plus sur eux. Continuer ?`)) return { ok: false, error: 'Annulé.' };
    let targetIdx = idx + 1, doubled = false;
    if (recipe.doubleChance && Math.floor(Math.random() * 100) + 1 <= recipe.doubleChance) { targetIdx = Math.min(RARITY_ORDER.length - 1, idx + 2); doubled = true; }
    const pool = (window.ALL_ARTIFACTS || []).filter(a => a.rarity === RARITY_ORDER[targetIdx]);
    const won = pool[Math.floor(Math.random() * pool.length)];
    // Le sacrifice ne retire PAS les artefacts des trouvés/Codex (géré hors plateforme sur Roll20)
    if (!hubState.foundArtifacts.includes(won.id)) hubState.foundArtifacts.push(won.id);
    smithSelection = { rarity, ids: [] };
    saveHubState();
    return { ok: true, sacrificed: names, sacrificedIds: sacrificed, won, doubled };
}
function companionAction(id) {
    const out = document.getElementById('companion-result');
    const show = html => { if (out) out.innerHTML = html; };
    if (!isCompanionActive(id)) { show('<span class="text-red-300">Ce compagnon n\'est pas celui de cette run : effet inactif.</span>'); return; }
    if (id === 'healer') {
        const r = rollHealerPool();
        show(`<strong class="text-emerald-300">Pool de soins de Néli :</strong> ${r.dice}d4 = [${r.rolls.join(', ')}] → <strong>${r.total} PV</strong> à répartir dans l'équipe (ne relève pas les gravement blessés).`);
    } else if (id === 'smith') {
        const sel = document.getElementById('smith-rarity');
        const r = forgeWithSmith(sel ? sel.value : smithSelection.rarity, smithSelection.ids);
        show(r.ok ? `<strong class="text-amber-300">Morith a forgé :</strong> ${r.won.name} (${r.won.rarity}${r.doubled ? ', double montée de rareté !' : ''}) contre ${r.sacrificed.join(', ')}.` : `<span class="text-red-300">${r.error}</span>`);
    }
}

// --- Potions emportées ---
function potionsRemaining() {
    if (hubState.potionsRemaining === null || hubState.potionsRemaining === undefined) hubState.potionsRemaining = hubState.potionsQty || 0;
    return hubState.potionsRemaining;
}
function usePotion() {
    if (potionsRemaining() > 0) hubState.potionsRemaining--;
    else alert("Plus de potion emportée. Le MJ peut quand même en accorder une (override).");
    saveHubState();
}
function grantPotion() { potionsRemaining(); hubState.potionsRemaining++; saveHubState(); }
function renderPotionsPanel() {
    const el = document.getElementById('potions-panel');
    if (!el) return;
    const labels = { 1: 'Normales', 2: 'Supérieures', 3: 'Suprêmes' };
    el.innerHTML = `<div class="flex flex-wrap items-center gap-3 text-xs">
        <span class="text-amber-400 font-bold"><i class="fa-solid fa-flask mr-1"></i>Potions emportées :</span>
        <span class="text-stone-300"><strong class="text-emerald-300">${potionsRemaining()}</strong> / ${hubState.potionsQty || 0} · qualité ${labels[hubState.potionsQuality] || hubState.potionsQuality}</span>
        <button onclick="usePotion()" class="bg-red-900 hover:bg-red-800 text-red-100 px-2 py-0.5 rounded font-bold transition">Utilisée</button>
        <button onclick="grantPotion()" class="bg-emerald-900 hover:bg-emerald-800 text-emerald-100 px-2 py-0.5 rounded font-bold transition">+ offerte</button>
        <span class="text-stone-500">Rechargées en fin de run / à la génération d'une nouvelle run.</span>
    </div>`;
}


// --- INITIALISATION ---
// Les scripts sont chargés en fin de page, après les données : le DOM est
// prêt. On restaure la sauvegarde locale (ou l'état par défaut au premier
// lancement) et on rend toute l'interface, sans import manuel.
loadState();
