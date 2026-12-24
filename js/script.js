// =====================================================
// TIMBI MOTO — APPLICATION DYNAMIQUE 100% AUTONOME (VERCEL)
// =====================================================

const STORAGE_KEYS = {
  user: 'timbi_user_v2',
  users: 'timbi_users_v2',
  courses: 'timbi_courses_v2',
  reviews: 'timbi_reviews_v2',
  theme: 'timbi_theme_v2',
  driverStats: 'timbi_driver_stats_v2',
};

// Synchronisation temps réel entre onglets du navigateur
const syncChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('timbi_moto_sync') : null;

// =====================================================
// DONNÉES LOCALES DE TIMBI MADINA
// =====================================================
const ZONES = {
  'Centre-ville': { x: 320, y: 195 },
  'Marché Central': { x: 205, y: 122 },
  'Gare Routière': { x: 468, y: 128 },
  'Sous-préfecture': { x: 320, y: 68 },
  'Hôpital / Centre de Santé': { x: 130, y: 280 },
  'Lycée / Collège': { x: 320, y: 320 },
  'Quartier Périphérique': { x: 520, y: 285 },
};

const ROUTE_TABLE = {
  'Centre-ville|Marché Central': { km: 1.6, min: 4, base: 5000 },
  'Centre-ville|Gare Routière': { km: 2.1, min: 5, base: 5000 },
  'Centre-ville|Sous-préfecture': { km: 1.4, min: 4, base: 4000 },
  'Centre-ville|Hôpital / Centre de Santé': { km: 2.8, min: 7, base: 6000 },
  'Centre-ville|Lycée / Collège': { km: 2.0, min: 5, base: 5000 },
  'Centre-ville|Quartier Périphérique': { km: 4.2, min: 10, base: 10000 },
  'Marché Central|Gare Routière': { km: 2.6, min: 6, base: 6000 },
  'Marché Central|Sous-préfecture': { km: 1.9, min: 5, base: 5000 },
  'Marché Central|Hôpital / Centre de Santé': { km: 2.5, min: 6, base: 6000 },
  'Marché Central|Lycée / Collège': { km: 2.9, min: 7, base: 7000 },
  'Marché Central|Quartier Périphérique': { km: 4.8, min: 12, base: 12000 },
  'Gare Routière|Sous-préfecture': { km: 2.2, min: 5, base: 5500 },
  'Gare Routière|Hôpital / Centre de Santé': { km: 4.4, min: 11, base: 10000 },
  'Gare Routière|Lycée / Collège': { km: 3.3, min: 8, base: 8000 },
  'Gare Routière|Quartier Périphérique': { km: 5.0, min: 12, base: 13000 },
  'Sous-préfecture|Hôpital / Centre de Santé': { km: 3.6, min: 9, base: 8500 },
  'Sous-préfecture|Lycée / Collège': { km: 3.1, min: 8, base: 7500 },
  'Sous-préfecture|Quartier Périphérique': { km: 4.6, min: 11, base: 11500 },
  'Hôpital / Centre de Santé|Lycée / Collège': { km: 2.3, min: 6, base: 6000 },
  'Hôpital / Centre de Santé|Quartier Périphérique': { km: 5.4, min: 13, base: 14000 },
  'Lycée / Collège|Quartier Périphérique': { km: 3.5, min: 9, base: 9000 },
};

const DRIVERS_POOL = [
  { name: 'Mamadou Diallo', initials: 'MD', moto: 'TVS Star HLX', plate: 'TM-204', rating: '4,9', eta: '2 min', phone: '224620112233' },
  { name: 'Ibrahima Sow', initials: 'IS', moto: 'Bajaj Boxer', plate: 'TM-118', rating: '4,8', eta: '3 min', phone: '224621445566' },
  { name: 'Ousmane Bah', initials: 'OB', moto: 'Haojue 125', plate: 'TM-309', rating: '5,0', eta: '4 min', phone: '224622778899' },
  { name: 'Alpha Barry', initials: 'AB', moto: 'TVS Apache', plate: 'TM-412', rating: '4,9', eta: '5 min', phone: '224623334455' },
];

const DEFAULT_REVIEWS = [
  { nom: 'Mamadou Diallo', note: 5, commentaire: 'Très pratique pour aller rapidement au marché le matin sans attendre.', date: new Date(Date.now() - 86400000).toISOString() },
  { nom: 'Aïssatou Bah', note: 5, commentaire: "Interface super claire, prix connu d'avance et conducteur ponctuel !", date: new Date(Date.now() - 42000000).toISOString() },
  { nom: 'Ibrahima Sow', note: 5, commentaire: 'Excellente initiative pour moderniser les taxis-motards de Timbi Madina.', date: new Date(Date.now() - 18000000).toISOString() },
  { nom: 'Mariama Barry', note: 4, commentaire: 'Casque fourni et trajet très sécurisé jusqu’au lycée.', date: new Date(Date.now() - 7200000).toISOString() },
];

