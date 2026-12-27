/* Clients et rivaux : route = usage réel, flat / hill en km/h, km = durée de vie attendue */
const CLIENTS = {
  etudiant: { ty: 'velo', n: 'Karim, étudiant', t: 'J\'ai 12 km de plat tous les matins et je pars toujours en retard. Il faut que ça file. Je ne ferai pas l\'entretien.', route: 'plat', load: 5, km: 250, flat: 48, pay: 205 },
  facteur: { ty: 'velo', n: 'Mme Ferrand, factrice', t: 'Vingt kilos de sacoches et la côte de l\'église deux fois par tournée. La vitesse, je m\'en moque.', route: 'cote', load: 20, km: 300, hill: 17, pay: 245 },
  maraich: { ty: 'velo', n: 'Paulo, maraîcher', t: 'Je charge des cagettes, presque quarante kilos, et je roule toute la saison. Une panne, c\'est une matinée perdue.', route: 'mixte', load: 38, km: 480, hill: 13, pay: 315 },
  coureur: { ty: 'velo', n: 'Lucas, qui court le dimanche', t: 'C\'est pour la montée du village. Il me faut des reprises et de la vitesse en côte. Après la course, je le rouvre de toute façon.', route: 'cote', load: 0, km: 60, hill: 34, pay: 365 },
  voyage: { ty: 'velo', n: 'Anne, qui part loin', t: 'Je fais Lyon-Brest par les petites routes, avec une tente. Je veux arriver au bout, sans me traîner.', route: 'mixte', load: 14, km: 700, flat: 41, hill: 12, pay: 415 },
  lycee: { ty: 'mob', n: 'Inès, première mobylette', t: 'Je veux doubler le bus dans la ligne droite. Mes parents veulent qu\'elle ne tombe pas en panne avant l\'été.', route: 'plat', load: 0, km: 500, flat: 68, pay: 635 },
  pizza: { ty: 'mob', n: 'Sami, livreur de pizzas', t: 'Ça monte, ça descend, ça redémarre toute la soirée avec la caisse à l\'arrière. Si elle peine dans la côte, c\'est froid à l\'arrivée.', route: 'cote', load: 25, km: 600, hill: 42, pay: 745 },
  garde: { ty: 'mob', n: 'Le garde-champêtre', t: 'Je fais tous les chemins de la commune, avec le matériel. Il me la faut pour des années.', route: 'mixte', load: 35, km: 1000, hill: 26, pay: 880 },
  cross: { ty: 'mob', n: 'Théo, courses de prairie', t: 'Deux manches et on change le moteur. Je veux que ça arrache.', route: 'cote', load: 0, km: 80, hill: 60, pay: 925 },
  messager: { ty: 'moto', n: 'Claire, coursière', t: 'De la nationale toute la journée, trois sacoches. Rapide, mais surtout pas au garage un jour sur deux.', route: 'nationale', load: 30, km: 1000, flat: 108, pay: 1750 },
  montagne: { ty: 'moto', n: 'Refuge du Grand Colombier', t: 'On monte le col avec soixante kilos de vivres. Elle chauffe toujours avant le sommet, celle qu\'on a.', route: 'col', load: 60, km: 700, hill: 62, pay: 1950 },
  pilote: { ty: 'moto', n: 'Équipe Borel, course de côte', t: 'Une saison de montées. On la rouvre toutes les semaines, alors poussez-la.', route: 'col', load: 0, km: 100, hill: 98, pay: 2500 },
  tour: { ty: 'moto', n: 'Marc et Lise, tour d\'Europe', t: 'On part à deux, avec les bagages. On ne veut pas rentrer en dépanneuse.', route: 'mixte', load: 85, km: 1500, flat: 88, hill: 50, pay: 2400 },
  famille: { ty: 'auto', n: 'Famille Roche', t: 'Trois enfants, le coffre plein, les vacances par la nationale. Elle doit durer.', route: 'nationale', load: 220, km: 1500, flat: 112, pay: 8200 },
  artisan: { ty: 'auto', n: 'Vidal, plombier', t: 'Trois cents kilos d\'outils et des chantiers dans les hauteurs. Peu importe si elle est laide.', route: 'cote', load: 300, km: 1200, hill: 48, pay: 8600 },
  taxi: { ty: 'auto', n: 'Taxis de la gare', t: 'Du plat, toute la journée, tous les jours. Une voiture arrêtée ne rapporte rien.', route: 'plat', load: 150, km: 2000, flat: 98, pay: 9000 },
  eleveur: { ty: 'auto', n: 'Domaine Ollier, éleveuse', t: 'Des prés trempés et un chemin raide jusqu\'à la bergerie, avec les sacs d\'aliment. Les voitures normales patinent à mi-pente.', route: 'chemin', load: 220, km: 900, hill: 13, pay: 10800 },
  carriere: { ty: 'auto', n: 'Carrière Meunier', t: 'Il me faut une benne derrière, et quatre cent cinquante kilos dedans sans que le châssis plie.', route: 'mixte', load: 450, km: 1300, hill: 30, req: ['ar', 1, 'Sans benne, je la charge où ?'], pay: 10200 },
  mairie: { ty: 'auto', n: 'Mairie, ramassage de nuit', t: 'Des arrêts toute la nuit sous les fenêtres. On veut une machine hybride, qui redémarre sans réveiller personne.', route: 'ville', load: 180, km: 1400, req: ['hy', 3, 'Elle réveille tout le quartier, il fallait un vrai moteur électrique.'], flat: 60, pay: 13500 },
  sport: { ty: 'auto', n: 'M. Delmas, amateur de sport', t: 'Je veux monter le col plus vite que mon beau-frère. Et qu\'elle soit basse.', route: 'col', load: 0, km: 300, hill: 112, low: 1.24, pay: 11500 },
};
const ORDERS = { velo: ['etudiant', 'facteur', 'maraich', 'coureur', 'voyage'], mob: ['lycee', 'pizza', 'garde', 'cross'], moto: ['messager', 'montagne', 'pilote', 'tour'], auto: ['famille', 'artisan', 'taxi', 'sport', 'carriere', 'eleveur', 'mairie'] };
if (typeof module !== 'undefined') module.exports = { CLIENTS, ORDERS };
