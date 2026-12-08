// --- CLASSES & RACES TRACKER ---
function renderUnlockables() {
    const typeFilter = document.getElementById('unlockable-type-filter') ? document.getElementById('unlockable-type-filter').value : 'all';
    const container = document.getElementById('unlockables-container');
    if (!container) return;
    container.innerHTML = '';

    if (!hubState.unlockedClassesRaces) hubState.unlockedClassesRaces = [];
    if (!hubState.inProgressClassesRaces) hubState.inProgressClassesRaces = [];

    const list = window.UNLOCKABLE_CLASSES_RACES.filter(item => typeFilter === 'all' || item.type === typeFilter);

    list.forEach(item => {
        const isDefault = item.defaultUnlocked === true;
        const isUnlocked = isDefault || hubState.unlockedClassesRaces.includes(item.id);
        const isInProgress = !isDefault && hubState.inProgressClassesRaces.includes(item.id);

        const card = document.createElement('div');
        card.className = `border rounded-xl p-4 flex flex-col justify-between ${isUnlocked ? 'bg-infernal-900/90 border-emerald-700/60' : (isInProgress ? 'bg-infernal-900/90 border-amber-700/60' : 'bg-infernal-900/40 border-infernal-800 opacity-75')}`;

        if (!isUnlocked && !isInProgress && !mjUnlocked) {
            card.innerHTML = `
                <div>
                    <div class="flex justify-between items-start mb-2">
                        <h4 class="font-bold text-stone-500 text-sm">??? (Inconnu)</h4>
                        <span class="text-[10px] px-2 py-0.5 rounded border bg-stone-800 text-stone-400 border-stone-600">${item.type}</span>
                    </div>
                    <p class="text-xs text-stone-600 italic mb-3">Salle mystère non découverte.</p>
                </div>
                <div class="text-[11px] text-stone-600 pt-2 border-t border-infernal-800">Statut : Bloqué (???)</div>
            `;
        } else {
            let statusBadge = `<span class="text-stone-500">Bloqué</span>`;
            if (isUnlocked) statusBadge = `<span class="text-emerald-400 font-bold">Débloqué ✅ ${isDefault ? '(Par défaut)' : ''}</span>`;
            else if (isInProgress) statusBadge = `<span class="text-amber-400 font-medium">En cours ⏳</span>`;

            let actionHtml = '';
            if (mjUnlocked) {
                if (isDefault) {
                    actionHtml = `<span class="text-emerald-400 font-bold text-[10px]">Débloqué par défaut (Fixe)</span>`;
                } else {
                    const safeId = item.id;
                    actionHtml = `
                        <div class="flex gap-1 items-center flex-wrap justify-end">
                            <button onclick="mjToggleUnlockableProgress('${safeId}')" class="px-2 py-1 rounded text-[10px] font-bold ${isInProgress ? 'bg-amber-900 text-amber-200' : 'bg-stone-700 text-stone-300'}">${isInProgress ? 'En cours ✅' : 'Marquer En cours'}</button>
                            <button onclick="mjToggleUnlockable('${safeId}')" class="px-2 py-1 rounded text-[10px] font-bold ${isUnlocked ? 'bg-emerald-900 text-emerald-200' : 'bg-stone-800 text-stone-400'}">${isUnlocked ? 'Débloqué ✅' : 'Valider Déblocage'}</button>
                        </div>
                    `;
                }
            } else {
                actionHtml = statusBadge;
            }

            card.innerHTML = `
                <div>
                    <div class="flex justify-between items-start mb-2">
                        <h4 class="font-bold text-white text-sm">${item.name}</h4>
                        <span class="text-[10px] px-2 py-0.5 rounded border ${item.type === 'Classe' ? 'bg-purple-950 text-purple-300 border-purple-700' : 'bg-blue-950 text-blue-300 border-blue-700'}">${item.type}</span>
                    </div>
                    <div class="text-xs text-stone-300 space-y-1 mb-3">
                        <div><strong class="text-amber-400">Salle :</strong> ${item.room}</div>
                        <div><strong class="text-stone-400">Prérequis :</strong> ${item.prereq}</div>
                        <div class="bg-infernal-950/80 p-2 rounded border border-infernal-800 mt-2">
                            <span class="text-[10px] uppercase font-bold text-amber-500 block mb-0.5">Quête / Épreuve :</span>
                            <p class="text-[11px] text-stone-200 italic">${item.quest}</p>
                        </div>
                    </div>
                </div>
                <div class="pt-2 border-t border-infernal-800 flex justify-between items-center text-[11px]">
                    <span class="text-stone-400">Statut :</span>
                    ${actionHtml}
                </div>
            `;
        }
        container.appendChild(card);
    });
}

function mjToggleUnlockableProgress(id) {
    const item = window.UNLOCKABLE_CLASSES_RACES.find(i => i.id === id);
    if (item && item.defaultUnlocked) return;

    if (!hubState.inProgressClassesRaces) hubState.inProgressClassesRaces = [];
    const idx = hubState.inProgressClassesRaces.indexOf(id);
    if (idx > -1) {
        hubState.inProgressClassesRaces.splice(idx, 1);
    } else {
        hubState.inProgressClassesRaces.push(id);
    }
    saveHubState();
}

function mjToggleUnlockable(id) {
    const item = window.UNLOCKABLE_CLASSES_RACES.find(i => i.id === id);
    if (item && item.defaultUnlocked) return;

    if (!hubState.unlockedClassesRaces) hubState.unlockedClassesRaces = [];
    if (!hubState.inProgressClassesRaces) hubState.inProgressClassesRaces = [];

    const idx = hubState.unlockedClassesRaces.indexOf(id);
    if (idx > -1) {
        hubState.unlockedClassesRaces.splice(idx, 1);
    } else {
        hubState.unlockedClassesRaces.push(id);
    }
    saveHubState();
}