const DEFAULT_COURSES = [
  { id: 'TM-4821', depart: 'Marché Central', destination: 'Lycée / Collège', telephone: '620 45 12 88', service: 'Standard', paiement: 'Espèces', prix: 7000, commission: 700, statut: 'en_attente', date: new Date(Date.now() - 4 * 60000).toISOString() },
  { id: 'TM-4819', depart: 'Gare Routière', destination: 'Sous-préfecture', telephone: '622 18 90 11', service: 'Express', paiement: 'Orange Money', prix: 7000, commission: 700, statut: 'en_attente', date: new Date(Date.now() - 11 * 60000).toISOString() },
  { id: 'TM-4815', depart: 'Centre-ville', destination: 'Hôpital / Centre de Santé', telephone: '621 77 30 04', service: 'Standard', paiement: 'MTN MoMo', prix: 6000, commission: 600, statut: 'terminee', date: new Date(Date.now() - 38 * 60000).toISOString() },
  { id: 'TM-4810', depart: 'Marché Central', destination: 'Quartier Périphérique', telephone: '628 33 19 52', service: 'Colis', paiement: 'Orange Money', prix: 14000, commission: 1400, statut: 'terminee', date: new Date(Date.now() - 95 * 60000).toISOString() },
];

const TICKER_MESSAGES = [
  "Mamadou D. vient d'accepter Marché Central → Gare Routière (6 000 GNF)",
  'Nouveau passager connecté au Centre-ville • Temps moyen : 3 min',
  'Ibrahima S. a terminé Lycée → Hôpital avec une note de 5 ★',
  'Ousmane B. est disponible près du Marché Central (Plaque TM-309)',
  'Paiements Orange Money & MTN MoMo actifs sur tous les trajets',
];

// =====================================================
// ÉTAT GLOBAL
// =====================================================
let courses = loadJSON(STORAGE_KEYS.courses, DEFAULT_COURSES);
let reviews = loadJSON(STORAGE_KEYS.reviews, DEFAULT_REVIEWS);
let driverStats = loadJSON(STORAGE_KEYS.driverStats, {
  ridesToday: 5,
  earningsToday: 29500,
  weekly: [24000, 31000, 27500, 34000, 29000, 23000, 29500],
});
let selectedService = { type: 'standard', mult: 1, label: 'Standard' };
let preferredDriverIdx = null;
let driverOnline = true;
let activeTracking = null;
let trackingTimers = [];
let activeHistoryFilter = 'all';

// =====================================================
// UTILITAIRES
// =====================================================
function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return structuredClone(fallback);
    const parsed = JSON.parse(raw);
    return parsed ?? structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    if (syncChannel) syncChannel.postMessage({ type: 'storage_update', key });
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatGNF(amount) {
  return Math.round(amount).toLocaleString('fr-FR') + ' GNF';
}

function formatRelativeTime(iso) {
  if (!iso) return "À l'instant";
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) return "À l'instant";
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  const hours = Math.floor(diffMin / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  return new Date(iso).toLocaleDateString('fr-FR');
}

function getInitials(name) {
  return (name || 'TM')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

let toastTimer;
function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3600);
}

function showMsg(elId, text, type = 'success') {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = text;
  el.className = `status-msg ${type}`;
}

function clearMsg(elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = '';
  el.className = 'status-msg';
}

// =====================================================
// THÈME SOMBRE / CLAIR, BARRE DE SCROLL, MENU MOBILE
// =====================================================
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  document.getElementById('themeIcon').textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem(STORAGE_KEYS.theme, theme);
}

applyTheme(localStorage.getItem(STORAGE_KEYS.theme) || 'dark');

document.getElementById('themeToggleBtn').addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  showToast(next === 'dark' ? 'Mode sombre activé' : 'Mode clair activé');
});

window.addEventListener(
  'scroll',
  () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    document.getElementById('scrollProgress').style.width = `${pct}%`;
  },
  { passive: true }
);

const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
menuToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

// Scroll reveal
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// Compteurs animés Hero
function animateCounters() {
  document.querySelectorAll('.counter').forEach((counter) => {
    const target = Number(counter.dataset.target || 0);
    const suffix = counter.dataset.suffix || '';
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 34));
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        counter.textContent = target + suffix;
        clearInterval(timer);
      } else {
        counter.textContent = current + suffix;
      }
    }, 28);
  });
}
animateCounters();

// Horloge & Ticker en direct
function updateClock() {
  const el = document.getElementById('liveClock');
  if (el) el.textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}
updateClock();
setInterval(updateClock, 15000);

let tickerIdx = 0;
setInterval(() => {
  tickerIdx = (tickerIdx + 1) % TICKER_MESSAGES.length;
  const el = document.getElementById('liveTickerText');
  if (el) el.textContent = TICKER_MESSAGES[tickerIdx];
}, 4800);

// =====================================================
// RADAR HERO INTERACTIF
// =====================================================
document.querySelectorAll('.pin-moto').forEach((pin) => {
  pin.addEventListener('click', () => {
    const idx = Number(pin.dataset.driverIdx);
    const driver = DRIVERS_POOL[idx];
    if (!driver) return;
    preferredDriverIdx = idx;
    document.querySelectorAll('.pin-moto').forEach((p) => p.classList.remove('active'));
    pin.classList.add('active');
    document.getElementById('radarAvatar').textContent = driver.initials;
    document.getElementById('radarDriverCount').textContent = `${driver.name} • ★ ${driver.rating}`;
    document.getElementById('radarDriverDetail').textContent = `${driver.moto} (${driver.plate}) • Arrivée ~${driver.eta}`;
  });
});

