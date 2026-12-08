// --- DONNÉES DES CLASSES ET RACES DÉBLOCABLES ---
window.UNLOCKABLE_CLASSES_RACES = [
    { id: 'cls_fighter', type: 'Classe', name: 'Fighter (Guerrier)', room: 'Classe de base', prereq: 'Aucun (Débloqué par défaut)', quest: 'Débloqué dès le lancement de la première run', defaultUnlocked: true },
    { id: 'cls_barbarian', type: 'Classe', name: 'Barbarian (Barbare)', room: 'L\'Arène des Terres Sauvages', prereq: 'Fighter ou Human', quest: 'Terminer 3 combats de difficulté "Difficile"' },
    { id: 'cls_bard', type: 'Classe', name: 'Bard (Barde)', room: 'Le Cabaret des Illusions', prereq: 'Human', quest: 'Visiter 3 salles Mystères différentes' },
    { id: 'cls_cleric', type: 'Classe', name: 'Cleric (Clerc)', room: 'Le Sanctuaire des Étoiles Fuyantes', prereq: 'Human ou Aasimar', quest: 'Soigner 3 blessés dans des contextes narratifs' },
    { id: 'cls_druid', type: 'Classe', name: 'Druid (Druide)', room: 'Le Bosquet Primordial', prereq: 'Fighter ou Ranger', quest: 'Protéger et faire survivre l\'animal allié lors du prochain combat de Boss' },
    { id: 'cls_monk', type: 'Classe', name: 'Monk (Moine)', room: 'Le Temple du Poing Silencieux', prereq: 'Fighter', quest: 'Terminer 3 salles de Défi sans relance' },
    { id: 'cls_paladin', type: 'Classe', name: 'Paladin (Paladin)', room: 'La Citadelle du Serment Sacré', prereq: 'Human ou Fighter', quest: 'Terminer 2 étages entiers sans qu\'aucun personnage ne tombe à 0 PV' },
    { id: 'cls_ranger', type: 'Classe', name: 'Ranger (Rôdeur)', room: 'La Loge des Trappeurs de l\'Ombre', prereq: 'Fighter', quest: 'Suivre les 10 nœuds de traque imposés sans dévier' },
    { id: 'cls_rogue', type: 'Classe', name: 'Rogue (Voleur)', room: 'La Guilde des Ombres', prereq: 'Aucun', quest: 'Vaincre le Boss spécial (Cible de la Guilde) à l\'étage suivant' },
    { id: 'cls_sorcerer', type: 'Classe', name: 'Sorcerer (Ensorceleur)', room: 'La Faille du Sang Magique', prereq: 'Human, Dragonborn ou Tiefling', quest: 'Vaincre 2 boss d\'étage sous l\'emprise de l\'empreinte magique (consomme l\'XP)' },
    { id: 'cls_tactician', type: 'Classe', name: 'Tactician (Tacticien)', room: 'L\'Académie de Guerre', prereq: 'Fighter', quest: 'Remporter 3 combats Moyens ou Difficiles sans perdre plus de la moitié des PV max' },
    { id: 'cls_warlock', type: 'Classe', name: 'Warlock (Occultiste)', room: 'Le Pacte des Abysses Oubliés', prereq: 'Human', quest: 'Effectuer 2 sacrifices d\'artefacts' },
    { id: 'cls_wizard', type: 'Classe', name: 'Wizard (Magicien)', room: 'La Tour des Arcanes Stagnants', prereq: 'Human', quest: 'Collecter des parchemins dans 2 salles de Défi' },

    { id: 'rc_human', type: 'Race', name: 'Human (Humain)', room: 'Race de base', prereq: 'Aucun (Débloqué par défaut)', quest: 'Débloqué dès le lancement de la première run', defaultUnlocked: true },
    { id: 'rc_aasimar', type: 'Race', name: 'Aasimar', room: 'L\'Autel de l\'Aube Céleste', prereq: 'Paladin ou Clerc', quest: 'Gagner 2 combats consécutifs sans tuer d\'ennemis (persuasion / immobilisation)' },
    { id: 'rc_dragonborn', type: 'Race', name: 'Dragonborn (Drakanoïde)', room: 'La Caverne des Braises Éternelles', prereq: 'Fighter ou Sorcerer', quest: 'Terrasser le boss d\'étage uniquement au corps à corps ou sorts de feu' },
    { id: 'rc_dwarf', type: 'Race', name: 'Dwarf (Nain)', room: 'La Forge Profonde des Ancêtres', prereq: 'Fighter ou Barbarian', quest: 'Réactiver les feux sacrés dans 3 salles de Repos ou de Sacrifice d\'artefact' },
    { id: 'rc_elf', type: 'Race', name: 'Elf (Elfe)', room: 'La Canopée des Murmures Éternels', prereq: 'Ranger ou Wizard', quest: 'Contourner et éviter les salles de combat difficiles pendant 10 nœuds consécutifs' },
    { id: 'rc_gnome', type: 'Race', name: 'Gnome', room: 'L\'Atelier des Mécanismes Oubliés', prereq: 'Wizard ou Tactician', quest: 'Offrir et sacrifier un total de 3 artefacts à l\'automate' },
    { id: 'rc_goliath', type: 'Race', name: 'Goliath', room: 'Le Pic des Géants Givrés', prereq: 'Barbarian ou Fighter', quest: 'Progresser sur 3 étages consécutifs sans utiliser de potions de soin' },
    { id: 'rc_halfling', type: 'Race', name: 'Halfling', room: 'Le Terrier Joyeux', prereq: 'Rogue ou Bard', quest: 'Décider de s\'installer dans les terriers (fin de run)' },
    { id: 'rc_orc', type: 'Race', name: 'Orc', room: 'Le Campement de la Horde de Fer', prereq: 'Barbarian ou Fighter', quest: 'Remporter 5 combats de difficulté "Difficile"' },
    { id: 'rc_tiefling', type: 'Race', name: 'Tiefling', room: 'Le Cercle des Cendres Infernales', prereq: 'Warlock ou Sorcerer', quest: 'Accepter de sacrifier 20 PV max sur 2 runs distinctes' }
];
