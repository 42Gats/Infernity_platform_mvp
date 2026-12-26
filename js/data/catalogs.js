// --- CATALOGUES & BOSSES ---
window.ROOM_TYPES = ["Combat (Facile)", "Combat (Moyen)", "Combat (Difficile)", "Mystère", "Défi", "Repos / Sanctuaire", "Salle Spéciale"];

// Combat catalog structured by floor then difficulty: CATALOG_COMBATS_BY_FLOOR[floor][difficulty].
window.CATALOG_COMBATS_BY_FLOOR = {
    1: {
        "Facile": [
            "3 Dryads (600 XP)",
            "6 Orcs (600 XP)",
            "3 Animated Armors (600 XP)",
            "2 Black Bears, 2 Brown Bears (600 XP)",
            "1 Goblin Boss, 4 Goblins, 1 Bugbear (600 XP)",
            "2 Specters, 1 Ghoul (600 XP)",
            "1 Ettercap, 4 Giant Wolf Spiders (650 XP)",
            "3 Imps (600 XP)"
        ],
        "Moyen": [
            "3 Brown Bears, 1 Polar Bear (1050 XP)",
            "1 Manticore, 1 Ankheg (1150 XP)",
            "4 Ghouls, 1 Ghast (1250 XP)",
            "1 Minotaur, 2 Harpies (1100 XP)",
            "1 Hobgoblin Captain, 3 Hobgoblins, 1 Bugbear (1200 XP)",
            "1 Green Hag, 2 Scarecrows (1100 XP)",
            "1 Wight, 2 Ghouls (1100 XP)",
            "1 Hell Hound, 1 Cult Fanatic, 2 Cultists (1200 XP)"
        ],
        "Difficile": [
            "2 Displacer Beasts (1400 XP)",
            "1 Werewolf, 1 Owlbear (1400 XP)",
            "1 Banshee, 1 Specter (1300 XP)",
            "3 Gargoyles (1350 XP)",
            "2 Phase Spiders (1400 XP)",
            "1 Wereboar, 1 Dire Wolf (1300 XP)",
            "2 Hell Hounds (1400 XP)",
            "1 Succubus, 1 Imp (1300 XP)"
        ],
    },
    2: {
        "Facile": [
            "2 Ettins (2200 XP - Étage 2)",
            "2 Black Puddings (2200 XP - Étage 2)",
            "3 Mummies (2100 XP - Étage 2)",
            "5 Ogres (2250 XP - Étage 2)",
            "1 Troll, 1 Ogre (2250 XP - Étage 2)",
            "3 Manticores (2100 XP - Étage 2)",
            "1 Wraith, 2 Specters (2200 XP - Étage 2)",
            "1 Salamander, 4 Magmins (2200 XP - Étage 2)"
        ],
        "Moyen": [
            "3 Wereboars (3300 XP - Étage 2)",
            "1 Chimera, 1 Lamia (3400 XP - Étage 2)",
            "1 Wyvern, 2 Griffons (3200 XP - Étage 2)",
            "4 Gargoyles, 2 Phase Spiders (3200 XP - Étage 2)",
            "1 Troll, 3 Ogres (3150 XP - Étage 2)",
            "1 Bone Naga, 1 Wraith, 1 Specter (3100 XP - Étage 2)",
            "1 Medusa, 2 Gargoyles (3200 XP - Étage 2)",
            "1 Troll, 1 Ettin, 1 Manticore (3600 XP - Étage 2)"
        ],
        "Difficile": [
            "1 Frost Giant, 2 Ice Mephits (4100 XP - Étage 2)",
            "1 Spirit Naga, 2 Specters (4300 XP - Étage 2)",
            "1 T. Rex, 2 Pteranodons (4000 XP - Étage 2)",
            "2 Trolls, 1 Ogre (4050 XP - Étage 2)",
            "1 Chimera, 1 Troll (4100 XP - Étage 2)",
            "1 Young White Dragon, 1 Manticore, 1 Ankheg (3450 XP - Étage 2)",
            "1 Medusa, 1 Gorgon (4100 XP - Étage 2)",
            "1 Hydra, 1 Imp (4100 XP - Étage 2)"
        ],
    },
    3: {
        "Facile": [
            "1 Bulette, 3 Ankhegs (3150 XP - Étage 3)",
            "1 Hill Giant, 2 Ogres (2700 XP - Étage 3)",
            "1 Young Remorhaz, 2 Winter Wolves (3200 XP - Étage 3)",
            "1 Oni, 4 Goblins (3100 XP - Étage 3)",
            "3 Ettercaps, 6 Giant Spiders (2550 XP - Étage 3)",
            "1 Young Black Dragon, 1 Ettercap (2750 XP - Étage 3)",
            "1 Wraith, 1 Banshee (2900 XP - Étage 3)",
            "1 Salamander, 1 Hell Hound, 2 Magmins (2700 XP - Étage 3)"
        ],
        "Moyen": [
            "1 Chimera, 2 Minotaurs (3700 XP - Étage 3)",
            "1 Medusa, 4 Gargoyles (4100 XP - Étage 3)",
            "2 Ettins, 4 Ogres (4000 XP - Étage 3)",
            "6 Wights (4200 XP - Étage 3)",
            "1 Young Green Dragon, 1 Manticore (4600 XP - Étage 3)",
            "1 Medusa, 2 Basilisks (3700 XP - Étage 3)",
            "1 Young Green Dragon, 1 Imp (4100 XP - Étage 3)",
            "2 Bone Nagas, 1 Wraith (4000 XP - Étage 3)"
        ],
        "Difficile": [
            "1 Young Green Dragon, 1 Ettin (5000 XP - Étage 3)",
            "1 Fire Giant, 4 Magmins (5400 XP - Étage 3)",
            "1 Bone Devil, 4 Lemures (5100 XP - Étage 3)",
            "1 Young Black Dragon, 3 Lizardfolk Shamans, 4 Lizardfolk (4650 XP - Étage 3)",
            "1 Medusa, 1 Gorgon, 1 Basilisk (4800 XP - Étage 3)",
            "1 Young Blue Dragon, 1 Imp (5200 XP - Étage 3)",
            "2 Young Black Dragons, 1 Ettercap (5050 XP - Étage 3)",
            "1 Spirit Naga, 1 Bone Naga (5000 XP - Étage 3)"
        ],
    },
    4: {
        "Facile": [
            "1 Hydra, 3 Lizardfolk Shamans (5250 XP - Étage 4)",
            "1 Stone Giant, 4 Ogres (4700 XP - Étage 4)",
            "1 Assassin, 2 Veterans, 3 Thugs (5600 XP - Étage 4)",
            "1 Young Black Dragon, 2 Chuuls (5100 XP - Étage 4)",
            "3 Gorgons (5400 XP - Étage 4)",
            "1 Xorn, 2 Earth Elementals (5400 XP - Étage 4)",
            "2 Medusas, 1 Basilisk (5300 XP - Étage 4)",
            "2 Wraiths, 1 Banshee (4700 XP - Étage 4)"
        ],
        "Moyen": [
            "1 Cloud Giant, 3 Griffons (6350 XP - Étage 4)",
            "1 Spirit Naga, 4 Cult Fanatics (5700 XP - Étage 4)",
            "3 Vampire Spawn, 1 Wight (6100 XP - Étage 4)",
            "1 Abominable Yeti, 2 Polar Bears (5900 XP - Étage 4)",
            "1 Roper, 3 Umber Hulks (7200 XP - Étage 4)",
            "1 Young Red Dragon, 1 Hell Hound (6600 XP - Étage 4)",
            "1 Aboleth, 1 Chuul (7000 XP - Étage 4)",
            "1 Stone Golem, 2 Animated Armors (6300 XP - Étage 4)"
        ],
        "Difficile": [
            "1 Horned Devil, 4 Imps (7300 XP - Étage 4)",
            "1 Cloud Giant, 1 Stone Giant (7900 XP - Étage 4)",
            "1 Young Blue Dragon, 1 Chimera (7300 XP - Étage 4)",
            "2 Hydras (7800 XP - Étage 4)",
            "1 Aboleth, 4 Merrows (7700 XP - Étage 4)",
            "1 Yochlol, 1 Cambion, 1 Succubus, 1 Incubus (6900 XP - Étage 4)",
            "1 Young Blue Dragon, 1 Young Black Dragon (7300 XP - Étage 4)",
            "2 Spirit Nagas (7800 XP - Étage 4)"
        ],
    },
    5: {
        "Facile": [
            "1 Young Red Dragon, 4 Kobolds (6000 XP - Étage 5)",
            "2 Mind Flayers (5800 XP - Étage 5)",
            "1 Frost Giant, 3 Winter Wolves (6000 XP - Étage 5)",
            "3 Trolls (5400 XP - Étage 5)",
            "1 Orc War Chief, 2 Trolls, 3 Bugbears, 2 Orcs (5500 XP - Étage 5)",
            "1 Spirit Naga, 1 Bone Naga, 1 Wight (5700 XP - Étage 5)",
            "2 Medusas, 1 Gorgon (6400 XP - Étage 5)",
            "1 Hydra, 1 Young Black Dragon (6200 XP - Étage 5)"
        ],
        "Moyen": [
            "1 Behir, 2 Ankhegs (8100 XP - Étage 5)",
            "2 Githyanki Knights (7800 XP - Étage 5)",
            "1 Stone Golem, 4 Animated Armors (6700 XP - Étage 5)",
            "3 Vrocks (6900 XP - Étage 5)",
            "4 Wraiths (7200 XP - Étage 5)",
            "1 Young Gold Dragon, 1 Young Brass Dragon (8200 XP - Étage 5)",
            "1 Ultroloth, 1 Imp (8600 XP - Étage 5)",
            "1 Aboleth, 1 Chuul, 1 Merrow (7450 XP - Étage 5)"
        ],
        "Difficile": [
            "1 Behir, 1 Chimera (9500 XP - Étage 5)",
            "1 Aboleth, 1 Mind Flayer (8800 XP - Étage 5)",
            "1 Fire Giant, 6 Hell Hounds (9200 XP - Étage 5)",
            "4 Vrocks (9200 XP - Étage 5)",
            "1 Deva, 2 Gladiators (9500 XP - Étage 5)",
            "1 Adult White Dragon (10000 XP - Étage 5)",
            "1 Behir, 1 Gladiator (9000 XP - Étage 5)",
            "1 Aboleth, 1 Mind Flayer, 1 Intellect Devourer (9250 XP - Étage 5)"
        ],
    },
    6: {
        "Facile": [
            "1 Efreeti, 3 Azers (8550 XP - Étage 6)",
            "1 Remorhaz, 2 Winter Wolves (8600 XP - Étage 6)",
            "1 Roc, 3 Giant Eagles (7800 XP - Étage 6)",
            "1 Gynosphinx, 2 Mummies (8600 XP - Étage 6)",
            "1 Fire Giant, 2 Salamanders (8600 XP - Étage 6)",
            "1 Young Red Dragon, 1 Salamander, 1 Hell Hound (8400 XP - Étage 6)",
            "1 Horned Devil, 1 Barbed Devil (9000 XP - Étage 6)",
            "1 Roc, 1 Giant Eagle, 1 Manticore (8600 XP - Étage 6)"
        ],
        "Moyen": [
            "4 Mind Flayers (11600 XP - Étage 6)",
            "1 Vampire, 2 Vampire Spawn (13600 XP - Étage 6)",
            "1 Storm Giant, 5 Griffons (12250 XP - Étage 6)",
            "5 Cyclopes (11500 XP - Étage 6)",
            "1 Frost Giant, 1 Abominable Yeti, 3 Winter Wolves (11000 XP - Étage 6)",
            "1 Erinyes, 1 Chain Devil (12300 XP - Étage 6)",
            "1 Beholder, 2 Spectators (11400 XP - Étage 6)",
            "1 Death Tyrant, 1 Spectator (12200 XP - Étage 6)"
        ],
        "Difficile": [
            "1 Beholder, 5 Spectators (13500 XP - Étage 6)",
            "1 Vampire, 3 Wraiths, 1 Wight (16100 XP - Étage 6)",
            "1 Rakshasa, 1 Assassin, 2 Veterans (15300 XP - Étage 6)",
            "1 Efreeti, 3 Salamanders (12600 XP - Étage 6)",
            "1 Storm Giant, 1 Fire Giant (15000 XP - Étage 6)",
            "1 Adult Copper Dragon, 1 Young Copper Dragon (15400 XP - Étage 6)",
            "1 Erinyes, 1 Chain Devil, 1 Barbed Devil (14100 XP - Étage 6)",
            "2 Horned Devils (14400 XP - Étage 6)"
        ],
    },
    7: {
        "Facile": [
            "1 Adult White Dragon, 2 Winter Wolves (11400 XP - Étage 7)",
            "1 Adult White Dragon, 1 Young White Dragon (12300 XP - Étage 7)",
            "1 Stone Golem, 1 Clay Golem (10900 XP - Étage 7)",
            "6 Trolls (10800 XP - Étage 7)",
            "1 Cloud Giant, 1 Fire Giant, 1 Hill Giant (11800 XP - Étage 7)",
            "1 Beholder, 1 Spectator (10700 XP - Étage 7)",
            "1 Rakshasa, 1 Cult Fanatic, 1 Imp (10650 XP - Étage 7)",
            "1 Horned Devil, 1 Bone Devil (12200 XP - Étage 7)"
        ],
        "Moyen": [
            "1 Rakshasa, 2 Mages (14600 XP - Étage 7)",
            "1 Mummy Lord, 2 Mummies (14400 XP - Étage 7)",
            "1 Marilith, 4 Imps (15100 XP - Étage 7)",
            "1 Adult Green Dragon (13000 XP - Étage 7)",
            "4 Hydras (15600 XP - Étage 7)",
            "1 Marilith, 1 Imp (15200 XP - Étage 7)",
            "1 Death Tyrant, 2 Spectators (12900 XP - Étage 7)",
            "1 Vampire, 1 Wraith (14800 XP - Étage 7)"
        ],
        "Difficile": [
            "1 Adult Blue Dragon (15000 XP - Étage 7)",
            "1 Nalfeshnee, 2 Vrocks, 1 Barlgura (16400 XP - Étage 7)",
            "1 Horned Devil, 1 Ice Devil (18700 XP - Étage 7)",
            "1 Death Tyrant, 5 Spectators (15000 XP - Étage 7)",
            "1 Adult Black Dragon, 1 Young Black Dragon (14400 XP - Étage 7)",
            "1 Death Slaad, 1 Green Slaad (16900 XP - Étage 7)",
            "1 Marilith, 1 Barlgura (16800 XP - Étage 7)",
            "2 Horned Devils, 1 Barbed Devil (16200 XP - Étage 7)"
        ],
    },
    8: {
        "Facile": [
            "1 Adult Brass Dragon, 2 Mummies (11400 XP - Étage 8)",
            "1 Ice Devil, 4 Lemures (11600 XP - Étage 8)",
            "2 Fire Giants, 3 Hell Hounds (12100 XP - Étage 8)",
            "2 Bone Devils, 2 Barbed Devils (13600 XP - Étage 8)",
            "2 Remorhazes (14400 XP - Étage 8)",
            "1 Adult Brass Dragon, 1 Young Brass Dragon (12300 XP - Étage 8)",
            "1 Vampire, 1 Vampire Spawn (11800 XP - Étage 8)",
            "1 Vampire, 1 Specter (13200 XP - Étage 8)"
        ],
        "Moyen": [
            "1 Adult Bronze Dragon, 2 Merrows (13900 XP - Étage 8)",
            "1 Adult Copper Dragon, 2 Invisible Stalkers (16100 XP - Étage 8)",
            "1 Mummy Lord, 2 Wraiths (16600 XP - Étage 8)",
            "2 Cloud Giants, 3 Hill Giants (15400 XP - Étage 8)",
            "3 Treants (15000 XP - Étage 8)",
            "1 Ultroloth, 1 Arcanaloth (16800 XP - Étage 8)",
            "1 Gray Slaad, 1 Green Slaad, 1 Blue Slaad (16800 XP - Étage 8)",
            "1 Adult Blue Dragon, 1 Wyvern (17300 XP - Étage 8)"
        ],
        "Difficile": [
            "1 Dragon Turtle, 4 Merrows (19800 XP - Étage 8)",
            "1 Androsphinx, 2 Mummies (19400 XP - Étage 8)",
            "1 Goristro, 2 Barbed Devils (21600 XP - Étage 8)",
            "1 Adult Gold Dragon (18000 XP - Étage 8)",
            "1 Storm Giant, 1 Fire Giant, 1 Frost Giant (18900 XP - Étage 8)",
            "1 Adult Silver Dragon, 1 Young Silver Dragon (20000 XP - Étage 8)",
            "1 Balor, 1 Imp (22200 XP - Étage 8)",
            "1 Death Knight, 1 Wraith (19800 XP - Étage 8)"
        ],
    },
    9: {
        "Facile": [
            "1 Adult Red Dragon (18000 XP - Étage 9)",
            "1 Ice Devil, 5 Bearded Devils (15000 XP - Étage 9)",
            "1 Purple Worm, 2 Umber Hulks (16600 XP - Étage 9)",
            "1 Iron Golem, 4 Magmins (15400 XP - Étage 9)",
            "4 Hezrous (15600 XP - Étage 9)",
            "1 Adult Silver Dragon (15000 XP - Étage 9)",
            "1 Adult Copper Dragon, 1 Young Copper Dragon (15400 XP - Étage 9)",
            "1 Vampire, 1 Wraith, 1 Vampire Spawn (16600 XP - Étage 9)"
        ],
        "Moyen": [
            "1 Adult Gold Dragon, 1 Young Gold Dragon (23900 XP - Étage 9)",
            "1 Adult White Dragon, 1 Remorhaz, 1 Frost Giant (21100 XP - Étage 9)",
            "2 Nalfeshnees (20000 XP - Étage 9)",
            "2 Storm Giants (20000 XP - Étage 9)",
            "1 Pit Fiend, 6 Imps (26200 XP - Étage 9)",
            "1 Ancient Brass Dragon (25000 XP - Étage 9)",
            "1 Balor, 1 Barlgura (23800 XP - Étage 9)",
            "1 Pit Fiend, 1 Imp (25200 XP - Étage 9)"
        ],
        "Difficile": [
            "1 Balor, 4 Vrocks (31200 XP - Étage 9)",
            "2 Horned Devils, 1 Ice Devil (25900 XP - Étage 9)",
            "1 Dragon Turtle, 1 Storm Giant (28000 XP - Étage 9)",
            "1 Androsphinx, 1 Gynosphinx (25200 XP - Étage 9)",
            "1 Adult Gold Dragon, 1 Young Silver Dragon, 1 Wyvern (25300 XP - Étage 9)",
            "1 Pit Fiend, 1 Chain Devil (28900 XP - Étage 9)",
            "1 Pit Fiend, 1 Barbed Devil (26800 XP - Étage 9)",
            "1 Balor, 2 Barlguras (25600 XP - Étage 9)"
        ],
    },
    10: {
        "Facile": [
            "1 Death Knight (18000 XP - Étage 10)",
            "1 Adult Blue Dragon, 2 Wyverns (19600 XP - Étage 10)",
            "10 Vampire Spawn (18000 XP - Étage 10)",
            "3 Fire Giants, 3 Hell Hounds (17100 XP - Étage 10)",
            "1 Marilith, 2 Barlguras (18600 XP - Étage 10)",
            "1 Erinyes, 1 Horned Devil, 1 Chain Devil (19500 XP - Étage 10)",
            "1 Marilith, 1 Hezrou (18900 XP - Étage 10)",
            "1 Rakshasa, 1 Horned Devil (17200 XP - Étage 10)"
        ],
        "Moyen": [
            "1 Lich (33000 XP - Étage 10)",
            "1 Balor, 3 Barlguras (27400 XP - Étage 10)",
            "1 Pit Fiend, 3 Barbed Devils (30400 XP - Étage 10)",
            "1 Ancient Brass Dragon, 1 Young Brass Dragon (27300 XP - Étage 10)",
            "1 Goristro, 1 Glabrezu, 1 Hezrou (26900 XP - Étage 10)",
            "1 Ancient White Dragon, 1 Young White Dragon (27300 XP - Étage 10)",
            "1 Pit Fiend, 1 Horned Devil (32200 XP - Étage 10)",
            "1 Planetar (33000 XP - Étage 10)"
        ],
        "Difficile": [
            "1 Solar, 1 Deva (38900 XP - Étage 10)",
            "1 Pit Fiend, 2 Horned Devils (39400 XP - Étage 10)",
            "1 Balor, 1 Marilith (37000 XP - Étage 10)",
            "1 Death Knight, 8 Wraiths (32400 XP - Étage 10)",
            "1 Ancient White Dragon, 1 Adult White Dragon (35000 XP - Étage 10)",
            "1 Ancient Brass Dragon, 1 Adult Brass Dragon (35000 XP - Étage 10)",
            "1 Solar (33000 XP - Étage 10)",
            "1 Lich, 1 Wraith (34800 XP - Étage 10)"
        ],
    },
};