document.getElementById('radarQuickBookBtn').addEventListener('click', () => {
  switchAppTab('passager');
  document.getElementById('application').scrollIntoView({ behavior: 'smooth' });
  if (preferredDriverIdx !== null) {
    showToast(`Conducteur préféré sélectionné : ${DRIVERS_POOL[preferredDriverIdx].name}`);
  }
});

// =====================================================
// ONGLETS APPLICATION & DOCK MOBILE
// =====================================================
function switchAppTab(tabName) {
  document.querySelectorAll('.app-tab-btn').forEach((btn) => {
    const active = btn.dataset.appTab === tabName;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.app-tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `panel-${tabName}`);
  });
}

document.querySelectorAll('.app-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchAppTab(btn.dataset.appTab));
});

document.querySelectorAll('[data-dock-tab]').forEach((link) => {
  link.addEventListener('click', () => switchAppTab(link.dataset.dockTab));
});

// =====================================================
// AUTHENTIFICATION LOCALE + COMPTES DÉMO 1-CLIC
// =====================================================
function getCurrentUser() {
  return loadJSON(STORAGE_KEYS.user, null);
}

function setCurrentUser(user) {
  if (user) saveJSON(STORAGE_KEYS.user, user);
  else localStorage.removeItem(STORAGE_KEYS.user);
  updateNavUI();
}

function updateNavUI() {
  const user = getCurrentUser();
  const openAuthBtn = document.getElementById('openAuthBtn');
  const userArea = document.getElementById('userArea');

  if (user) {
    openAuthBtn.style.display = 'none';
    userArea.style.display = 'flex';
    document.getElementById('userNameLabel').textContent = user.nom;
    document.getElementById('userRoleLabel').textContent = user.role || 'passager';
    document.getElementById('userInitials').textContent = getInitials(user.nom);
    const tel = document.getElementById('telClient');
    if (tel && !tel.value && user.telephone) tel.value = user.telephone;
    const rev = document.getElementById('reviewerName');
    if (rev && !rev.value && user.nom) rev.value = user.nom;
  } else {
    openAuthBtn.style.display = 'inline-flex';
    userArea.style.display = 'none';
  }
}

const authModal = document.getElementById('authModal');
function openAuthModal(defaultTab = 'loginTab', defaultRole = 'passager') {
  clearMsg('authMsg');
  authModal.classList.add('active');
  authModal.setAttribute('aria-hidden', 'false');
  document.querySelectorAll('#authModal .tab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === defaultTab);
  });
  document.querySelectorAll('#authModal .tab-content').forEach((c) => {
    c.classList.toggle('active', c.id === defaultTab);
  });
  if (defaultTab === 'registerTab') {
    document.getElementById('regRole').value = defaultRole;
    document.getElementById('plaqueGroup').style.display = defaultRole === 'conducteur' ? 'block' : 'none';
  }
}

function closeAuthModal() {
  authModal.classList.remove('active');
  authModal.setAttribute('aria-hidden', 'true');
}

document.getElementById('openAuthBtn').addEventListener('click', () => openAuthModal('loginTab'));
document.getElementById('becomeDriverBtn').addEventListener('click', () => openAuthModal('registerTab', 'conducteur'));
document.getElementById('closeAuthBtn').addEventListener('click', closeAuthModal);
authModal.addEventListener('click', (e) => {
  if (e.target === authModal) closeAuthModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && authModal.classList.contains('active')) closeAuthModal();
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  setCurrentUser(null);
  showToast('Vous êtes déconnecté.');
});

document.querySelectorAll('#authModal .tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#authModal .tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('#authModal .tab-content').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
    clearMsg('authMsg');
  });
});

document.getElementById('regRole').addEventListener('change', (e) => {
  document.getElementById('plaqueGroup').style.display = e.target.value === 'conducteur' ? 'block' : 'none';
});

// Accès démo 1-clic
document.getElementById('demoPassengerBtn').addEventListener('click', () => {
  setCurrentUser({ id: 'demo-p', nom: 'Fatoumata Bah', telephone: '620 12 34 56', role: 'passager' });
  switchAppTab('passager');
  closeAuthModal();
  showToast('Connecté en mode Passager (Fatoumata Bah)');
});

document.getElementById('demoDriverBtn').addEventListener('click', () => {
  setCurrentUser({ id: 'demo-d', nom: 'Mamadou Diallo', telephone: '620 11 22 33', role: 'conducteur', plaque: 'TM-204' });
  switchAppTab('conducteur');
  closeAuthModal();
  showToast('Connecté en mode Conducteur (Mamadou Diallo)');
});

