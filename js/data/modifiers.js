// --- MODIFICATEURS DE SALLES DE COMBAT ---
// Source unique (voir DATA.md). Ids stables : ne jamais modifier, réutiliser
// ni renuméroter. Effets appliqués uniquement aux ennemis de la salle.
// values = paliers par étage [1-3, 4-7, 8-10], substitués à {v} dans desc.
window.MODIFIER_ELEMENTS = ['feu', 'froid', 'foudre', 'acide', 'poison', 'nécrotique', 'radiant', 'psychique', 'tonnerre', 'force'];

window.ROOM_MODIFIERS = [
    { id: 'mod_fureur', name: 'Fureur', family: 'Offensif', icon: 'fa-fire', values: [1, 2, 3], desc: '+{v} aux jets d’attaque des ennemis.' },
    { id: 'mod_brutalite', name: 'Brutalité', family: 'Offensif', icon: 'fa-hammer', values: [2, 4, 6], desc: '+{v} aux dégâts des ennemis.' },
    { id: 'mod_frenesie', name: 'Frénésie', family: 'Offensif', icon: 'fa-bolt', desc: 'Sous 50 % de leurs PV, les ennemis peuvent attaquer en action bonus.' },
    { id: 'mod_precision', name: 'Précision', family: 'Offensif', icon: 'fa-crosshairs', desc: 'Les ennemis infligent un critique sur un 19 ou un 20 naturel.' },
    { id: 'mod_peau_de_pierre', name: 'Peau de pierre', family: 'Défensif', icon: 'fa-shield-halved', desc: '+2 à la classe d’armure des ennemis.' },
    { id: 'mod_vitalite', name: 'Vitalité infernale', family: 'Défensif', icon: 'fa-heart', desc: '+25 % de points de vie pour les ennemis.' },
    { id: 'mod_bouclier_magique', name: 'Bouclier magique', family: 'Défensif', icon: 'fa-wand-sparkles', desc: 'Avantage aux jets de sauvegarde des ennemis contre les sorts.' },
    { id: 'mod_regeneration', name: 'Régénération', family: 'Défensif', icon: 'fa-seedling', values: [3, 6, 10], desc: 'Au début de leur tour, les ennemis récupèrent {v} PV (sauf s’ils ont subi des dégâts de feu ou d’acide depuis leur dernier tour).' },
    { id: 'mod_resistance', name: 'Résistance élémentaire', family: 'Élémentaire', icon: 'fa-droplet', element: true, desc: 'Les ennemis ont la résistance aux dégâts de {element}.' },
    { id: 'mod_immunite', name: 'Immunité élémentaire', family: 'Élémentaire', icon: 'fa-ban', element: true, difficileOnly: true, desc: 'Les ennemis ont l’immunité aux dégâts de {element}.' },
    { id: 'mod_celerite', name: 'Célérité', family: 'Mobilité', icon: 'fa-wind', desc: '+10 feet de déplacement et avantage aux jets d’initiative pour les ennemis.' },
    { id: 'mod_insaisissable', name: 'Insaisissable', family: 'Mobilité', icon: 'fa-ghost', desc: 'Les attaques d’opportunité contre les ennemis sont impossibles.' },
    { id: 'mod_epines', name: 'Épines', family: 'Mobilité', icon: 'fa-triangle-exclamation', values: [2, 4, 6], desc: 'Un attaquant au corps à corps qui touche un ennemi subit {v} dégâts perforants.' },
    { id: 'mod_volatile', name: 'Volatile', family: 'Mobilité', icon: 'fa-bomb', values: [5, 10, 15], desc: 'À leur mort, les ennemis explosent : {v} dégâts de feu dans un rayon de 10 feet (jet de sauvegarde de Dextérité DD 13 pour moitié).' },
    { id: 'mod_sanguinaire', name: 'Sanguinaire', family: 'Mobilité', icon: 'fa-droplet', values: [2, 4, 6], desc: 'Quand un ennemi inflige des dégâts, il récupère {v} PV.' },
    { id: 'mod_colossal', name: 'Colossal', family: 'Mobilité', icon: 'fa-up-right-and-down-left-from-center', desc: 'Taille des ennemis augmentée d’une catégorie, +25 % de PV et allonge +5 feet.' }
];

// Probabilités de tirage par difficulté (le boss n’a jamais de modificateur).
window.MODIFIER_CHANCES = {
    'Facile':    { first: 0.25, second: 0 },
    'Moyen':     { first: 0.50, second: 0 },
    'Difficile': { first: 0.75, second: 0.25 }
};