// Flat alias kept for compatibility: each entry is tagged with its floor (explicit " - Étage N" when N > 1).
window.CATALOG_COMBATS = {};
for (const d of ["Facile", "Moyen", "Difficile"]) {
    window.CATALOG_COMBATS[d] = [];
    for (let f = 1; f <= 10; f++) {
        for (const entry of window.CATALOG_COMBATS_BY_FLOOR[f][d]) {
            const tagged = (f > 1 && entry.indexOf("Étage " + f) === -1) ? entry + " - Étage " + f : entry;
            window.CATALOG_COMBATS[d].push(tagged);
        }
    }
}

window.CATALOG_DEFIS = [
    { text: "Défi 1 : Le Pont des Cendres et de la Rouille (Agilité / Dextérité DD 12)", min: 1, max: 3 },
    { text: "Défi 2 : Le Siphon Temporel des Arcanes (Sacrifice de 3 PV max permanent)", min: 2, max: 5 },
    { text: "Défi 3 : Le Tribunal des Murmures et du Tribut (Tribut de 4 PI remboursé à 6 PI si succès)", min: 3, max: 6 },
    { text: "Défi 4 : Le Labyrinthe des Lames Silencieuses (Sacrifice d'un objet/arme magique)", min: 3, max: 7 },
    { text: "Défi 5 : L'Autel du Pacte Sanguin Majeur (Personnage gravement blessé requis)", min: 5, max: 9 },
    { text: "Défi 6 : La Porte des Âmes et des Deniers (Pari de 5 PI remboursé à 7 PI si succès)", min: 4, max: 8 },
    { text: "Défi 7 : La Forge d'Obsidienne Instable (Force / Dextérité DD 12)", min: 1, max: 4 },
    { text: "Défi 8 : Le Puits des Illusions Voraces (Sacrifice d'un objet magique mineur ou d'une potion de soin supérieure)", min: 2, max: 5 },
    { text: "Défi 9 : La Crypte des Chuchotements de Cristal (Tribut de 3 PI remboursé si succès)", min: 3, max: 6 },
    { text: "Défi 10 : Le Pendule du Jugement Inexorable (Sacrifice de 3 PV max permanent)", min: 4, max: 7 },
    { text: "Défi 11 : Le Monolithe des Vents Lacérants (Force / Sagesse DD 17)", min: 5, max: 8 },
    { text: "Défi 12 : Les Chambres de Résonance Abyssale (Sacrifice de 6 PV actuels et 3 PV max)", min: 6, max: 9 },
    { text: "Défi 13 : Le Tombeau des Saphirs Gelés (Tribut de 2 PI remboursé si succès)", min: 2, max: 4 },
    { text: "Défi 14 : L'Épreuve de l'Œil Solaire (Sacrifice d'un bouclier ou d'un miroir de verre)", min: 4, max: 7 },
    { text: "Défi 15 : Le Sépulcre des Chaînes Runiques (4 PI remboursées si succès + 3 PV max d'équipe perdus)", min: 5, max: 8 },
    { text: "Défi 16 : L'Arche des Illusions Funestes (5 PV max + tribut de 6 PI remboursé à 9 PI si succès)", min: 6, max: 10 },
    { text: "Défi 17 : L'Oculus du Jugement Absolu (Sacrifice d'un Artefact rare)", min: 7, max: 10 },
    { text: "Défi 18 : Le Carrefour des Chemins Souterrains (Sagesse / Intelligence DD 12)", min: 1, max: 3 },
    { text: "Défi 19 : Le Brasero des Serments Brisés (1 PI par personnage, +50 % si succès)", min: 2, max: 4 },
    { text: "Défi 20 : La Bascule des Poids Malsains (Sacrifice de 8 PV actuels)", min: 3, max: 5 },
    { text: "Défi 21 : L'Autel des Souvenirs Flétris (Sacrifice d'une potion de soin majeure ou d'un parchemin de niveau 2)", min: 4, max: 6 },
    { text: "Défi 22 : Le Cloître des Échos Enchaînés (Sagesse / Constitution DD 16)", min: 4, max: 7 },
    { text: "Défi 23 : La Porte des Vœux Sanglants (Sacrifice de 4 PV max permanent)", min: 5, max: 8 },
    { text: "Défi 24 : Le Gouffre des Pièces Trompeuses (Tribut de 8 PI remboursé à 12 PI si succès)", min: 5, max: 9 },
    { text: "Défi 25 : La Salle des Miroirs Brisés (Dextérité / Sagesse DD 17)", min: 6, max: 9 },
    { text: "Défi 26 : L'Enclume des Âmes Fortes (Sacrifice de 5 PV actuels et d'une arme magique rare)", min: 6, max: 10 },
    { text: "Défi 27 : Le Sanctuaire des Trois Grâces d'Airain (Tribut de 2 PI remboursé si succès)", min: 1, max: 3 },
    { text: "Défi 28 : La Passerelle des Vents Ignobles (Dextérité / Force DD 13)", min: 2, max: 5 },
    { text: "Défi 29 : Le Tombeau des Runes Oubliées (Sacrifice d'une potion ou d'un parchemin)", min: 3, max: 6 },
    { text: "Défi 30 : La Salle des Chaînes Inoxydables (Sacrifice de 6 PV actuels)", min: 4, max: 7 },
    { text: "Défi 31 : L'Autel des Lamentations Célestes (Tribut de 5 PI remboursé à 7 PI si succès)", min: 5, max: 8 },
    { text: "Défi 32 : Le Monolithe des Sables Rouges (Constitution / Intelligence DD 18)", min: 6, max: 9 },
    { text: "Défi 33 : La Crypte des Sœurs de Pierre (Sacrifice de 5 PV max permanent)", min: 7, max: 10 },
    { text: "Défi 34 : Le Sépulcre des Illusions Royales (Intelligence / Sagesse DD 15)", min: 3, max: 6 },
    { text: "Défi 35 : L'Autel du Sang Versé (Sacrifice de 10 PV actuels)", min: 4, max: 7 },
    { text: "Défi 36 : Le Marchand aux Trois Visages (Tromperie / Intuition DD 12)", min: 1, max: 3 },
    { text: "Défi 37 : La Procession des Pénitents Aveugles (Test de groupe de Discrétion DD 11)", min: 1, max: 3 },
    { text: "Défi 38 : La Serrure des Mille Dents (Gage de 2 PI remboursé à 3 PI si succès)", min: 1, max: 4 },
    { text: "Défi 39 : Le Chien des Braises Endormi (Sacrifice de 4 PV actuels)", min: 1, max: 3 },
    { text: "Défi 40 : Le Jardin des Cendres Fertiles (Nature / Survie DD 13, choix moral)", min: 1, max: 4 },
    { text: "Défi 41 : Le Théâtre des Âmes Captives (Sacrifice d'un objet personnel ou mineur)", min: 2, max: 5 },
    { text: "Défi 42 : La Bombe des Alchimistes Damnés (Épreuve en 3 rounds, DD 15)", min: 3, max: 6 },
    { text: "Défi 43 : Le Passeur des Regrets (Sacrifice de 2 PV max, choix moral)", min: 2, max: 5 },
    { text: "Défi 44 : Le Bal Masqué des Damnés (Test de groupe, gage de 6 PI remboursé à 9 PI si succès)", min: 6, max: 9 },
    { text: "Défi 45 : L'Escalier des Mille Marches Brûlantes (Sacrifice de 8 PV actuels, épreuve en 2 rounds)", min: 7, max: 10 },
    { text: "Défi 46 : La Forêt des Pendus Chantants (Sacrifice d'un artefact peu commun)", min: 6, max: 9 },
    { text: "Défi 47 : Le Chœur des Anges Déchus (Sacrifice d'un artefact rare)", min: 8, max: 10 },
    { text: "Défi 48 : La Veillée des Noms Effacés (Sacrifice de 5 PV max permanent, test de groupe)", min: 8, max: 10 },
    { text: "Défi 49 : La Banque des Âmes Insolvables (Pari de 10 PI remboursé à 15 PI si succès)", min: 8, max: 10 },
    { text: "Défi 50 : Le Coffre du Geôlier Aveugle (Discrétion / Escamotage DD 19, épreuve en 3 rounds)", min: 8, max: 10 }
];