document.getElementById('registerForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const nom = document.getElementById('regNom').value.trim();
  const telephone = document.getElementById('regTel').value.trim();
  const mot_de_passe = document.getElementById('regPass').value;
  const role = document.getElementById('regRole').value;
  const plaque = role === 'conducteur' ? document.getElementById('regPlaque').value.trim() : null;

  const users = loadJSON(STORAGE_KEYS.users, []);
  if (users.some((u) => u.telephone === telephone)) {
    showMsg('authMsg', 'Ce numéro est déjà inscrit. Utilisez l’onglet Connexion.', 'error');
    return;
  }

  const newUser = { id: 'U-' + Date.now(), nom, telephone, mot_de_passe, role, plaque };
  users.push(newUser);
  saveJSON(STORAGE_KEYS.users, users);
  setCurrentUser(newUser);
  showMsg('authMsg', `Compte créé ! Bienvenue ${nom}.`, 'success');
  if (role === 'conducteur') switchAppTab('conducteur');
  showToast(`Bienvenue ${nom} !`);
  setTimeout(closeAuthModal, 850);
});

document.getElementById('loginForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const telephone = document.getElementById('logTel').value.trim();
  const mot_de_passe = document.getElementById('logPass').value;
  const users = loadJSON(STORAGE_KEYS.users, []);
  const found = users.find((u) => u.telephone === telephone && u.mot_de_passe === mot_de_passe);

  if (!found) {
    showMsg('authMsg', 'Numéro ou mot de passe introuvable. Essayez « Inscription » ou un accès Démo.', 'error');
    return;
  }

  setCurrentUser(found);
  showMsg('authMsg', `Bon retour ${found.nom} !`, 'success');
  if (found.role === 'conducteur') switchAppTab('conducteur');
  showToast(`Connecté en tant que ${found.nom}`);
  setTimeout(closeAuthModal, 750);
});

// =====================================================
// CALCUL DES TARIFS & RÉSERVATION
// =====================================================
function computeRouteInfo(from, to, mult = 1) {
  if (!from || !to || from === to) return { km: 0, min: 0, prix: 0 };
  const baseInfo = ROUTE_TABLE[`${from}|${to}`] || ROUTE_TABLE[`${to}|${from}`] || { km: 2.8, min: 7, base: 7000 };
  const prix = Math.round((baseInfo.base * mult) / 500) * 500;
  return { km: baseInfo.km, min: baseInfo.min, prix };
}

const departSelect = document.getElementById('depart');
const destSelect = document.getElementById('destination');

function updateBookingPrice() {
  const info = computeRouteInfo(departSelect.value, destSelect.value, selectedService.mult);
  if (info.prix === 0) {
    document.getElementById('distanceDisplay').textContent = '0 km';
    document.getElementById('etaDisplay').textContent = '—';
    document.getElementById('priceDisplay').textContent = 'Trajet identique';
  } else {
    document.getElementById('distanceDisplay').textContent = `${info.km.toFixed(1).replace('.', ',')} km`;
    document.getElementById('etaDisplay').textContent = `~${info.min} min`;
    document.getElementById('priceDisplay').textContent = formatGNF(info.prix);
  }
  return info;
}

departSelect.addEventListener('change', updateBookingPrice);
destSelect.addEventListener('change', updateBookingPrice);

document.getElementById('swapRouteBtn').addEventListener('click', () => {
  const tmp = departSelect.value;
  departSelect.value = destSelect.value;
  destSelect.value = tmp;
  updateBookingPrice();
});

document.querySelectorAll('.service-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.service-chip').forEach((c) => c.classList.remove('active'));
    chip.classList.add('active');
    selectedService = {
      type: chip.dataset.service,
      mult: Number(chip.dataset.mult || 1),
      label: chip.querySelector('span').textContent.replace(/^[^\wÀ-ÿ]+/, '').trim(),
    };
    updateBookingPrice();
  });
});

document.querySelectorAll('[data-quick-from]').forEach((btn) => {
  btn.addEventListener('click', () => {
    departSelect.value = btn.dataset.quickFrom;
    destSelect.value = btn.dataset.quickTo;
    updateBookingPrice();
    showToast(`Trajet chargé : ${btn.dataset.quickFrom} → ${btn.dataset.quickTo}`);
  });
});

// =====================================================
// SUIVI DE COURSE EN DIRECT + PARTAGE DE REÇU
// =====================================================
function clearTrackingTimers() {
  trackingTimers.forEach((t) => clearTimeout(t));
  trackingTimers = [];
}

function setTrackingStage(stageIndex, destination, etaMin) {
  const stages = [
    { pct: 16, badge: 'Recherche', eta: `~${etaMin} min`, text: "🔎 Recherche du taxi-motard le plus proche..." },
    { pct: 46, badge: 'Assignée', eta: `~${Math.max(2, etaMin - 1)} min`, text: '✅ Motard assigné : il arrive à votre point de départ !' },
    { pct: 76, badge: 'En trajet', eta: '~2 min', text: `🏍️ Course en cours vers ${destination}` },
    { pct: 100, badge: 'Arrivé', eta: 'Terminé', text: '🏁 Arrivé à destination — Merci d’avoir voyagé avec Timbi Moto !' },
  ];
  const s = stages[Math.min(stageIndex, stages.length - 1)];
  document.getElementById('statusPill').textContent = s.text;
  document.getElementById('trackingBadge').textContent = s.badge;
  document.getElementById('trackEtaPill').textContent = s.eta;
  document.getElementById('progressFill').style.width = `${s.pct}%`;
  document.getElementById('progressMoto').style.left = `${s.pct}%`;
  document.querySelectorAll('.progress-steps .step-dot').forEach((dot, idx) => {
    dot.classList.toggle('active', idx <= stageIndex);
  });
  if (activeTracking) activeTracking.stage = stageIndex;
}

