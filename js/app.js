/* ===== Redline FA — application mobile =====
   Navigation par onglets (#/accueil, #/reglement, …), données en direct lues sur le site,
   fonctionnement hors ligne grâce au service worker (sw.js). */
"use strict";
(() => {
  const CFG = window.RL_CONFIG;
  const C = window.RL_CONTENT;
  const view = document.getElementById("view");
  const topTitle = document.getElementById("top-title");
  const topLeft = document.getElementById("top-left");
  const toastEl = document.getElementById("toast");

  /* ---------- Outils ---------- */
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // N'accepte que les liens https ou les images du site ("assets/...") : rien d'autre n'est inséré.
  const safeUrl = (v) => {
    v = String(v || "").trim();
    if (/^https:\/\//i.test(v)) return v;
    if (/^\/?assets\//i.test(v)) return CFG.SITE_URL + v.replace(/^\//, "");
    return "";
  };
  const norm = (s) => String(s || "").toLocaleLowerCase("fr").normalize("NFD").replace(/[̀-ͯ]/g, "");
  const extAttr = 'target="_blank" rel="noopener noreferrer"';
  const ICON = {
    chev: '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    ext: '<svg class="ext" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    share: '<svg class="share-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>',
  };
  const skeletons = (n = 3) => '<div class="skeleton"></div>'.repeat(n);
  let toastTimer;
  function toast(msg, ms = 2600, onClick) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    toastEl.onclick = onClick || null;
    clearTimeout(toastTimer);
    if (ms) toastTimer = setTimeout(() => (toastEl.hidden = true), ms);
  }

  /* ---------- Où tourne l'app ? ---------- */
  const isNative = !!window.Capacitor?.isNativePlatform?.(); // app iPhone installée avec Xcode
  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isStandalone = isNative || window.navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;

  /* ---------- API du site ----------
     Chaque réponse est gardée sur le téléphone : si le site ou le réseau tombe,
     l'app affiche les dernières données connues (elle reste utilisable seule). */
  const memo = {};
  const store = {
    get: (k) => { try { return JSON.parse(localStorage.getItem("rl-cache:" + k)); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem("rl-cache:" + k, JSON.stringify(v)); } catch {} },
  };
  async function api(file, maxAgeMs = 60000) {
    const hit = memo[file];
    if (hit && Date.now() - hit.t < maxAgeMs) return hit.d;
    try {
      const r = await fetch(CFG.API_URL + file, { credentials: "omit", cache: "no-cache" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const d = await r.json();
      memo[file] = { t: Date.now(), d };
      store.set(file, { t: Date.now(), d });
      return d;
    } catch (e) {
      const saved = store.get(file);
      if (saved?.d && file !== "players.php") return saved.d;
      throw e;
    }
  }

  /* ---------- Liaison avec le bot Discord (via le site) ---------- */
  async function botInfo(force) {
    try {
      return await api("push.php?a=info", force ? 0 : 300000);
    } catch {
      return null;
    }
  }
  const panelUrl = (info) => (info?.panelUrl || CFG.BOT_PANEL_URL || "").trim();

  /* ---------- Notifications push ----------
     Fonctionnent sur iPhone (iOS 16.4+) quand l'app est installée depuis Safari (écran d'accueil).
     Le bot Discord les envoie à chaque nouvelle actualité publiée sur le site. */
  const pushSupported = () => !isNative && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const b64ToBytes = (b64) => {
    const s = atob((b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(s, (c) => c.charCodeAt(0));
  };
  async function pushState() {
    if (isNative) return "native";
    if (isIOS && !isStandalone) return "install";
    if (!pushSupported()) return "unsupported";
    if (Notification.permission === "denied") return "denied";
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = reg && (await reg.pushManager.getSubscription());
    return sub ? "on" : "off";
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest("[data-push-toggle]")) return;
    // iOS exige que l'autorisation soit demandée directement dans le geste : on la lance tout de suite
    const early = pushSupported() && isStandalone && Notification.permission === "default" ? Notification.requestPermission() : null;
    togglePush(early);
  });
  async function togglePush(early) {
    const state = early ? "off" : await pushState();
    const msg = {
      native: "Dans cette version, les annonces arrivent par Discord (mentions du bot). Les notifications push passent par l'app installée depuis Safari.",
      install: "Installe d'abord l'app : Partager → « Sur l'écran d'accueil », puis ouvre-la depuis son icône.",
      unsupported: "Notifications indisponibles sur cet appareil (iOS 16.4 minimum).",
      denied: "Notifications bloquées : Réglages → Notifications → Redline FA.",
    };
    if (msg[state]) return toast(msg[state], 5000);
    const reg = await navigator.serviceWorker.ready;
    if (state === "on") {
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        fetch(CFG.API_URL + "push.php?a=unsubscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {});
        await sub.unsubscribe();
      }
      toast("🔕 Notifications désactivées");
      return paintPush();
    }
    if ((await (early || Notification.requestPermission())) !== "granted") return toast(msg.denied, 5000);
    const info = await botInfo(true);
    if (!info?.publicKey) return toast("Le bot Discord ne répond pas pour le moment, réessaie plus tard.", 4000);
    try {
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(info.publicKey) });
      const r = await fetch(CFG.API_URL + "push.php?a=subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subscription: sub.toJSON() }) });
      if (!r.ok) { await sub.unsubscribe(); throw new Error("HTTP " + r.status); }
      toast("🔔 Notifications activées : tu seras prévenu de chaque annonce !", 3500);
    } catch {
      toast("Activation impossible pour le moment, réessaie plus tard.", 4000);
    }
    paintPush();
  }
  async function paintPush() {
    const el = view.querySelector("[data-push-state]");
    if (!el) return;
    const state = await pushState();
    el.textContent = { on: "Activées ✅", off: "Touche pour activer", native: "Par Discord", install: "Installe l'app d'abord", unsupported: "Indisponibles", denied: "Bloquées dans Réglages" }[state];
  }

  /* ---------- Joueurs en ligne ---------- */
  let players = null;
  async function refreshPlayers() {
    try {
      const d = await api("players.php", 5000);
      players = d;
    } catch {
      players = players || { online: false, players: 0, max: 0, unreachable: true };
    }
    paintPlayers();
  }
  function paintPlayers() {
    if (!players) return;
    const txt = players.online ? (players.max ? `${players.players}/${players.max}` : `${players.players}`) : players.unreachable ? "?" : "0";
    document.querySelectorAll("[data-count]").forEach((e) => (e.textContent = txt));
    document.querySelectorAll(".players-pill .dot, .status-card .dot").forEach((d) => {
      d.classList.toggle("on", !!players.online);
      d.classList.toggle("off", !players.online);
    });
    const st = document.querySelector("[data-status]");
    if (st) st.textContent = players.online ? "Serveur en ligne" : players.unreachable ? "Statut indisponible" : "Serveur hors ligne";
  }
  let playersTimer;
  const startPlayers = () => {
    clearInterval(playersTimer);
    refreshPlayers();
    playersTimer = setInterval(refreshPlayers, (CFG.REFRESH_SECONDS || 30) * 1000);
  };
  document.addEventListener("visibilitychange", () => {
    clearInterval(playersTimer);
    if (!document.hidden) startPlayers();
  });

  /* ---------- Pages ---------- */
  const routes = {
    accueil: { tab: "accueil", title: "Redline FA", render: viewHome, mount: mountHome },
    reglement: { tab: "reglement", title: "Règlement", render: viewRulesIndex },
    "reglement/rp": { tab: "reglement", title: "RP de base", back: "reglement", render: () => viewRules("rp"), mount: mountChips },
    "reglement/legal": { tab: "reglement", title: "Légal", back: "reglement", render: () => viewRules("legal"), mount: mountChips },
    "reglement/illegal": { tab: "reglement", title: "Illégal", back: "reglement", render: () => viewRules("illegal"), mount: mountChips },
    "code-penal": { tab: "reglement", title: "Code pénal", back: "reglement", render: viewPenal, mount: mountPenal },
    "ville/entreprises": { tab: "ville", title: "La ville", render: () => viewCity("entreprises"), mount: () => mountCity("entreprises") },
    "ville/illegales": { tab: "ville", title: "La ville", render: () => viewCity("illegales"), mount: () => mountCity("illegales") },
    lore: { tab: "lore", title: "Lore RP", render: viewLore },
    plus: { tab: "plus", title: "Plus", render: viewMore, mount: paintPush },
    candidature: { tab: "plus", title: "Candidature", back: "plus", render: viewCandidature },
    streamers: { tab: "plus", title: "Streamers", back: "plus", render: viewStreamers, mount: mountStreamers },
    boutique: { tab: "plus", title: "Boutique", back: "plus", render: viewShop },
    staff: { tab: "plus", title: "Espace staff", back: "plus", render: viewStaff, mount: mountStaff },
  };
  const aliases = { "": "accueil", ville: "ville/entreprises", entreprises: "ville/entreprises", illegales: "ville/illegales", "lore-rp": "lore" };

  /* Accueil */
  function viewHome() {
    return `
      ${installBanner()}
      <section class="hero">
        <img class="hero-logo" src="img/logo.png" alt="Redline FA" width="600" height="350" />
      </section>
      <div class="card status-card">
        <i class="dot"></i>
        <div class="grow">
          <div class="label" data-status>Connexion au serveur…</div>
          <div class="big"><span data-count>–</span> <small>joueurs</small></div>
        </div>
      </div>
      <a class="btn" href="${esc(CFG.FIVEM)}" ${extAttr}><img src="img/fivem.svg" alt="" />Rejoindre sur FiveM</a>
      <a class="btn discord" href="${esc(CFG.DISCORD)}" ${extAttr}><img src="img/discord.svg" alt="" />Discord officiel<span class="btn-badge" data-discord-count hidden></span></a>

      <h2 class="section-title">Accès rapide</h2>
      <div class="tiles">
        <a class="tile" href="#/reglement"><span class="emoji">📜</span><strong>Règlement</strong><small>RP, légal, illégal</small></a>
        <a class="tile" href="#/code-penal"><span class="emoji">📋</span><strong>Code pénal</strong><small>Peines et amendes</small></a>
        <a class="tile" href="#/ville/entreprises"><span class="emoji">🏢</span><strong>Entreprises</strong><small>Rejoindre une équipe</small></a>
        <a class="tile" href="#/candidature"><span class="emoji">🛡️</span><strong>Staff</strong><small>Déposer une candidature</small></a>
      </div>

      <img class="wide-img" src="img/bienvenue.jpg" alt="Bienvenue sur Redline FA" width="1600" height="900" loading="lazy" decoding="async" />

      <h2 class="section-title">Actualités</h2>
      <div data-news>${skeletons(2)}</div>

      <h2 class="section-title">Twitch</h2>
      <div data-social="twitch">${skeletons(1)}</div>
      <h2 class="section-title">TikTok</h2>
      <div data-social="tiktok">${skeletons(1)}</div>

      <h2 class="section-title">Espace staff</h2>
      <div class="btn-row">
        <a class="btn dark" href="#/staff">🤖 Panel du bot</a>
        <a class="btn dark" href="${esc(CFG.SITE_URL)}login.html" ${extAttr}>🔐 Panel du site</a>
      </div>

      <p class="footer-note">© Redline FA — Serveur de jeu de rôle.<br />Non affilié à Rockstar Games.</p>`;
  }
  function mountHome() {
    paintPlayers();
    bindInstallBanner();
    botInfo().then((info) => {
      const el = view.querySelector("[data-discord-count]");
      if (el && info?.discord?.members) {
        el.textContent = info.discord.members.toLocaleString("fr-FR") + " membres";
        el.hidden = false;
      }
    });
    api("site.php")
      .then((site) => {
        const news = Array.isArray(site.news) ? site.news : [];
        setHtml("[data-news]", news.length ? news.map(newsCard).join("") : '<div class="card empty">Aucune actualité pour le moment.</div>');
        ["twitch", "tiktok"].forEach((type) => {
          const links = Array.isArray(site.social) ? site.social.filter((s) => s.type === type) : [];
          const empty = type === "twitch" ? "Aucun live ou lien Twitch pour le moment." : "Il n'y a pas de TikTok pour le moment.";
          setHtml(`[data-social="${type}"]`, links.length ? links.map((l) => `<div class="card">${mediaCard(l)}</div>`).join("") : `<div class="card empty">${empty}</div>`);
        });
      })
      .catch(() => {
        setHtml("[data-news]", offlineCard());
        setHtml('[data-social="twitch"]', "");
        setHtml('[data-social="tiktok"]', "");
      });
  }
  function newsCard(item) {
    const img = safeUrl(item.image);
    const url = safeUrl(item.url);
    return `<article class="card news-card">
      <h3>${esc(item.title)}</h3>
      ${img ? `<img src="${esc(img)}" alt="" loading="lazy" decoding="async" />` : ""}
      <div class="body">${esc(item.text)}</div>
      ${url ? `<a class="btn dark" href="${esc(url)}" ${extAttr}>En savoir plus</a>` : ""}
    </article>`;
  }
  function mediaCard(item) {
    const url = safeUrl(item.url);
    const label = esc(item.label || "Voir");
    if (item.type === "tiktok") {
      const id = url.match(/\/video\/(\d+)/i)?.[1];
      if (id) return `<div class="media-embed tiktok"><iframe src="https://www.tiktok.com/player/v1/${id}?description=1&music_info=1" title="${label}" loading="lazy" allow="fullscreen" referrerpolicy="strict-origin-when-cross-origin"></iframe><a class="btn dark" href="${esc(url)}" ${extAttr}>${label}</a></div>`;
    }
    if (item.type === "twitch") {
      const channel = url.match(/^https:\/\/(?:www\.)?twitch\.tv\/([a-z0-9_]+)/i)?.[1];
      const video = url.match(/^https:\/\/(?:www\.)?twitch\.tv\/videos\/(\d+)/i)?.[1];
      const parent = encodeURIComponent(location.hostname || "localhost");
      if (video || channel) {
        const embed = video
          ? `https://player.twitch.tv/?video=${video}&parent=${parent}&autoplay=false`
          : `https://player.twitch.tv/?channel=${encodeURIComponent(channel)}&parent=${parent}&autoplay=false`;
        return `<div class="media-embed"><button class="btn" type="button" data-load-media="${esc(embed)}">▶ Charger le live Twitch</button><a class="btn dark" href="${esc(url)}" ${extAttr}>${label}</a></div>`;
      }
    }
    return url ? `<a class="btn dark" href="${esc(url)}" ${extAttr}>${label}</a>` : "";
  }

  /* Règlement */
  function viewRulesIndex() {
    const tile = (href, ico, title, sub) => `<a class="rule-tile" href="${href}"><span class="ico">${ico}</span><span><strong>${title}</strong><small>${sub}</small></span>${ICON.chev}</a>`;
    return `
      <h2 class="h-large">Règlement</h2>
      <p class="lead">Choisis le thème à consulter. Le règlement s'applique à tous les joueurs.</p>
      <div class="rule-tiles">
        ${tile("#/reglement/rp", "🎭", "RP de base", "Lexique, notions RP et règles fondamentales")}
        ${tile("#/reglement/legal", "⚖️", "Légal", "Comportement, roleplay, véhicules et signalements")}
        ${tile("#/reglement/illegal", "🚫", "Illégal", "Braquages, drogues, otages et organisations")}
        ${tile("#/code-penal", "📋", "Code pénal", "Infractions, peines de prison et amendes")}
      </div>`;
  }
  function viewRules(key) {
    const r = C.rules[key];
    const chips = r.sections.map((s, i) => `<button class="chip${i ? "" : " on"}" type="button" data-jump="${s.id}">${esc(s.title.replace(/^[^\p{L}\d]+/u, "").replace(/^\d+\s·\s/, ""))}</button>`).join("");
    const body = r.sections.map((s) => `
      <article class="card rule-card" id="sec-${s.id}">
        <h3>${esc(s.title)}</h3>
        ${s.glossary ? `<dl class="glossary">${s.glossary.map(([dt, dd]) => `<div><dt>${esc(dt)}</dt><dd>${esc(dd)}</dd></div>`).join("")}</dl>` : ""}
        ${s.list ? `<ul>${s.list.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>` : ""}
      </article>`).join("");
    return `
      <h2 class="h-large">${r.icon} ${esc(r.title)}</h2>
      <p class="lead">${esc(r.intro)}</p>
      <div class="chips sticky">${chips}</div>
      ${body}`;
  }
  // Pastilles de sommaire : défilement vers la section + pastille active qui suit la lecture
  function mountChips() {
    const chips = [...view.querySelectorAll("[data-jump]")];
    if (!chips.length) return;
    const setOn = (id) => chips.forEach((c) => {
      const on = c.dataset.jump === id;
      c.classList.toggle("on", on);
      if (on) c.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    });
    chips.forEach((c) => c.addEventListener("click", () => {
      document.getElementById("sec-" + c.dataset.jump)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setOn(e.target.id.replace(/^sec-/, "")); });
    }, { rootMargin: "-35% 0px -60% 0px" });
    view.querySelectorAll(".rule-card[id^='sec-']").forEach((el) => io.observe(el));
    cleanup.push(() => io.disconnect());
  }

  /* Code pénal */
  function viewPenal() {
    return `
      <h2 class="h-large">📋 Code pénal</h2>
      <p class="lead">Références RP en jeu : elles s'appliquent aux personnages, pas aux joueurs.</p>
      <div class="search">${ICON.search}<input type="search" id="penal-q" placeholder="Rechercher une infraction…" autocomplete="off" enterkeyhint="search" /></div>
      <div class="chips sticky">${C.penal.map((p, i) => `<button class="chip${i ? "" : " on"}" type="button" data-jump="${p.id}">${esc(p.title.replace(/^§\d+\s·\s/, ""))}</button>`).join("")}</div>
      <div id="penal-list">${penalCards("")}</div>`;
  }
  function penalCards(q) {
    const nq = norm(q);
    const html = C.penal.map((p) => {
      const rows = p.rows.filter((r) => !nq || norm(r[0]).includes(nq) || norm(r[3]).includes(nq));
      if (!rows.length) return "";
      return `<article class="card rule-card" id="sec-${p.id}"><h3>${esc(p.title)}</h3>
        ${rows.map(([name, jail, fine, grav]) => `
          <div class="offense">
            <span class="name">${esc(name)}</span>
            <span class="grav ${norm(grav)}">${esc(grav)}</span>
            <span class="meta"><span>⛓️ Prison <b>${esc(jail)}</b></span><span>💵 <b>${esc(fine)}</b></span></span>
          </div>`).join("")}
      </article>`;
    }).join("");
    return html || '<div class="card empty">Aucune infraction ne correspond à ta recherche.</div>';
  }
  function mountPenal() {
    const input = document.getElementById("penal-q");
    const list = document.getElementById("penal-list");
    const chips = view.querySelector(".chips");
    input.addEventListener("input", () => {
      list.innerHTML = penalCards(input.value);
      chips.hidden = !!input.value.trim();
    });
    mountChips();
  }

  /* La ville : entreprises + groupes illégaux (gérés depuis le panel staff du site) */
  function viewCity(kind) {
    const isCo = kind === "entreprises";
    return `
      <div class="segmented" role="tablist">
        <a href="#/ville/entreprises" class="${isCo ? "on" : ""}" role="tab" aria-selected="${isCo}">Entreprises</a>
        <a href="#/ville/illegales" class="${isCo ? "" : "on"}" role="tab" aria-selected="${!isCo}">Illégales</a>
      </div>
      <div class="search">${ICON.search}<input type="search" id="city-q" placeholder="${isCo ? "Rechercher une entreprise…" : "Rechercher un groupe…"}" autocomplete="off" enterkeyhint="search" /></div>
      <div class="chips" id="city-cats"></div>
      <div id="city-list">${skeletons(4)}</div>`;
  }
  const groupLabel = (type) => {
    const t = norm(type).trim();
    if (["organisation", "organisations"].includes(t)) return "Organisation";
    if (["gang", "gangs"].includes(t)) return "Gang";
    if (["pf", "petite frappe", "petites frappes", "petite(s) frappe(s)"].includes(t)) return "PF — Petites frappes";
    return type || "Autre";
  };
  function mountCity(kind) {
    const isCo = kind === "entreprises";
    const list = document.getElementById("city-list");
    const input = document.getElementById("city-q");
    const catsEl = document.getElementById("city-cats");
    let items = [];
    let cat = "";
    const catOf = (it) => (isCo ? it.category : it.type) || "Autre";
    const labelOf = (c) => (isCo ? c : groupLabel(c));
    const card = (it) => {
      const logo = safeUrl(it.logo) || "img/favicon.png";
      const link = safeUrl(it.link);
      return `<article class="card entity">
        <img class="logo" src="${esc(logo)}" alt="" loading="lazy" decoding="async" onerror="this.src='img/favicon.png'" />
        <div><h3>${esc(it.name)}</h3><span class="badge">${esc(labelOf(catOf(it)))}</span></div>
        ${isCo ? (it.vehicles ? `<p class="desc">🚗 ${esc(it.vehicles)}</p>` : "") : `<p class="desc">${esc(it.description || "Groupe illégal reconnu sur Redline FA.")}</p>`}
        ${link ? `<a class="btn discord" href="${esc(link)}" ${extAttr}><img src="img/discord.svg" alt="" />Rejoindre le Discord</a>` : ""}
      </article>`;
    };
    const paint = () => {
      const q = norm(input.value);
      const shown = items.filter((it) => (!q || norm(it.name).includes(q)) && (!cat || catOf(it) === cat));
      if (!shown.length) { list.innerHTML = `<div class="card empty">${items.length ? "Aucun résultat." : isCo ? "Aucune entreprise pour le moment." : "Aucun groupe actif pour le moment."}</div>`; return; }
      const grouped = {};
      shown.forEach((it) => (grouped[catOf(it)] ||= []).push(it));
      list.innerHTML = Object.entries(grouped).map(([c, arr]) => `<h3 class="group-label">${esc(labelOf(c))}</h3>${arr.map(card).join("")}`).join("");
    };
    api(isCo ? "entreprises.php" : "groupes.php")
      .then((d) => {
        items = (isCo ? d.enterprises : d.groups) || [];
        const cats = [...new Set(items.map(catOf))];
        catsEl.innerHTML = cats.length > 1 ? [`<button class="chip on" type="button" data-cat="">Tout</button>`, ...cats.map((c) => `<button class="chip" type="button" data-cat="${esc(c)}">${esc(labelOf(c))}</button>`)].join("") : "";
        catsEl.querySelectorAll("[data-cat]").forEach((b) => b.addEventListener("click", () => {
          cat = b.dataset.cat;
          catsEl.querySelectorAll(".chip").forEach((x) => x.classList.toggle("on", x === b));
          paint();
        }));
        paint();
      })
      .catch(() => (list.innerHTML = offlineCard()));
    input.addEventListener("input", paint);
  }

  /* Lore */
  function viewLore() {
    return `
      <section class="lore-hero">
        <p class="eyebrow">Redline FA — Lore officiel</p>
        <h2>Un État, deux territoires, une frontière.</h2>
        <p class="lead">San Andreas est traversé par une fracture économique et politique. Découvrez comment le Mur a séparé le Nord du Sud et comment chaque citoyen peut prendre part à l’avenir de l’État.</p>
      </section>
      ${C.lore.map((ch, i) => `<details class="chapter"${i === 0 ? " open" : ""}><summary><span>${esc(ch.title)}</span>${ICON.chev}</summary><div class="chapter-body">${ch.html}</div></details>`).join("")}`;
  }

  /* Plus */
  function viewMore() {
    const cell = (href, ico, title, sub, external) => `<a class="cell" href="${esc(href)}" ${external ? extAttr : ""}><span class="ico">${ico}</span><span><strong>${title}</strong>${sub ? `<small>${sub}</small>` : ""}</span>${external ? ICON.ext : ICON.chev}</a>`;
    return `
      <h2 class="h-large">Plus</h2>
      <p class="group-title">Communauté</p>
      <div class="group">
        ${cell("#/candidature", "🛡️", "Candidature staff", "Rejoins l'équipe de Redline FA")}
        ${cell("#/streamers", "🎥", "Streamers partenaires", "Ils font vivre Redline en live")}
        ${cell("#/boutique", "🛒", "Boutique", "Soutiens le serveur avec Tebex")}
      </div>
      <p class="group-title">Liens officiels</p>
      <div class="group">
        ${cell(CFG.DISCORD, '<img src="img/discord.svg" alt="" />', "Discord officiel", "", true)}
        ${cell(CFG.FIVEM, '<img src="img/fivem.svg" alt="" />', "Rejoindre sur FiveM", "", true)}
        ${cell(CFG.TIKTOK, '<img src="img/tiktok.svg" alt="" />', "TikTok", "@redline_roleplay_fc", true)}
        ${cell(CFG.SITE_URL, "🌐", "Site web", CFG.SITE_URL.replace(/^https:\/\//, "").replace(/\/$/, ""), true)}
      </div>
      <p class="group-title">Notifications</p>
      <div class="group">
        <button class="cell" type="button" data-push-toggle><span class="ico">🔔</span><span><strong>Annonces sur l'iPhone</strong><small data-push-state>…</small></span>${ICON.chev}</button>
      </div>
      <p class="group-title">Équipe</p>
      <div class="group">
        ${cell("#/staff", "🤖", "Espace staff", "Panel du bot Discord et panel du site")}
      </div>
      <p class="footer-note">Redline FA — application v${esc(window.RL_APP_VERSION || "1")}<br />Serveur de jeu de rôle. Non affilié à Rockstar Games.</p>`;
  }

  function viewCandidature() {
    return `
      <h2 class="h-large">Candidature</h2>
      <p class="lead">Rejoins l'équipe Staff de Redline FA.</p>
      <div class="card">
        <p>Tu souhaites rejoindre l’équipe Staff de <strong>RedLine FA</strong> et participer activement à la vie, au développement et à l’évolution du serveur ?</p>
      </div>
      <div class="card">
        <h3>📋 Prérequis pour postuler</h3>
        <ul class="req">${C.candidatureRequirements.map(([e, k, v]) => `<li><span>${e}</span><span><b>${esc(k)} :</b> ${esc(v)}</span></li>`).join("")}</ul>
      </div>
      <div class="card">
        <h3>📩 Comment postuler ?</h3>
        <ol class="steps">
          <li><strong>Connecte-toi avec Discord</strong> (ton identité est vérifiée).</li>
          <li><strong>Remplis le formulaire</strong> et envoie ta candidature.</li>
          <li><strong>Attends la décision</strong> : une seule candidature à la fois est possible.</li>
        </ol>
        <blockquote>🔍 Une réponse t'est apportée sous <strong>48 heures</strong>. Si ton profil est retenu, un entretien vocal te sera proposé.</blockquote>
        <blockquote>⚠️ Les places sont limitées : le respect des prérequis ne garantit pas automatiquement ton intégration.</blockquote>
      </div>
      <a class="btn discord" href="${esc(CFG.SITE_URL)}candidature" ${extAttr}><img src="img/discord.svg" alt="" />Postuler avec Discord</a>
      <p class="footer-note">Le formulaire s'ouvre sur le site officiel (connexion Discord sécurisée).</p>`;
  }

  function viewStreamers() {
    return `
      <h2 class="h-large">Streamers</h2>
      <p class="lead">Ils font vivre Redline en live.</p>
      <div data-streamers>${skeletons(2)}</div>
      <div class="card">
        <h3>Deviens Streamer Partenaire !</h3>
        <p>Nous recherchons des personnes sérieuses, motivées et créatives pour participer à l’animation et au développement de notre communauté. Les streamers partenaires bénéficient de <strong>quelques permissions staff en jeu</strong> pour faciliter la création de contenu.</p>
        <p><strong>Conditions requises :</strong></p>
        <ul class="req">${C.streamerRequirements.map((r) => `<li><span>✔️</span><span>${esc(r)}</span></li>`).join("")}</ul>
        <p class="muted small">Une expérience en Community Management ou création de contenu est un plus.</p>
      </div>
      <a class="btn discord" href="${esc(CFG.DISCORD)}" ${extAttr}><img src="img/discord.svg" alt="" />Postuler via ticket Discord</a>`;
  }
  function mountStreamers() {
    api("site.php")
      .then((site) => {
        const list = Array.isArray(site.streamers) ? site.streamers : [];
        setHtml("[data-streamers]", list.length ? list.map((s) => {
          const logo = safeUrl(s.logo);
          const tw = safeUrl(s.twitch);
          const tk = safeUrl(s.tiktok);
          return `<article class="card entity">
            <img class="logo" src="${esc(logo || "img/favicon.png")}" alt="" loading="lazy" decoding="async" onerror="this.src='img/favicon.png'" />
            <div><h3>${esc(s.name)}</h3><span class="badge">Partenaire</span></div>
            ${s.description ? `<p class="desc">${esc(s.description)}</p>` : ""}
            ${tw || tk ? `<div class="btn-row" style="grid-column:1/-1">${tw ? `<a class="btn dark" href="${esc(tw)}" ${extAttr}>Twitch</a>` : ""}${tk ? `<a class="btn dark" href="${esc(tk)}" ${extAttr}>TikTok</a>` : ""}</div>` : ""}
          </article>`;
        }).join("") : '<div class="card empty">Aucun streamer partenaire pour le moment.</div>');
      })
      .catch(() => setHtml("[data-streamers]", offlineCard()));
  }

  function viewShop() {
    return `
      <h2 class="h-large">Boutique</h2>
      <p class="lead">Soutiens le serveur avec Tebex.</p>
      <div class="card">
        <h3>Redline RP Shop</h3>
        <p>Retrouve les offres, avantages et produits disponibles directement dans notre boutique officielle.</p>
      </div>
      <div class="tiles">
        <div class="tile"><span class="emoji">🗂️</span><strong>Catalogue à jour</strong><small>Produits gérés sur Tebex</small></div>
        <div class="tile"><span class="emoji">🔒</span><strong>Paiement sécurisé</strong><small>Traité par Tebex</small></div>
        <div class="tile"><span class="emoji">⚡</span><strong>Livraison auto</strong><small>Avantages délivrés en jeu</small></div>
        <div class="tile"><span class="emoji">❤️</span><strong>Soutien</strong><small>Fais vivre le serveur</small></div>
      </div>
      <br />
      <a class="btn" href="${esc(CFG.SHOP)}" ${extAttr}>🛒 Ouvrir la boutique Tebex</a>
      <p class="footer-note">Tu seras redirigé vers le site officiel Tebex pour consulter les offres et effectuer ton achat.</p>`;
  }

  /* Espace staff : panel du bot Discord + panel du site */
  function viewStaff() {
    return `
      <h2 class="h-large">Espace staff</h2>
      <p class="lead">Réservé à l'équipe Redline FA.</p>
      <div class="card bot-card">
        <div class="bot-head">
          <img src="icons/icon-192.png" alt="" width="52" height="52" />
          <div>
            <h3>Bot Discord Redline</h3>
            <div class="bot-status"><i class="dot" data-bot-dot></i><span data-bot-status>Vérification…</span></div>
          </div>
        </div>
        <div class="bot-stats" data-bot-stats hidden></div>
        <a class="btn" data-bot-panel href="#" ${extAttr} hidden>🤖 Se connecter au panel du bot</a>
        <p class="muted small" data-bot-help hidden>L'adresse du panel n'est pas encore configurée. Sur Discord, un owner du bot tape&nbsp;: <b>+site panelurl http://IP:PORT/</b></p>
      </div>
      <div class="card">
        <h3>🔐 Panel du site</h3>
        <p class="muted small">Candidatures, membres, hiérarchie, actualités… Connexion avec ton compte Discord.</p>
        <br />
        <a class="btn discord" href="${esc(CFG.SITE_URL)}login.html" ${extAttr}><img src="img/discord.svg" alt="" />Se connecter avec Discord</a>
      </div>
      <p class="footer-note">Les panels s'ouvrent dans Safari. Ajoute-les à tes favoris pour y revenir plus vite.</p>`;
  }
  function mountStaff() {
    botInfo(true).then((info) => {
      const dot = view.querySelector("[data-bot-dot]");
      const st = view.querySelector("[data-bot-status]");
      if (!dot) return;
      const online = !!info?.bot?.online;
      dot.classList.toggle("on", online);
      dot.classList.toggle("off", !online);
      st.textContent = info?.bot ? `${info.bot.name} · ${online ? "en ligne" : "hors ligne"}` : "Bot injoignable pour le moment";
      if (info?.discord) {
        const stats = view.querySelector("[data-bot-stats]");
        stats.innerHTML = `<div><b>${esc((info.discord.members || 0).toLocaleString("fr-FR"))}</b><small>membres</small></div><div><b>${esc(info.discord.name)}</b><small>serveur Discord</small></div>`;
        stats.hidden = false;
      }
      const url = panelUrl(info);
      const btn = view.querySelector("[data-bot-panel]");
      if (/^https?:\/\//i.test(url)) { btn.href = url; btn.hidden = false; }
      else view.querySelector("[data-bot-help]").hidden = false;
    });
  }

  const offlineCard = () => '<div class="card empty">📡 Impossible de charger les données.<br />Vérifie ta connexion puis réessaie.</div>';
  function setHtml(sel, html) {
    const el = view.querySelector(sel);
    if (el) el.innerHTML = html;
  }

  /* ---------- Bandeau « Ajouter à l'écran d'accueil » (Safari iPhone) ---------- */
  function installBanner() {
    if (!isIOS || isStandalone || localStorage.getItem("rl-install-hide")) return "";
    return `<div class="card install" id="install">
      <img src="icons/apple-touch-icon.png" alt="" />
      <p><strong>Installe l'app :</strong> touche ${ICON.share} <b>Partager</b> en bas de Safari, puis <b>« Sur l'écran d'accueil »</b>.</p>
      <button class="close" type="button" aria-label="Fermer">×</button>
    </div>`;
  }
  function bindInstallBanner() {
    view.querySelector("#install .close")?.addEventListener("click", () => {
      localStorage.setItem("rl-install-hide", "1");
      view.querySelector("#install")?.remove();
    });
  }

  /* ---------- Routeur ---------- */
  const scrollMem = {};
  let currentKey = null;
  let cleanup = [];
  function keyFromHash() {
    const raw = decodeURIComponent(location.hash.replace(/^#\/?/, "")).replace(/\/$/, "");
    const k = aliases[raw] ?? raw;
    return routes[k] ? k : "accueil";
  }
  function render() {
    const key = keyFromHash();
    if (currentKey) scrollMem[currentKey] = window.scrollY;
    cleanup.forEach((fn) => fn());
    cleanup = [];
    const route = routes[key];
    const sameTabSwitch = currentKey && routes[currentKey].tab === route.tab && key.startsWith("ville/") && currentKey.startsWith("ville/");
    currentKey = key;

    view.innerHTML = `<div class="page">${route.render()}</div>`;
    route.mount?.();

    topTitle.textContent = route.title;
    document.title = route.title === "Redline FA" ? "Redline FA" : `${route.title} — Redline FA`;
    if (route.back) {
      topLeft.href = "#/" + route.back;
      topLeft.innerHTML = `${ICON.back}<span>Retour</span>`;
      topLeft.setAttribute("aria-label", "Retour");
    } else {
      topLeft.href = "#/accueil";
      topLeft.innerHTML = '<img src="img/logo.png" alt="" width="46" height="27" />';
      topLeft.setAttribute("aria-label", "Accueil");
    }
    document.querySelectorAll(".tabbar a").forEach((a) => {
      const on = a.dataset.tab === route.tab;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    paintPlayers();
    if (!sameTabSwitch) window.scrollTo(0, scrollMem[key] || 0);
  }
  window.addEventListener("hashchange", render);

  // Toucher l'onglet déjà actif = remonter en haut (comme les apps iOS)
  document.getElementById("tabbar").addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    const target = aliases[a.getAttribute("href").replace(/^#\/?/, "")] ?? a.getAttribute("href").replace(/^#\/?/, "");
    if (routes[currentKey]?.tab === a.dataset.tab) {
      e.preventDefault();
      if (currentKey !== target && a.dataset.tab !== "ville") location.hash = "#/" + target;
      else window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      scrollMem[target] = 0;
    }
  });

  // Lecteur Twitch chargé seulement à la demande (économise la batterie et les données)
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-load-media]");
    if (!b) return;
    const f = document.createElement("iframe");
    f.src = b.dataset.loadMedia;
    f.title = "Lecteur Twitch";
    f.allowFullscreen = true;
    f.setAttribute("allow", "fullscreen; autoplay");
    f.referrerPolicy = "strict-origin-when-cross-origin";
    b.replaceWith(f);
  });

  window.addEventListener("online", () => { toast("✅ De retour en ligne"); refreshPlayers(); });
  window.addEventListener("offline", () => toast("📡 Hors ligne : contenu enregistré affiché", 3500));

  /* ---------- Service worker : hors ligne + mises à jour ---------- */
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !isNative) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").then((reg) => {
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          nw?.addEventListener("statechange", () => {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              toast("🔄 Nouvelle version disponible — touche ici", 0, () => nw.postMessage("skipWaiting"));
            }
          });
        });
      }).catch(() => {});
      let reloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (reloaded) return;
        reloaded = true;
        location.reload();
      });
    });
  }

  render();
  startPlayers();
})();