window.CATALOG_MYSTERES = [
    // Classes
    "Mystère Classe : La Guilde des Ombres (Déblocage Rogue / Cible de Guilde)",
    "Mystère Classe : L'Arène des Terres Sauvages (Déblocage Barbarian)",
    "Mystère Classe : Le Cabaret des Illusions (Déblocage Bard)",
    "Mystère Classe : Le Sanctuaire des Étoiles Fuyantes (Déblocage Clerc)",
    "Mystère Classe : Le Bosquet Primordial (Déblocage Druid)",
    "Mystère Classe : Le Temple du Poing Silencieux (Déblocage Monk)",
    "Mystère Classe : La Citadelle du Serment Sacré (Déblocage Paladin)",
    "Mystère Classe : La Loge des Trappeurs de l'Ombre (Déblocage Ranger)",
    "Mystère Classe : La Faille du Sang Magique (Déblocage Sorcerer)",
    "Mystère Classe : L'Académie de Guerre (Déblocage Tactician)",
    "Mystère Classe : Le Pacte des Abysses Oubliés (Déblocage Warlock)",
    "Mystère Classe : La Tour des Arcanes Stagnants (Déblocage Wizard)",
    // Races
    "Mystère Race : L'Autel de l'Aube Céleste (Déblocage Aasimar)",
    "Mystère Race : La Caverne des Braises Éternelles (Déblocage Dragonborn)",
    "Mystère Race : La Forge Profonde des Ancêtres (Déblocage Dwarf)",
    "Mystère Race : La Canopée des Murmures Éternels (Déblocage Elf)",
    "Mystère Race : L'Atelier des Mécanismes Oubliés (Déblocage Gnome)",
    "Mystère Race : Le Pic des Géants Givrés (Déblocage Goliath)",
    "Mystère Race : Le Terrier Joyeux (Déblocage Halfling)",
    "Mystère Race : Le Campement de la Horde de Fer (Déblocage Orc)",
    "Mystère Race : Le Cercle des Cendres Infernales (Déblocage Tiefling)",
    // Compagnons
    "Mystère Compagnon : Le Perchoir du Guetteur Solitaire (Déblocage Bawky - L'Éclaireur)",
    "Mystère Compagnon : L'Infirmerie de la Clairière Souterraine (Déblocage Néli - Le Soigneur)",
    "Mystère Compagnon : L'Ancienne Forge Abandonnée (Déblocage Morith - Le Forgeron)",
    "Mystère Compagnon : La Tente de Jeu Clandestine (Déblocage Kruglo - Le Tricheur)"
];

