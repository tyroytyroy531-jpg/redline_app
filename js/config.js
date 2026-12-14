/* ===== CONFIGURATION DE L'APPLICATION : à vérifier ===== */
window.RL_APP_VERSION = "1.1.0"; // garde la même valeur que VERSION dans sw.js

window.RL_CONFIG = {
  // Adresse du site (avec / à la fin). L'app y lit les joueurs en ligne, actualités, entreprises, groupes, streamers.
  SITE_URL: "https://redlinefa.fr/",
  API_URL: "https://redlinefa.fr/api/",

  // Panel web du bot Discord. Normalement inutile : l'adresse est donnée automatiquement par le bot
  // (commande Discord « +site panelurl http://IP:PORT/ »). Ne remplis ici qu'en secours.
  BOT_PANEL_URL: "",

  // Rafraîchissement du nombre de joueurs (secondes)
  REFRESH_SECONDS: 30,

  // Liens officiels
  DISCORD: "https://discord.gg/redlinerpus",
  FIVEM: "https://cfx.re/join/ok4jdy",
  TIKTOK: "https://www.tiktok.com/@redline_roleplay_fc",
  SHOP: "https://redlinerp-shop.tebex.io/",
};