function startTracking(course, etaMin) {
  clearTrackingTimers();
  const driver =
    preferredDriverIdx !== null
      ? DRIVERS_POOL[preferredDriverIdx]
      : DRIVERS_POOL[Math.floor(Math.random() * DRIVERS_POOL.length)];
  preferredDriverIdx = null;

  activeTracking = { course, driver, etaMin, stage: 0 };

  document.getElementById('trackingIdle').classList.add('hidden');
  document.getElementById('trackingActive').classList.remove('hidden');
  document.getElementById('trackingSubtitle').textContent = `Course #${course.id} suivie en direct`;

  document.getElementById('trackFromTag').textContent = course.depart;
  document.getElementById('trackToTag').textContent = course.destination;
  document.getElementById('driverAvatar').textContent = driver.initials;
  document.getElementById('driverName').textContent = driver.name;
  document.getElementById('driverInfo').textContent = `${driver.moto} • Plaque ${driver.plate} • ★ ${driver.rating}`;

  const waMsg = encodeURIComponent(
    `Bonjour ${driver.name}, j'ai réservé la course Timbi Moto #${course.id} (${course.depart} → ${course.destination}, ${formatGNF(course.prix)}).`
  );
  document.getElementById('driverWhatsAppBtn').href = `https://wa.me/${driver.phone}?text=${waMsg}`;

  document.getElementById('tripCode').textContent = `#${course.id}`;
  document.getElementById('tripRoute').textContent = `${course.depart} → ${course.destination}`;
  document.getElementById('tripService').textContent = `${course.service} • ${course.paiement}`;
  document.getElementById('tripPrice').textContent = formatGNF(course.prix);
  document.getElementById('tripFee').textContent = formatGNF(course.commission);

  setTrackingStage(0, course.destination, etaMin);

  trackingTimers.push(setTimeout(() => setTrackingStage(1, course.destination, etaMin), 2200));
  trackingTimers.push(setTimeout(() => setTrackingStage(2, course.destination, etaMin), 5200));
  trackingTimers.push(
    setTimeout(() => {
      setTrackingStage(3, course.destination, etaMin);
      showToast('🏁 Vous êtes arrivé ! Laissez une note dans la section Avis.');
    }, 9000)
  );
}

document.getElementById('advanceStepBtn').addEventListener('click', () => {
  if (!activeTracking) return;
  clearTrackingTimers();
  const next = Math.min(3, activeTracking.stage + 1);
  setTrackingStage(next, activeTracking.course.destination, activeTracking.etaMin);
});

document.getElementById('shareReceiptBtn').addEventListener('click', async () => {
  if (!activeTracking) return;
  const c = activeTracking.course;
  const d = activeTracking.driver;
  const summary = `🏍️ Reçu Timbi Moto #${c.id}\nTrajet : ${c.depart} → ${c.destination}\nFormule : ${c.service} (${c.paiement})\nTarif : ${formatGNF(c.prix)}\nConducteur : ${d.name} (${d.plate})`;

  if (navigator.share) {
    try {
      await navigator.share({ title: `Reçu Timbi Moto #${c.id}`, text: summary });
      return;
    } catch {
      // Fallback to clipboard
    }
  }
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(summary);
      showToast('Reçu copié ! Vous pouvez le coller sur WhatsApp.');
      return;
    } catch {
      // Fallback
    }
  }
  showToast(`Reçu #${c.id} prêt à partager.`);
});

document.getElementById('cancelCourseBtn').addEventListener('click', () => {
  clearTrackingTimers();
  activeTracking = null;
  document.getElementById('trackingActive').classList.add('hidden');
  document.getElementById('trackingIdle').classList.remove('hidden');
  document.getElementById('trackingBadge').textContent = 'Prêt';
  document.getElementById('trackingSubtitle').textContent = 'Visualisez la progression de votre motard';
  showToast('Prêt pour une nouvelle commande.');
});

