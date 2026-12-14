/* =====================================================================
   CONTENU FIXE DE L'APPLICATION (règlements, code pénal, lore…)
   Pour modifier un texte : change-le ici, puis envoie le fichier sur GitHub
   et augmente VERSION dans sw.js pour que les téléphones se mettent à jour.
   Les actualités, entreprises, groupes et streamers viennent du site
   (panel staff) : rien à modifier ici pour eux.
   ===================================================================== */
window.RL_CONTENT = {
  rules: {
    rp: {
      icon: "🎭",
      title: "RP de base",
      intro: "Les fondamentaux à connaître avant toute scène.",
      sections: [
        {
          id: "lexique",
          title: "📖 Lexique RP",
          glossary: [
            ["RP · RolePlay", "Interpréter un personnage cohérent dans un univers fictif."],
            ["IC / OOC", "IC concerne le personnage ; OOC ou HRP concerne le joueur."],
            ["Safe zone", "Zone protégée où les actes hostiles et scènes illégales sont interdits."],
            ["Scène RP", "Interaction entre personnages qui doit être jouée jusqu'à sa conclusion."],
            ["Staff / REC", "Le staff modère le serveur ; une REC est un enregistrement d'une scène."],
          ],
        },
        {
          id: "notions",
          title: "🧠 Notions RP",
          glossary: [
            ["MetaGaming (MG)", "Utiliser en jeu une information obtenue hors RP."],
            ["PowerGaming (PG)", "Forcer une action irréaliste ou une conséquence à un autre joueur."],
            ["Fail RP", "Action incohérente avec l'univers ou la situation."],
            ["Fear RP / VDL", "Prendre en compte les risques et protéger la vie de son personnage."],
            ["Force RP", "Ne pas forcer d'autres joueurs à participer à un RP spécifique pendant une période prolongée, surtout si cela les met mal à l'aise."],
            ["Cohérence RP", "Incarner pleinement votre personnage en respectant sa biographie et son histoire, y compris le choix de noms appropriés."],
            ["No Pain RP", "Ne pas jouer les blessures ou leurs conséquences."],
            ["Raccourcis RP", "Éviter de faire des suppositions hâtives basées sur des apparences ou des stéréotypes."],
            ["RDM / VDM", "Attaquer sans raison RP ; utiliser volontairement un véhicule contre un joueur."],
            ["Copbait", "Éviter de provoquer les forces de l'ordre de manière inappropriée dans le but de déclencher une course-poursuite."],
            ["Carkill", "Tuer ou blesser intentionnellement un joueur en utilisant un véhicule de manière inappropriée."],
            ["Freekill", "Tuer un joueur sans raison valable est strictement interdit. Les insultes ou les disputes ne justifient pas un tel acte."],
            ["MassRP", "N’oubliez pas que la ville est peuplée : vos actions peuvent être observées à tout moment. Même sans EMS visible, ne circulez pas librement dans l’hôpital."],
          ],
        },
        {
          id: "bases",
          title: "✅ Règles basiques",
          list: [
            "Créez un personnage cohérent et jouez-le en toutes circonstances.",
            "Donnez une raison RP à vos actions et laissez aux autres une possibilité de répondre.",
            "Respectez la peur, la douleur, les blessures, la mort et les conséquences logiques.",
            "Ne mélangez jamais les informations IC et OOC.",
            "Ne quittez pas une scène pour éviter ses conséquences.",
            "Ne sabotez pas une scène et ne vous ajoutez pas sans justification.",
            "Les bugs, glitchs, triches et logiciels donnant un avantage sont interdits.",
            "Le respect des joueurs est obligatoire.",
          ],
        },
      ],
    },
    legal: {
      icon: "⚖️",
      title: "Légal",
      intro: "Les règles générales applicables à tous les joueurs.",
      sections: [
        {
          id: "general",
          title: "01 · Comportement général & respect",
          list: [
            "Le respect est obligatoire en jeu comme hors jeu.",
            "Harcèlement, insultes, discrimination et comportement toxique sont interdits.",
            "Il est interdit de sortir du personnage sans raison valable en zone RP active.",
          ],
        },
        {
          id: "roleplay",
          title: "02 · Règles de roleplay",
          list: [
            "Le PowerGaming et le MetaGaming sont interdits.",
            "Le Value of Life est obligatoire en toutes circonstances.",
            "Les interactions avec les services d'urgence doivent rester réalistes.",
            "Les zones de spawn sont neutres et aucun acte hostile n'y est autorisé.",
          ],
        },
        {
          id: "vehicules",
          title: "03 · Véhicules & conduite",
          list: [
            "Le VDM est interdit.",
            "Respectez le code de la route sauf situation RP justifiée.",
            "Un véhicule ne doit pas être utilisé comme arme ou pour bloquer un accès sans justification.",
          ],
        },
        {
          id: "communication",
          title: "04 · Communication & signalements",
          list: [
            "Tout bug ou abus doit être signalé au staff via le Discord officiel.",
            "L'exploitation de bugs ou glitchs est bannissable.",
            "Les tickets sont réservés aux problèmes urgents.",
            "Les recours après sanction passent par le canal Discord dédié.",
          ],
        },
      ],
    },
    illegal: {
      icon: "🚫",
      title: "Illégal",
      intro: "Les règles des activités et organisations illégales.",
      sections: [
        {
          id: "braquages",
          title: "01 · Braquages",
          list: [
            "Les braquages doivent avoir une raison RP cohérente.",
            "Le loot des otages est interdit avant, pendant et après une scène.",
            "Les plans mules sont réservés aux véhicules Vans et interdits pour les petites scènes.",
            "Les négociateurs ne peuvent pas être pris en otage sans accord du staff ou dossier validé.",
          ],
        },
        {
          id: "drogues",
          title: "02 · Drogues & transactions",
          list: [
            "La récolte, la production et le transfert utilisent un véhicule autorisé.",
            "Les ventes sont interdites à moto, à vélo, en quad et en zone safe.",
            "Un conflit préalable est obligatoire pour attaquer une cargaison.",
            "Les transactions ne se font ni en instance, ni près des quartiers, entrepôts, laboratoires ou zones safe.",
          ],
        },
        {
          id: "otages",
          title: "03 · Prises d'otages",
          list: [
            "Une prise d'otage est autorisée dans un conflit RP ou une scène de braquage.",
            "La rançon est limitée à 10 000 $ par otage et 25 000 $ par prise d'otage.",
            "Le freeloot, les faux otages et le retrait bancaire forcé sont interdits.",
            "Les sommations doivent laisser une porte de sortie RP.",
            "Le Fear Otage est obligatoire.",
          ],
        },
        {
          id: "organisations",
          title: "04 · Organisations & indépendants",
          list: [
            "Un groupe indépendant est limité à 10 membres.",
            "Les indépendants ne peuvent pas revendiquer de quartier ni appliquer de MassRP.",
            "Après un départ ou une exclusion, un délai de 4 jours s'applique avant de rejoindre un nouveau groupe.",
            "Les armes réservées aux gangs et organisations sont interdites aux indépendants.",
          ],
        },
      ],
    },
  },

  /* Code pénal : [infraction, prison, amende, gravité (Mineur | Moyen | Grave | Maximal)] */
  penal: [
    {
      id: "personnes",
      title: "§1 · Crimes contre les personnes",
      rows: [
        ["Voies de fait légères", "5 min", "2 500 $", "Mineur"],
        ["Agression avec arme blanche", "15 min", "7 500 $", "Moyen"],
        ["Agression à main armée", "30 min", "15 000 $", "Grave"],
        ["Tentative d'homicide", "60 min", "30 000 $", "Maximal"],
        ["Homicide volontaire", "90 min", "50 000 $", "Maximal"],
        ["Prise d'otage", "45 min", "25 000 $", "Maximal"],
      ],
    },
    {
      id: "biens",
      title: "§2 · Crimes contre les biens",
      rows: [
        ["Vol simple", "10 min", "3 000 $", "Mineur"],
        ["Cambriolage", "20 min", "8 000 $", "Moyen"],
        ["Vol à main armée", "40 min", "20 000 $", "Grave"],
        ["Braquage de banque", "120 min", "Confiscation", "Maximal"],
        ["Destruction de biens", "5 min", "5 000 $", "Mineur"],
      ],
    },
    {
      id: "trafics",
      title: "§3 · Trafics & stupéfiants",
      rows: [
        ["Possession simple (drogue)", "10 min", "4 000 $", "Mineur"],
        ["Deal de rue", "25 min", "10 000 $", "Moyen"],
        ["Trafic organisé", "60 min", "40 000 $", "Grave"],
        ["Trafic d'armes", "75 min", "50 000 $", "Maximal"],
        ["Association de malfaiteurs", "30 min", "15 000 $", "Moyen"],
      ],
    },
    {
      id: "route",
      title: "§4 · Infractions routières",
      rows: [
        ["Excès de vitesse", "—", "1 500 $", "Mineur"],
        ["Conduite sans permis", "5 min", "3 000 $", "Mineur"],
        ["Fuite aux forces de l'ordre", "20 min", "8 000 $", "Moyen"],
        ["Mise en danger d'autrui", "15 min", "6 000 $", "Moyen"],
      ],
    },
  ],

  /* Lore : chaque chapitre = un bloc dépliable. Le HTML est autorisé (p, h3, blockquote). */
  lore: [
    {
      title: "1. San Andreas avant la séparation",
      html: `<p>San Andreas formait autrefois un territoire uni. De Los Santos aux communautés du nord, les habitants circulaient librement, travaillaient et développaient leurs activités sans être séparés par une frontière intérieure.</p>
<p>Avec le temps, les investissements et les emplois se sont concentrés dans le Sud. Au Nord, la fermeture d’entreprises, le chômage et la dégradation des infrastructures ont fragilisé la vie quotidienne. Les inégalités se sont creusées et la confiance envers les institutions s’est érodée.</p>
<p>Cette crise a nourri les contestations et facilité l’implantation de réseaux criminels. Malgré les tentatives des autorités pour rétablir l’ordre et soutenir les territoires touchés, les tensions ont continué de monter.</p>`,
    },
    {
      title: "2. La crise et la construction du Mur",
      html: `<h3>La Grande Crise</h3>
<p>La crise économique a accéléré le départ des entreprises du Nord. De nombreux habitants ont perdu leur emploi et certains leur logement, tandis que les investissements publics se faisaient plus rares. Le Sud, mieux doté, a poursuivi son développement.</p>
<h3>La montée des tensions</h3>
<p>Les manifestations et les mouvements de contestation se sont multipliés. Les relations entre la population, les autorités et les groupes criminels se sont tendues. En réponse, le gouvernement a renforcé les mesures de sécurité.</p>
<h3>L’état d’urgence</h3>
<p>Face à la détérioration de la situation, le gouvernement a déclaré l’état d’urgence. Il a alors décidé de séparer physiquement le Nord et le Sud, officiellement pour encadrer les déplacements et protéger les institutions.</p>
<h3>Une séparation devenue durable</h3>
<p>Le Mur, ses postes-frontières et ses installations de surveillance ont d’abord été présentés comme une réponse temporaire à la crise. Avec le temps, cette mesure s’est installée et la séparation est devenue une réalité durable pour les habitants.</p>`,
    },
    {
      title: "3. Le Mur, symbole de la fracture",
      html: `<p>Le Mur ne divise pas seulement le territoire : il incarne les inégalités, les choix politiques et la méfiance qui se sont installés entre les deux régions.</p>
<p>Le gouvernement le présente comme un outil nécessaire à la stabilité de San Andreas. Pour une partie de la population, il représente au contraire l’abandon du Nord et la séparation de familles, d’amis et d’anciens collègues.</p>
<p>La frontière est au cœur de l’univers de Redline FA. Son avenir dépend des décisions prises en jeu et des histoires que les citoyens feront naître.</p>`,
    },
    {
      title: "4. Deux territoires, des réalités différentes",
      html: `<h3>Le Sud</h3>
<p>Le Sud concentre une grande partie de l’activité économique et administrative de l’État. Los Santos en est le principal centre urbain. On y trouve notamment des entreprises, des commerces, des quartiers résidentiels, des services publics et des lieux de divertissement.</p>
<p>Les habitants y disposent généralement de davantage d’opportunités. Cette prospérité n’efface toutefois ni la criminalité, ni la corruption, ni les conflits d’intérêts.</p>
<h3>Le Nord</h3>
<p>Sandy Shores, Grapeseed et les localités environnantes ont été particulièrement touchés par la crise. Le manque d’investissements, le chômage et des infrastructures fragilisées compliquent la vie de nombreux habitants.</p>
<p>Certains tentent de reconstruire leur territoire, d’autres cherchent à rejoindre le Sud ou à défendre leurs intérêts. Le Nord n’est pas défini par la criminalité : ses habitants ont des parcours, des métiers et des ambitions variés.</p>
<p>Les deux territoires offrent des possibilités de jeu différentes, mais aucun ne se résume à une seule activité ou à un seul type de personnage.</p>`,
    },
    {
      title: "5. La frontière Nord-Sud",
      html: `<p>Les déplacements entre les deux territoires sont encadrés par les autorités de San Andreas et s’effectuent aux points de passage autorisés. La San Andreas National Guard surveille la frontière en coordination avec les services compétents.</p>
<h3>Les contrôles</h3>
<p>Selon les circonstances et les règles en vigueur, un passage peut donner lieu à un contrôle d’identité ou de documents, à la vérification d’un véhicule ou d’une autorisation de circulation, ainsi qu’au contrôle des marchandises.</p>
<h3>Les taxes et restrictions</h3>
<p>Le gouvernement peut instaurer des taxes de passage ou des restrictions temporaires. Leurs modalités — notamment les montants et les éventuelles exemptions — sont fixées et annoncées par les autorités en jeu.</p>
<p>En fonction de la situation, le gouvernement peut également limiter ou suspendre les déplacements. Les annonces officielles, notamment celles transmises par S.A.R.A., précisent les mesures applicables.</p>`,
    },
    {
      title: "6. Le gouvernement de San Andreas",
      html: `<p>Le gouvernement administre l’État et veille au fonctionnement de ses institutions. Il peut notamment organiser les services publics, établir les règles, encadrer l’économie et les entreprises, gérer les finances publiques et coordonner les réponses aux crises.</p>
<p>Ses décisions s’inscrivent dans le cadre des textes en vigueur, dont la Constitution et les différents codes. Il peut aussi publier des décrets et des arrêtés. Le premier gouvernement est mis en place au lancement de l’État ; son évolution politique pourra ensuite passer par des élections organisées en roleplay.</p>`,
    },
    {
      title: "7. Les services et acteurs de l’État",
      html: `<h3>SANG — San Andreas National Guard</h3>
<p>La SANG contribue à la protection du territoire et à la surveillance du Mur. Ses missions peuvent comprendre la sécurisation des installations stratégiques, les patrouilles et l’appui aux autorités lors de situations de crise.</p>
<h3>SASP — San Andreas State Police</h3>
<p>La SASP assure la sécurité publique, le maintien de l’ordre et l’application des lois dans le cadre de sa juridiction. Ses équipes interviennent notamment pour protéger la population, effectuer des patrouilles et répondre aux urgences. Des districts couvrent le Nord et le Sud.</p>
<h3>NSC — National Security County</h3>
<p>La NSC est une unité de sécurité présente au sein de San Andreas. Elle participe à la protection de l’État et à la coordination avec les autres institutions, dans le cadre des missions qui lui sont confiées.</p>
<h3>EMS — Services médicaux</h3>
<p>Les équipes médicales prennent en charge les personnes malades ou blessées. Elles interviennent lors d’accidents et de situations d’urgence, assurent les soins et contribuent à la prévention sanitaire.</p>
<h3>Group 6 — Sécurité privée</h3>
<p>Group 6 est un acteur privé spécialisé dans la protection des biens et le transport sécurisé. Ses activités peuvent inclure la surveillance de sites et l’accompagnement de transports sensibles.</p>`,
    },
    {
      title: "8. S.A.R.A., la voix de l’État",
      html: `<p>S.A.R.A. signifie « Système Automatisé de Régulation et d’Alerte ». Cette intelligence artificielle gouvernementale relaie les informations officielles et accompagne la communication des institutions.</p>
<p>Elle peut transmettre des annonces gouvernementales, des alertes, des consignes de sécurité ou des informations sur la frontière, les couvre-feux et les événements exceptionnels. S.A.R.A. communique les décisions des autorités : elle ne se substitue pas au gouvernement.</p>
<blockquote>« Bonjour, ici S.A.R.A. Je suis votre relais d’information pour l’État de San Andreas. Restez attentifs aux annonces officielles : elles vous aideront à comprendre la situation et les mesures en vigueur. »</blockquote>`,
    },
    {
      title: "9. L’économie",
      html: `<p>L’économie de San Andreas repose sur les activités des habitants, des entreprises et des services publics. Le Sud concentre une grande partie des investissements et des commerces ; l’économie du Nord, fragilisée par la crise, cherche à se reconstruire.</p>
<p>Créer une activité, exercer un métier, rejoindre un service public ou participer à l’économie locale sont autant de façons de contribuer à la vie de l’État. Les entreprises et les citoyens sont soumis aux règles et aux obligations en vigueur.</p>
<p>La réussite de chaque personnage se construit au fil de ses choix, de ses relations et des occasions qu’il saisit.</p>`,
    },
    {
      title: "10. La criminalité",
      html: `<p>La criminalité existe dans les deux territoires, mais elle ne prend pas partout les mêmes formes. Au Nord, les difficultés économiques peuvent favoriser le marché noir et l’influence de réseaux criminels. Au Sud, la criminalité peut aussi se manifester par des trafics clandestins, la corruption ou des organisations structurées.</p>
<p>La frontière est un enjeu politique, social et économique, et peut également susciter des convoitises. Les relations entre les institutions, les forces de l’ordre, les habitants et les groupes criminels évoluent au fil des scènes.</p>
<p>Aucun territoire n’est réservé exclusivement aux activités légales ou illégales : la place de chaque personnage dépend de son histoire et de ses choix.</p>`,
    },
    {
      title: "11. Les événements et l’évolution du lore",
      html: `<p>Le lore de Redline FA est amené à évoluer. Les actions des joueurs, les décisions gouvernementales et les événements organisés par l’équipe d’animation peuvent modifier l’équilibre de San Andreas.</p>
<p>Crises économiques ou sanitaires, catastrophes, manifestations, élections, tensions frontalières ou événements communautaires : chaque situation peut avoir des conséquences temporaires ou durables sur la population et les institutions.</p>
<p>Les joueurs participent ainsi à l’histoire du serveur. Leurs initiatives donnent vie à l’État et peuvent contribuer à en transformer l’avenir.</p>`,
    },
    {
      title: "12. Votre place dans San Andreas",
      html: `<p>Chaque personnage arrive avec son histoire, ses ambitions et ses limites. Vous pouvez bâtir une entreprise, travailler dans un service public, exercer un métier, vous engager dans la vie de votre quartier ou défendre une vision politique.</p>
<p>Vous pouvez vivre au Nord ou au Sud, chercher à rapprocher les deux territoires ou prendre part aux tensions qui les opposent. Votre origine ne détermine pas votre avenir : ce sont vos choix, vos relations et vos actes qui façonnent votre parcours.</p>
<p>Quel que soit son statut, chaque personnage peut contribuer à l’histoire de San Andreas.</p>`,
    },
    {
      title: "13. L’avenir du Mur",
      html: `<p>Le Mur restera-t-il en place ? Les tensions s’aggraveront-elles, ou le Nord retrouvera-t-il une part de sa prospérité ? Le gouvernement parviendra-t-il à rapprocher les deux territoires ?</p>
<p>Nul ne connaît encore les réponses. L’avenir de San Andreas n’est pas écrit : il se construit au fil des décisions et des histoires de ses habitants.</p>
<blockquote>Deux territoires. Deux réalités. Une frontière.<br />À vous d’écrire la suite.</blockquote>`,
    },
  ],

  candidatureRequirements: [
    ["🎂", "Âge", "avoir au minimum 17 ans"],
    ["🎮", "Temps de jeu", "plus de 50 heures sur le serveur"],
    ["🛡️", "Casier", "ne pas disposer de lourdes ou récentes sanctions staff"],
    ["⏱️", "Activité", "être disponible, régulier et actif sur le serveur"],
    ["🎯", "Engagement", "être mono-serveur (aucun double projet accepté)"],
    ["📚", "Connaissances", "maîtriser le lexique RP et le règlement du serveur"],
    ["🤝", "Attitude", "être sérieux, mature, motivé et exemplaire"],
  ],

  streamerRequirements: [
    "Bonne statistique de live",
    "Capacité à créer du contenu engageant",
    "Mentalité positive et enthousiaste",
    "Sérieux, maturité et professionnalisme",
    "Bonne élocution et maîtrise du français",
    "Activité, disponibilité et travail d'équipe",
    "Connaissance de FiveM et des réseaux sociaux",
    "Comportement et historique irréprochables",
    "Respect strict du règlement du serveur",
  ],
};