// Renforts selon le nombre de joueurs : le catalogue est calibré pour
// 3 joueurs (minimum). À 4 joueurs, chaque salle de combat reçoit un
// renfort ; à 5 joueurs, deux renforts. Valeur visée : environ 30 % du
// budget de la salle par joueur supplémentaire.
window.COMBAT_REINFORCEMENTS = {
    1:  { "Facile": { text: "1 Brown Bear", xp: 200 }, "Moyen": { text: "2 Ghouls", xp: 400 }, "Difficile": { text: "1 Gargoyle", xp: 450 } },
    2:  { "Facile": { text: "1 Mummy", xp: 700 }, "Moyen": { text: "1 Wereboar", xp: 1100 }, "Difficile": { text: "2 Ogres", xp: 900 } },
    3:  { "Facile": { text: "2 Ankhegs", xp: 900 }, "Moyen": { text: "3 Gargoyles", xp: 1350 }, "Difficile": { text: "2 Minotaurs", xp: 1400 } },
    4:  { "Facile": { text: "1 Gorgon", xp: 1800 }, "Moyen": { text: "1 Vampire Spawn", xp: 1800 }, "Difficile": { text: "1 Stone Giant", xp: 2900 } },
    5:  { "Facile": { text: "1 Troll", xp: 1800 }, "Moyen": { text: "1 Vrock", xp: 2300 }, "Difficile": { text: "1 Chimera", xp: 2300 } },
    6:  { "Facile": { text: "3 Azers", xp: 2100 }, "Moyen": { text: "1 Mind Flayer", xp: 2900 }, "Difficile": { text: "1 Assassin", xp: 3900 } },
    7:  { "Facile": { text: "2 Trolls", xp: 3600 }, "Moyen": { text: "1 Mage, 1 Mummy", xp: 3900 }, "Difficile": { text: "1 Barlgura, 1 Vrock", xp: 4100 } },
    8:  { "Facile": { text: "2 Barbed Devils", xp: 3600 }, "Moyen": { text: "1 Invisible Stalker", xp: 3900 }, "Difficile": { text: "1 Stone Giant, 1 Hill Giant", xp: 4700 } },
    9:  { "Facile": { text: "1 Hezrou", xp: 3900 }, "Moyen": { text: "1 Remorhaz", xp: 7200 }, "Difficile": { text: "1 Horned Devil", xp: 7200 } },
    10: { "Facile": { text: "3 Vampire Spawn", xp: 5400 }, "Moyen": { text: "1 Goristro", xp: 10000 }, "Difficile": { text: "1 Horned Devil, 1 Barbed Devil", xp: 9000 } }
};