// Soumission commande Passager
document.getElementById('bookingForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const depart = departSelect.value;
  const destination = destSelect.value;
  const telephone = document.getElementById('telClient').value.trim();
  const paiement = document.getElementById('paymentMode').value;
  const repere = document.getElementById('landmarkNote').value.trim();
  const info = updateBookingPrice();

  if (info.prix === 0) {
    showMsg('bookingMsg', 'Le départ et la destination doivent être différents.', 'error');
    return;
  }

  const course = {
    id: 'TM-' + Math.floor(1000 + Math.random() * 9000),
    depart,
    destination,
    telephone,
    repere,
    service: selectedService.label,
    paiement,
    prix: info.prix,
    commission: Math.round(info.prix * 0.1),
    statut: 'en_attente',
    date: new Date().toISOString(),
  };

  courses.unshift(course);
  saveJSON(STORAGE_KEYS.courses, courses.slice(0, 50));
  refreshAllCourseViews();

  showMsg('bookingMsg', `Commande #${course.id} confirmée (${depart} → ${destination}, ${formatGNF(course.prix)}) !`, 'success');
  showToast(`Course #${course.id} envoyée aux motards !`);
  startTracking(course, info.min);
  document.getElementById('landmarkNote').value = '';
});

// =====================================================
// ESPACE CONDUCTEUR & GRAPHIQUE HEBDOMADAIRE
// =====================================================
function renderWeeklyChart() {
  const container = document.getElementById('weeklyBars');
  if (!container) return;
  const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Auj'];
  const values = driverStats.weekly;
  const max = Math.max(...values, 10000);
  const total = values.reduce((a, b) => a + b, 0);

  document.getElementById('weeklyTotalBadge').textContent = formatGNF(total);
  document.getElementById('kpiRides').textContent = driverStats.ridesToday;
  document.getElementById('kpiEarnings').textContent = formatGNF(driverStats.earningsToday);

  container.innerHTML = values
    .map((val, idx) => {
      const h = Math.max(14, Math.round((val / max) * 100));
      const isToday = idx === values.length - 1;
      return `
        <div class="bar-col ${isToday ? 'today' : ''}" title="${days[idx]} : ${formatGNF(val)}">
          <div class="bar-fill" style="height:${h}%"></div>
          <small>${days[idx]}</small>
        </div>
      `;
    })
    .join('');
}

function renderDriverRequests() {
  const list = document.getElementById('requestsList');
  if (!list) return;
  list.innerHTML = '';

  if (!driverOnline) {
    list.innerHTML = '<p class="muted">Vous êtes hors ligne. Passez en ligne pour recevoir les demandes en direct.</p>';
    return;
  }

  const activeItems = courses.filter((c) => c.statut === 'en_attente' || c.statut === 'acceptee');
  if (!activeItems.length) {
    list.innerHTML = '<p class="muted">Aucune demande en attente. Cliquez sur « + Nouvelle demande » ou commandez côté Passager.</p>';
    return;
  }

  activeItems.forEach((req) => {
    const net = Math.round(req.prix * 0.9);
    const isAccepted = req.statut === 'acceptee';
    const div = document.createElement('div');
    div.className = 'request-item';
    div.innerHTML = `
      <div>
        <strong>${escapeHtml(req.depart)} → ${escapeHtml(req.destination)}</strong>
        <small>#${escapeHtml(req.id)} • ${escapeHtml(req.service || 'Standard')} • Net : ${formatGNF(net)} • ${formatRelativeTime(req.date)}</small>
      </div>
      <button type="button" class="btn ${isAccepted ? 'btn-outline' : 'btn-primary'} btn-xs">
        ${isAccepted ? 'Terminer ✓' : 'Accepter'}
      </button>
    `;
    div.querySelector('button').addEventListener('click', () => {
      if (!isAccepted) {
        req.statut = 'acceptee';
        showToast(`Course #${req.id} acceptée ! En route vers ${req.depart}.`);
      } else {
        req.statut = 'terminee';
        driverStats.ridesToday += 1;
        driverStats.earningsToday += net;
        driverStats.weekly[driverStats.weekly.length - 1] += net;
        saveJSON(STORAGE_KEYS.driverStats, driverStats);
        renderWeeklyChart();
        showToast(`Course terminée ! +${formatGNF(net)} ajoutés à vos gains.`);
      }
      saveJSON(STORAGE_KEYS.courses, courses);
      refreshAllCourseViews();
    });
    list.appendChild(div);
  });
}

document.getElementById('toggleOnlineBtn').addEventListener('click', () => {
  driverOnline = !driverOnline;
  const txt = document.getElementById('driverStatusText');
  txt.textContent = driverOnline ? '● En ligne' : '● Hors ligne';
  txt.className = driverOnline ? 'text-green' : 'text-danger';
  document.getElementById('toggleOnlineBtn').textContent = driverOnline ? 'Passer hors ligne' : 'Passer en ligne';
  renderDriverRequests();
  showToast(driverOnline ? 'Statut conducteur : En ligne' : 'Statut conducteur : Hors ligne');
});

document.getElementById('simulateBonusBtn').addEventListener('click', () => {
  const names = Object.keys(ZONES);
  const from = names[Math.floor(Math.random() * names.length)];
  let to = names[Math.floor(Math.random() * names.length)];
  while (to === from) to = names[Math.floor(Math.random() * names.length)];
  const info = computeRouteInfo(from, to, 1);

  const course = {
    id: 'TM-' + Math.floor(1000 + Math.random() * 9000),
    depart: from,
    destination: to,
    telephone: `620 ${Math.floor(10 + Math.random() * 89)} ${Math.floor(10 + Math.random() * 89)} 00`,
    service: 'Standard',
    paiement: Math.random() > 0.5 ? 'Orange Money' : 'Espèces',
    prix: info.prix,
    commission: Math.round(info.prix * 0.1),
    statut: 'en_attente',
    date: new Date().toISOString(),
  };

  courses.unshift(course);
  saveJSON(STORAGE_KEYS.courses, courses.slice(0, 50));
  refreshAllCourseViews();
  showToast(`Nouvelle demande reçue : ${from} → ${to} (${formatGNF(info.prix)})`);
});