window.CATALOG_SPECIALES = [
    "Salle de Sacrifice d'Artefact (Permet de sacrifier un objet pour l'acquisition permanente au Hub)",
    "Salle de Résurrection (Ressuscite exactement 1 personnage gravement blessé avec tous ses PV)",
    "Sanctuaire de Repos Long (Nœud 0 de l'étage - Récupération complète)",
    "Salle de Repos Intermédiaire (Repos court et récupération de dés de vie)"
];

window.FLOOR_BOSSES = {
    1: "Le Gardien des Chaînes (Colosse de fer et de pierre aux chaînes magiques entravantes)",
    2: "L'Araignée Tisse-Rêves (Créature arachnide manipulant illusions et sommeil)",
    3: "Malakor, le Seigneur Cendré (Roi déchu enflammé en 2 phases martiales)",
    4: "L'Hydre des Abysses Oubliés (Serpentine à têtes multiples aux attaques élémentaires)",
    5: "La Sentinelle Temporelle (Automate géant manipulant l'initiative et le flux temporel)",
    6: "Le Tyran de Cristal (Entité cristalline invulnérable protégeant ses prismes de lumière)",
    7: "Le Maître des Ombres et des Échos (Assassin polymorphe se dupliquant à l'infini)",
    8: "Le Colosse de Magma et de Fer (Démon de lave fusionné à une machinerie sur-activée)",
    9: "L'Archonte du Vide Primordial (Entité cosmique modifiant la gravité et les lois physiques)",
    10: "L'Architecte des Abysses (Boss final à 3 phases synthétisant tous les dangers du donjon)"
};