// Calculateur de revenus motard
const ridesRange = document.getElementById('ridesPerDayRange');
const fareRange = document.getElementById('avgFareRange');
function updateEarningsCalc() {
  const rides = Number(ridesRange.value);
  const fare = Number(fareRange.value);
  const daily = Math.round(rides * fare * 0.9);
  document.getElementById('ridesPerDayVal').textContent = `${rides} courses/jour`;
  document.getElementById('avgFareVal').textContent = formatGNF(fare);
  document.getElementById('calcDaily').textContent = formatGNF(daily);
  document.getElementById('calcWeekly').textContent = formatGNF(daily * 6);
  document.getElementById('calcMonthly').textContent = formatGNF(daily * 26);
}
ridesRange.addEventListener('input', updateEarningsCalc);
fareRange.addEventListener('input', updateEarningsCalc);
updateEarningsCalc();

// =====================================================
// HISTORIQUE & FILTRES
// =====================================================
const STATUS_LABELS = {
  en_attente: 'En attente',
  acceptee: 'Acceptée',
  terminee: 'Terminée',
  annulee: 'Annulée',
};

function renderHistory() {
  const list = document.getElementById('historyList');
  if (!list) return;
  const query = (document.getElementById('historySearchInput').value || '').trim().toLowerCase();

  const totalVolume = courses.reduce((acc, c) => acc + Number(c.prix || 0), 0);
  document.getElementById('totalVolumeBadge').textContent = `Volume : ${formatGNF(totalVolume)}`;

  const filtered = courses.filter((c) => {
    const matchesStatus = activeHistoryFilter === 'all' || c.statut === activeHistoryFilter;
    const hay = `${c.id} ${c.depart} ${c.destination} ${c.telephone} ${c.service}`.toLowerCase();
    return matchesStatus && (!query || hay.includes(query));
  });

  list.innerHTML = '';
  if (!filtered.length) {
    list.innerHTML = '<p class="muted">Aucune course ne correspond à votre recherche.</p>';
    return;
  }

  filtered.forEach((c) => {
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
      <div>
        <strong>${escapeHtml(c.depart)} → ${escapeHtml(c.destination)}</strong>
        <small>#${escapeHtml(c.id)} • ${formatGNF(c.prix)} • ${escapeHtml(c.paiement || 'Espèces')} • ${formatRelativeTime(c.date)}</small>
      </div>
      <div class="history-right">
        <span class="status-badge status-${escapeHtml(c.statut)}">${STATUS_LABELS[c.statut] || c.statut}</span>
        <button type="button" class="btn btn-outline btn-xs" title="Recommander ce trajet">↻</button>
      </div>
    `;
    div.querySelector('button').addEventListener('click', () => {
      departSelect.value = c.depart;
      destSelect.value = c.destination;
      updateBookingPrice();
      switchAppTab('passager');
      showToast(`Trajet rechargé : ${c.depart} → ${c.destination}`);
    });
    list.appendChild(div);
  });
}

document.querySelectorAll('#statusFilterPills .filter-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('#statusFilterPills .filter-pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    activeHistoryFilter = pill.dataset.filter;
    renderHistory();
  });
});

document.getElementById('historySearchInput').addEventListener('input', renderHistory);

function refreshAllCourseViews() {
  const pending = courses.filter((c) => c.statut === 'en_attente').length;
  document.getElementById('pendingCountBadge').textContent = pending;
  document.getElementById('historyCountBadge').textContent = courses.length;
  document.getElementById('liveRidesCounter').textContent = Math.max(28, 24 + courses.length);
  renderDriverRequests();
  renderHistory();
}

// =====================================================
// CARTE SVG INTERACTIVE DE TIMBI MADINA
// =====================================================
let mapFrom = 'Centre-ville';
let mapTo = 'Marché Central';
let pickFromNext = true;

function updateSvgMapUI() {
  document.querySelectorAll('.map-node').forEach((node) => {
    const z = node.dataset.zone;
    node.classList.toggle('selected-from', z === mapFrom);
    node.classList.toggle('selected-to', z === mapTo);
  });

  const p1 = ZONES[mapFrom];
  const p2 = ZONES[mapTo];
  const line = document.getElementById('svgRouteLine');
  if (p1 && p2 && line) {
    line.setAttribute('x1', p1.x);
    line.setAttribute('y1', p1.y);
    line.setAttribute('x2', p2.x);
    line.setAttribute('y2', p2.y);
  }

  const info = computeRouteInfo(mapFrom, mapTo, 1);
  document.getElementById('mapFromLabel').textContent = mapFrom;
  document.getElementById('mapToLabel').textContent = mapTo;
  document.getElementById('mapDistLabel').textContent = `${info.km.toFixed(1).replace('.', ',')} km`;
  document.getElementById('mapTimeLabel').textContent = `~${info.min} min`;
  document.getElementById('mapPriceLabel').textContent = formatGNF(info.prix);
}

document.querySelectorAll('.map-node').forEach((node) => {
  const onSelect = () => {
    const chosen = node.dataset.zone;
    if (pickFromNext) {
      mapFrom = chosen;
      if (mapFrom === mapTo) mapTo = Object.keys(ZONES).find((z) => z !== mapFrom);
      pickFromNext = false;
      document.getElementById('mapInstruction').textContent = `Départ fixé à « ${mapFrom} ». Sélectionnez maintenant la destination.`;
    } else {
      if (chosen === mapFrom) {
        showToast('Choisissez une destination différente du départ.');
        return;
      }
      mapTo = chosen;
      pickFromNext = true;
      document.getElementById('mapInstruction').textContent = 'Itinéraire prêt ! Cliquez sur un autre quartier pour modifier.';
    }
    updateSvgMapUI();
  };
  node.addEventListener('click', onSelect);
  node.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect();
    }
  });
});

document.getElementById('applyMapRouteBtn').addEventListener('click', () => {
  departSelect.value = mapFrom;
  destSelect.value = mapTo;
  updateBookingPrice();
  switchAppTab('passager');
  document.getElementById('application').scrollIntoView({ behavior: 'smooth' });
  showToast(`Trajet appliqué : ${mapFrom} → ${mapTo}`);
});

updateSvgMapUI();

// =====================================================
// AVIS & RÉPARTITION DES NOTES
// =====================================================
let selectedRating = 5;
const starButtons = document.querySelectorAll('#starPicker button');
starButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedRating = Number(btn.dataset.value);
    starButtons.forEach((s) => s.classList.toggle('selected', Number(s.dataset.value) <= selectedRating));
  });
});

function renderReviews() {
  const list = document.getElementById('reviewsList');
  const bars = document.getElementById('ratingBars');
  if (!list || !bars) return;

  const total = reviews.length;
  const avgNum = total ? reviews.reduce((s, r) => s + Number(r.note || 5), 0) / total : 5;
  const avgStr = avgNum.toFixed(1).replace('.', ',');

  document.getElementById('avgRatingBig').textContent = avgStr;
  document.getElementById('heroRatingStat').textContent = `${avgStr} ★`;
  document.getElementById('reviewsCountBadge').textContent = `${total} avis vérifiés`;

  bars.innerHTML = [5, 4, 3, 2, 1]
    .map((star) => {
      const count = reviews.filter((r) => Number(r.note) === star).length;
      const pct = total ? Math.round((count / total) * 100) : 0;
      return `
        <div class="rating-bar-row">
          <span>${star} ★</span>
          <div class="rating-track"><div class="rating-fill" style="width:${pct}%"></div></div>
          <span>${count}</span>
        </div>
      `;
    })
    .join('');

  list.innerHTML = '';
  reviews.forEach((r) => {
    const note = Math.max(1, Math.min(5, Number(r.note || 5)));
    const div = document.createElement('div');
    div.className = 'review-item';
    div.innerHTML = `
      <div class="review-top">
        <strong>${escapeHtml(r.nom)}</strong>
        <span class="review-stars" aria-label="${note} sur 5">${'★'.repeat(note)}${'☆'.repeat(5 - note)}</span>
      </div>
      <p>« ${escapeHtml(r.commentaire)} »</p>
    `;
    list.appendChild(div);
  });
}

document.getElementById('reviewForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const nom = document.getElementById('reviewerName').value.trim();
  const commentaire = document.getElementById('reviewComment').value.trim();
  if (!nom || !commentaire) return;

  reviews.unshift({ nom, note: selectedRating, commentaire, date: new Date().toISOString() });
  saveJSON(STORAGE_KEYS.reviews, reviews.slice(0, 40));
  renderReviews();
  e.target.reset();
  selectedRating = 5;
  starButtons.forEach((s) => s.classList.add('selected'));
  showMsg('reviewMsg', 'Merci ! Votre avis a bien été publié.', 'success');
  showToast('Avis publié !');
});

// =====================================================
// FAQ ACCORDÉON
// =====================================================
document.querySelectorAll('.faq-question').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach((el) => {
      el.classList.remove('open');
      el.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
    });
    if (!wasOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

// Sync multi-onglets en direct
if (syncChannel) {
  syncChannel.onmessage = () => {
    courses = loadJSON(STORAGE_KEYS.courses, DEFAULT_COURSES);
    reviews = loadJSON(STORAGE_KEYS.reviews, DEFAULT_REVIEWS);
    driverStats = loadJSON(STORAGE_KEYS.driverStats, driverStats);
    updateNavUI();
    refreshAllCourseViews();
    renderWeeklyChart();
    renderReviews();
  };
}

// =====================================================
// INITIALISATION
// =====================================================
updateNavUI();
updateBookingPrice();
renderWeeklyChart();
refreshAllCourseViews();
renderReviews();
