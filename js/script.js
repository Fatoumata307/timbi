// =====================================================
// TIMBI MOTO — APPLICATION DYNAMIQUE (VERCEL + SUPABASE)
// =====================================================
const SUPABASE_URL = 'https://zcivqrrveoabxiqghyob.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_I7xSrCfsUJYnJxQrz6zgIg_WLlIsbt-';

const isConfigured =
  Boolean(SUPABASE_URL) &&
  Boolean(SUPABASE_ANON_KEY) &&
  SUPABASE_URL !== 'VOTRE_PROJECT_URL' &&
  SUPABASE_ANON_KEY !== 'VOTRE_ANON_PUBLIC_KEY' &&
  Boolean(window.supabase);

const supabaseClient = isConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// =====================================================
// DONNÉES DE RÉFÉRENCE (TIMBI MADINA)
// =====================================================
const ZONES = {
  'Centre-ville': { x: 320, y: 190 },
  'Marché Central': { x: 205, y: 120 },
  'Gare Routière': { x: 460, y: 125 },
  'Sous-préfecture': { x: 320, y: 68 },
  'Hôpital / Centre de Santé': { x: 130, y: 275 },
  'Lycée / Collège': { x: 320, y: 315 },
  'Quartier Périphérique': { x: 520, y: 280 },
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
  { name: 'Mamadou Diallo', initials: 'MD', moto: 'TVS Star HLX', plate: 'TM-204', rating: '4,9', phone: '224620112233' },
  { name: 'Ibrahima Sow', initials: 'IS', moto: 'Bajaj Boxer', plate: 'TM-118', rating: '4,8', phone: '224621445566' },
  { name: 'Ousmane Bah', initials: 'OB', moto: 'Haojue 125', plate: 'TM-309', rating: '5,0', phone: '224622778899' },
  { name: 'Alpha Barry', initials: 'AB', moto: 'TVS Apache', plate: 'TM-412', rating: '4,9', phone: '224623334455' },
];

const DEFAULT_REVIEWS = [
  { nom_client: 'Mamadou D.', note: 5, commentaire: 'Très pratique pour aller rapidement au marché sans attendre.' },
  { nom_client: 'Aïssatou B.', note: 5, commentaire: "Interface claire et prix connu d'avance. Je recommande vivement !" },
  { nom_client: 'Ibrahima S.', note: 4, commentaire: 'Excellente initiative pour organiser les motards de Timbi Madina.' },
];

const DEFAULT_COURSES = [
  { id: 'demo-1', depart: 'Marché Central', destination: 'Lycée / Collège', telephone_client: '620 45 12 88', prix: 7000, commission: 700, statut: 'en_attente', date_course: new Date(Date.now() - 4 * 60000).toISOString() },
  { id: 'demo-2', depart: 'Gare Routière', destination: 'Sous-préfecture', telephone_client: '622 18 90 11', prix: 5500, commission: 550, statut: 'en_attente', date_course: new Date(Date.now() - 9 * 60000).toISOString() },
  { id: 'demo-3', depart: 'Centre-ville', destination: 'Hôpital / Centre de Santé', telephone_client: '621 77 30 04', prix: 6000, commission: 600, statut: 'terminee', date_course: new Date(Date.now() - 35 * 60000).toISOString() },
];

// =====================================================
// ÉTAT DE L'APPLICATION
// =====================================================
let supabaseOnline = false;
let coursesCache = [];
let reviewsCache = [];
let selectedService = { type: 'standard', mult: 1, label: 'Standard' };
let driverOnline = true;
let driverRidesToday = 4;
let driverEarningsToday = 22500;
let activeTracking = null;
let trackingTimers = [];

// =====================================================
// UTILITAIRES UI
// =====================================================
let toastTimeout;
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.add('hidden'), 3600);
}

function showMsg(elId, text, type = 'success') {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = text;
  el.className = 'status-msg ' + type;
}

function clearMsg(elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = '';
  el.className = 'status-msg';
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

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function updateSyncBadge(online) {
  supabaseOnline = online;
  const badge = document.getElementById('syncBadge');
  const text = document.getElementById('syncText');
  if (!badge || !text) return;
  if (online) {
    badge.classList.remove('demo');
    text.textContent = 'Supabase connecté';
  } else {
    badge.classList.add('demo');
    text.textContent = 'Mode démo local';
  }
}

// =====================================================
// HORLOGE EN DIRECT & MENU MOBILE & SCROLL REVEAL
// =====================================================
function updateClock() {
  const el = document.getElementById('liveClock');
  if (!el) return;
  el.textContent = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}
updateClock();
setInterval(updateClock, 15000);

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

// Animations au défilement
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

// Compteurs animés Hero
function animateCounters() {
  document.querySelectorAll('.counter').forEach((counter) => {
    const target = Number(counter.dataset.target || 0);
    const suffix = counter.dataset.suffix || '';
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 35));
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

// =====================================================
// RADAR HERO INTERACTIF
// =====================================================
document.querySelectorAll('.pin-moto').forEach((pin) => {
  pin.addEventListener('click', () => {
    document.querySelectorAll('.pin-moto').forEach((p) => p.classList.remove('active'));
    pin.classList.add('active');
    const driver = pin.dataset.driver;
    const eta = pin.dataset.eta;
    const plate = pin.dataset.plate;
    document.getElementById('radarDriverCount').textContent = `${driver} (${plate})`;
    document.getElementById('radarDriverDetail').textContent = `Disponible maintenant • Arrivée estimée : ${eta}`;
  });
});

// =====================================================
// ONGLETS PRINCIPAUX (PASSAGER / CONDUCTEUR / HISTORIQUE)
// =====================================================
function switchAppTab(tabName) {
  document.querySelectorAll('.app-tab-btn').forEach((btn) => {
    const isActive = btn.dataset.appTab === tabName;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });
  document.querySelectorAll('.app-tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `panel-${tabName}`);
  });
}

document.querySelectorAll('.app-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchAppTab(btn.dataset.appTab));
});

// =====================================================
// GESTION UTILISATEUR & AUTHENTIFICATION (SUPABASE + LOCAL)
// =====================================================
function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('timbi_user') || 'null');
  } catch {
    return null;
  }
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
    const telInput = document.getElementById('telClient');
    if (telInput && !telInput.value && user.telephone) {
      telInput.value = user.telephone;
    }
    const reviewerInput = document.getElementById('reviewerName');
    if (reviewerInput && !reviewerInput.value && user.nom) {
      reviewerInput.value = user.nom;
    }
  } else {
    openAuthBtn.style.display = 'inline-flex';
    userArea.style.display = 'none';
  }
}

const authModal = document.getElementById('authModal');
document.getElementById('openAuthBtn').addEventListener('click', () => {
  clearMsg('authMsg');
  authModal.classList.add('active');
  authModal.setAttribute('aria-hidden', 'false');
});
function closeAuthModal() {
  authModal.classList.remove('active');
  authModal.setAttribute('aria-hidden', 'true');
}
document.getElementById('closeAuthBtn').addEventListener('click', closeAuthModal);
authModal.addEventListener('click', (e) => {
  if (e.target === authModal) closeAuthModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && authModal.classList.contains('active')) closeAuthModal();
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  localStorage.removeItem('timbi_user');
  updateNavUI();
  showToast('Vous êtes déconnecté.');
});

// Onglets modale Auth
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

function getLocalUsers() {
  try {
    return JSON.parse(localStorage.getItem('timbi_local_users') || '[]');
  } catch {
    return [];
  }
}

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nom = document.getElementById('regNom').value.trim();
  const telephone = document.getElementById('regTel').value.trim();
  const mot_de_passe = document.getElementById('regPass').value;
  const role = document.getElementById('regRole').value;
  const plaque_moto = role === 'conducteur' ? document.getElementById('regPlaque').value.trim() : null;

  let createdUser = null;

  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('users')
      .insert([{ nom, telephone, mot_de_passe, role, plaque_moto }])
      .select();

    if (!error && data && data[0]) {
      createdUser = data[0];
      updateSyncBadge(true);
    } else if (error && error.code === '23505') {
      showMsg('authMsg', 'Ce numéro de téléphone est déjà inscrit. Essayez de vous connecter.', 'error');
      return;
    }
  }

  if (!createdUser) {
    const localUsers = getLocalUsers();
    if (localUsers.some((u) => u.telephone === telephone)) {
      showMsg('authMsg', 'Ce numéro est déjà enregistré localement.', 'error');
      return;
    }
    createdUser = { id: Date.now(), nom, telephone, mot_de_passe, role, plaque_moto, disponible: true };
    localUsers.push(createdUser);
    localStorage.setItem('timbi_local_users', JSON.stringify(localUsers));
  }

  localStorage.setItem('timbi_user', JSON.stringify(createdUser));
  showMsg('authMsg', `Compte créé ! Bienvenue ${nom}.`, 'success');
  updateNavUI();
  if (role === 'conducteur') switchAppTab('conducteur');
  showToast(`Bienvenue ${nom} (${role}) !`);
  setTimeout(closeAuthModal, 900);
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const telephone = document.getElementById('logTel').value.trim();
  const mot_de_passe = document.getElementById('logPass').value;

  let foundUser = null;

  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('users')
      .select('*')
      .eq('telephone', telephone)
      .eq('mot_de_passe', mot_de_passe)
      .maybeSingle();

    if (!error && data) {
      foundUser = data;
      updateSyncBadge(true);
    }
  }

  if (!foundUser) {
    const localUsers = getLocalUsers();
    foundUser = localUsers.find((u) => u.telephone === telephone && u.mot_de_passe === mot_de_passe) || null;
  }

  if (!foundUser) {
    showMsg('authMsg', 'Numéro ou mot de passe incorrect.', 'error');
    return;
  }

  localStorage.setItem('timbi_user', JSON.stringify(foundUser));
  showMsg('authMsg', `Connexion réussie ! Bon retour ${foundUser.nom}.`, 'success');
  updateNavUI();
  if (foundUser.role === 'conducteur') switchAppTab('conducteur');
  showToast(`Connecté en tant que ${foundUser.nom}`);
  setTimeout(closeAuthModal, 800);
});

// =====================================================
// CALCUL DYNAMIQUE DES TARIFS
// =====================================================
function computeRouteInfo(from, to, mult = 1) {
  if (!from || !to || from === to) {
    return { km: 0, min: 0, prix: 0 };
  }
  const key1 = `${from}|${to}`;
  const key2 = `${to}|${from}`;
  const baseInfo = ROUTE_TABLE[key1] || ROUTE_TABLE[key2] || { km: 2.8, min: 7, base: 7000 };
  const prix = Math.round((baseInfo.base * mult) / 500) * 500;
  return { km: baseInfo.km, min: baseInfo.min, prix };
}

const departSelect = document.getElementById('depart');
const destSelect = document.getElementById('destination');
const distanceDisplay = document.getElementById('distanceDisplay');
const etaDisplay = document.getElementById('etaDisplay');
const priceDisplay = document.getElementById('priceDisplay');

function updateBookingPrice() {
  const info = computeRouteInfo(departSelect.value, destSelect.value, selectedService.mult);
  if (info.prix === 0) {
    distanceDisplay.textContent = '0 km';
    etaDisplay.textContent = '—';
    priceDisplay.textContent = 'Trajet identique';
  } else {
    distanceDisplay.textContent = `${info.km.toFixed(1).replace('.', ',')} km`;
    etaDisplay.textContent = `~${info.min} min`;
    priceDisplay.textContent = formatGNF(info.prix);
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
      label: chip.querySelector('span').textContent.trim(),
    };
    updateBookingPrice();
  });
});

// Trajets rapides
document.querySelectorAll('[data-quick-from]').forEach((btn) => {
  btn.addEventListener('click', () => {
    departSelect.value = btn.dataset.quickFrom;
    destSelect.value = btn.dataset.quickTo;
    updateBookingPrice();
    showToast(`Trajet sélectionné : ${btn.dataset.quickFrom} → ${btn.dataset.quickTo}`);
  });
});

// =====================================================
// SUIVI DE COURSE EN TEMPS RÉEL
// =====================================================
function clearTrackingTimers() {
  trackingTimers.forEach((t) => clearTimeout(t));
  trackingTimers = [];
}

function setTrackingStage(stageIndex, destination) {
  const stages = [
    { pct: 18, badge: 'Recherche', text: "🔎 Recherche d'un taxi-motard proche..." },
    { pct: 48, badge: 'Acceptée', text: '✅ Conducteur assigné : il arrive vers vous !' },
    { pct: 78, badge: 'En cours', text: `🏍️ Course en cours vers ${destination}` },
    { pct: 100, badge: 'Terminée', text: '🏁 Arrivé à destination — Merci d’avoir choisi Timbi Moto !' },
  ];
  const s = stages[Math.min(stageIndex, stages.length - 1)];
  document.getElementById('statusPill').textContent = s.text;
  document.getElementById('trackingBadge').textContent = s.badge;
  document.getElementById('progressFill').style.width = `${s.pct}%`;
  document.getElementById('progressMoto').style.left = `${s.pct}%`;
  document.querySelectorAll('.progress-steps .step-dot').forEach((dot, idx) => {
    dot.classList.toggle('active', idx <= stageIndex);
  });
  if (activeTracking) activeTracking.stage = stageIndex;
}

function startTrackingUI(course, serviceLabel, paymentMode) {
  clearTrackingTimers();
  const driver = DRIVERS_POOL[Math.floor(Math.random() * DRIVERS_POOL.length)];
  activeTracking = { course, driver, stage: 0 };

  document.getElementById('trackingIdle').classList.add('hidden');
  document.getElementById('trackingActive').classList.remove('hidden');

  document.getElementById('driverAvatar').textContent = driver.initials;
  document.getElementById('driverName').textContent = driver.name;
  document.getElementById('driverInfo').textContent = `${driver.moto} • Plaque ${driver.plate} • ★ ${driver.rating}`;
  const waMsg = encodeURIComponent(
    `Bonjour ${driver.name}, je viens de commander une course Timbi Moto (${course.depart} → ${course.destination}).`
  );
  document.getElementById('driverWhatsAppBtn').href = `https://wa.me/${driver.phone}?text=${waMsg}`;

  document.getElementById('tripRoute').textContent = `${course.depart} → ${course.destination}`;
  document.getElementById('tripService').textContent = `${serviceLabel} • ${paymentMode}`;
  document.getElementById('tripPrice').textContent = formatGNF(course.prix);
  document.getElementById('tripFee').textContent = formatGNF(course.commission);

  setTrackingStage(0, course.destination);

  trackingTimers.push(setTimeout(() => setTrackingStage(1, course.destination), 2200));
  trackingTimers.push(setTimeout(() => setTrackingStage(2, course.destination), 5200));
  trackingTimers.push(
    setTimeout(() => {
      setTrackingStage(3, course.destination);
      showToast('🏁 Course terminée ! Vous pouvez laisser un avis ci-dessous.');
    }, 9000)
  );
}

document.getElementById('advanceStepBtn').addEventListener('click', () => {
  if (!activeTracking) return;
  clearTrackingTimers();
  const next = Math.min(3, activeTracking.stage + 1);
  setTrackingStage(next, activeTracking.course.destination);
});

document.getElementById('cancelCourseBtn').addEventListener('click', () => {
  clearTrackingTimers();
  activeTracking = null;
  document.getElementById('trackingActive').classList.add('hidden');
  document.getElementById('trackingIdle').classList.remove('hidden');
  document.getElementById('trackingBadge').textContent = 'Prêt';
  showToast('Prêt pour une nouvelle commande.');
});

// =====================================================
// SYNCHRONISATION DES COURSES (SUPABASE + FALLBACK LOCAL)
// =====================================================
function saveLocalCourses() {
  localStorage.setItem('timbi_local_courses', JSON.stringify(coursesCache.slice(0, 40)));
}

function loadLocalCourses() {
  try {
    const parsed = JSON.parse(localStorage.getItem('timbi_local_courses') || 'null');
    return Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULT_COURSES];
  } catch {
    return [...DEFAULT_COURSES];
  }
}

async function fetchCourses() {
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('courses')
      .select('*')
      .order('date_course', { ascending: false })
      .limit(30);

    if (!error && Array.isArray(data)) {
      updateSyncBadge(true);
      coursesCache = data.length ? data : loadLocalCourses();
      renderDriverRequests();
      renderHistory();
      updateRidesCounter();
      return;
    }
  }
  updateSyncBadge(false);
  coursesCache = loadLocalCourses();
  renderDriverRequests();
  renderHistory();
  updateRidesCounter();
}

function updateRidesCounter() {
  const el = document.getElementById('liveRidesCounter');
  if (el) el.textContent = Math.max(24, coursesCache.length);
  const pending = coursesCache.filter((c) => c.statut === 'en_attente').length;
  document.getElementById('pendingCountBadge').textContent = pending;
  document.getElementById('historyCountBadge').textContent = coursesCache.length;
}

// Soumission commande Passager
document.getElementById('bookingForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const depart = departSelect.value;
  const destination = destSelect.value;
  const telephone_client = document.getElementById('telClient').value.trim();
  const paymentMode = document.getElementById('paymentMode').value;
  const info = updateBookingPrice();

  if (info.prix === 0) {
    showMsg('bookingMsg', 'Le lieu de départ et la destination doivent être différents.', 'error');
    return;
  }

  const submitBtn = document.getElementById('bookSubmitBtn');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Envoi de la demande...';

  const prix = info.prix;
  const commission = Math.round(prix * 0.1);
  const user = getCurrentUser();

  let newCourse = {
    id: 'local-' + Date.now(),
    passager_id: user ? user.id : null,
    depart,
    destination,
    telephone_client,
    prix,
    commission,
    statut: 'en_attente',
    date_course: new Date().toISOString(),
  };

  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('courses')
      .insert([
        {
          passager_id: user && typeof user.id === 'number' ? user.id : null,
          depart,
          destination,
          telephone_client,
          prix,
          commission,
          statut: 'en_attente',
        },
      ])
      .select();

    if (!error && data && data[0]) {
      newCourse = data[0];
      updateSyncBadge(true);
    }
  }

  coursesCache.unshift(newCourse);
  saveLocalCourses();
  renderDriverRequests();
  renderHistory();
  updateRidesCounter();

  showMsg(
    'bookingMsg',
    `Course confirmée : ${depart} → ${destination} (${formatGNF(prix)}). Un motard est en cours d'attribution !`,
    'success'
  );
  showToast(`Course confirmée (${formatGNF(prix)}) !`);
  startTrackingUI(newCourse, selectedService.label, paymentMode);

  submitBtn.disabled = false;
  submitBtn.textContent = 'Confirmer la commande';
});

// =====================================================
// ESPACE CONDUCTEUR & CALCULATEUR DE REVENUS
// =====================================================
async function updateCourseStatus(courseId, newStatus) {
  const target = coursesCache.find((c) => String(c.id) === String(courseId));
  if (!target) return;
  target.statut = newStatus;

  if (supabaseClient && typeof courseId === 'number') {
    const user = getCurrentUser();
    const updatePayload = { statut: newStatus };
    if (user && user.role === 'conducteur' && typeof user.id === 'number') {
      updatePayload.conducteur_id = user.id;
    }
    await supabaseClient.from('courses').update(updatePayload).eq('id', courseId);
  }

  saveLocalCourses();
  renderDriverRequests();
  renderHistory();
  updateRidesCounter();
}

function renderDriverRequests() {
  const list = document.getElementById('requestsList');
  if (!list) return;
  list.innerHTML = '';

  if (!driverOnline) {
    list.innerHTML = '<p class="muted">Vous êtes hors ligne. Passez en ligne pour recevoir les demandes en temps réel.</p>';
    return;
  }

  const pending = coursesCache.filter((c) => c.statut === 'en_attente' || c.statut === 'acceptee');
  if (!pending.length) {
    list.innerHTML = '<p class="muted">Aucune demande en attente. Cliquez sur « Simuler une nouvelle demande » ou commandez dans l’onglet Passager.</p>';
    return;
  }

  pending.forEach((req) => {
    const net = Math.round(req.prix * 0.9);
    const item = document.createElement('div');
    item.className = 'request-item';
    const isAccepted = req.statut === 'acceptee';
    item.innerHTML = `
      <div>
        <strong>${escapeHtml(req.depart)} → ${escapeHtml(req.destination)}</strong>
        <small>Tél : ${escapeHtml(req.telephone_client)} • Net : ${formatGNF(net)} • ${formatRelativeTime(req.date_course)}</small>
      </div>
      <button type="button" class="btn ${isAccepted ? 'btn-outline' : 'btn-primary'} btn-xs">
        ${isAccepted ? 'Terminer ✓' : 'Accepter'}
      </button>
    `;
    item.querySelector('button').addEventListener('click', async () => {
      if (!isAccepted) {
        await updateCourseStatus(req.id, 'acceptee');
        showToast(`Course acceptée : ${req.depart} → ${req.destination}`);
      } else {
        await updateCourseStatus(req.id, 'terminee');
        driverRidesToday += 1;
        driverEarningsToday += net;
        document.getElementById('kpiRides').textContent = driverRidesToday;
        document.getElementById('kpiEarnings').textContent = formatGNF(driverEarningsToday);
        showToast(`Course terminée ! +${formatGNF(net)} ajoutés à vos gains.`);
      }
    });
    list.appendChild(item);
  });
}

document.getElementById('toggleOnlineBtn').addEventListener('click', async () => {
  driverOnline = !driverOnline;
  const statusEl = document.getElementById('driverStatusText');
  statusEl.textContent = driverOnline ? '● En ligne' : '● Hors ligne';
  statusEl.className = driverOnline ? 'text-green' : 'text-danger';
  document.getElementById('toggleOnlineBtn').textContent = driverOnline ? 'Passer hors ligne' : 'Passer en ligne';

  const user = getCurrentUser();
  if (supabaseClient && user && user.role === 'conducteur' && typeof user.id === 'number') {
    await supabaseClient.from('users').update({ disponible: driverOnline }).eq('id', user.id);
  }
  renderDriverRequests();
  showToast(driverOnline ? 'Vous êtes maintenant en ligne.' : 'Vous êtes passé hors ligne.');
});

document.getElementById('simulateBonusBtn').addEventListener('click', () => {
  const zoneNames = Object.keys(ZONES);
  const from = zoneNames[Math.floor(Math.random() * zoneNames.length)];
  let to = zoneNames[Math.floor(Math.random() * zoneNames.length)];
  while (to === from) to = zoneNames[Math.floor(Math.random() * zoneNames.length)];
  const info = computeRouteInfo(from, to, 1);

  coursesCache.unshift({
    id: 'sim-' + Date.now(),
    depart: from,
    destination: to,
    telephone_client: '620 ' + Math.floor(10 + Math.random() * 89) + ' ' + Math.floor(10 + Math.random() * 89) + ' 00',
    prix: info.prix,
    commission: Math.round(info.prix * 0.1),
    statut: 'en_attente',
    date_course: new Date().toISOString(),
  });
  saveLocalCourses();
  renderDriverRequests();
  renderHistory();
  updateRidesCounter();
  showToast(`Nouvelle course reçue : ${from} → ${to} !`);
});

document.getElementById('refreshRequestsBtn').addEventListener('click', async () => {
  await fetchCourses();
  showToast('Demandes actualisées.');
});

// Calculateur de revenus motard
const ridesRange = document.getElementById('ridesPerDayRange');
const fareRange = document.getElementById('avgFareRange');
function updateEarningsCalc() {
  const rides = Number(ridesRange.value);
  const fare = Number(fareRange.value);
  const dailyNet = Math.round(rides * fare * 0.9);
  const monthlyNet = dailyNet * 26;
  document.getElementById('ridesPerDayVal').textContent = `${rides} courses/jour`;
  document.getElementById('avgFareVal').textContent = formatGNF(fare);
  document.getElementById('calcDaily').textContent = formatGNF(dailyNet);
  document.getElementById('calcMonthly').textContent = formatGNF(monthlyNet);
}
ridesRange.addEventListener('input', updateEarningsCalc);
fareRange.addEventListener('input', updateEarningsCalc);
updateEarningsCalc();

// =====================================================
// HISTORIQUE EN DIRECT
// =====================================================
const STATUS_LABELS = {
  en_attente: 'En attente',
  acceptee: 'Acceptée',
  en_cours: 'En cours',
  terminee: 'Terminée',
  annulee: 'Annulée',
};

function renderHistory() {
  const list = document.getElementById('historyList');
  if (!list) return;
  const filter = document.getElementById('statusFilter').value;
  const items = filter === 'all' ? coursesCache : coursesCache.filter((c) => c.statut === filter);

  list.innerHTML = '';
  if (!items.length) {
    list.innerHTML = '<p class="muted">Aucune course ne correspond à ce filtre.</p>';
    return;
  }

  items.forEach((c) => {
    const div = document.createElement('div');
    div.className = 'history-item';
    const statusKey = c.statut || 'en_attente';
    div.innerHTML = `
      <div>
        <strong>${escapeHtml(c.depart)} → ${escapeHtml(c.destination)}</strong>
        <small>${formatGNF(c.prix)} • Tél : ${escapeHtml(c.telephone_client)} • ${formatRelativeTime(c.date_course)}</small>
      </div>
      <span class="status-badge status-${escapeHtml(statusKey)}">${STATUS_LABELS[statusKey] || statusKey}</span>
    `;
    list.appendChild(div);
  });
}

document.getElementById('statusFilter').addEventListener('change', renderHistory);
document.getElementById('refreshHistoryBtn').addEventListener('click', async () => {
  await fetchCourses();
  showToast('Historique actualisé.');
});

// =====================================================
// CARTE SVG INTERACTIVE DE TIMBI MADINA
// =====================================================
let mapFrom = 'Centre-ville';
let mapTo = 'Marché Central';
let selectingFromNext = true;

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
  const handleSelect = () => {
    const chosen = node.dataset.zone;
    if (selectingFromNext) {
      mapFrom = chosen;
      if (mapFrom === mapTo) {
        mapTo = Object.keys(ZONES).find((z) => z !== mapFrom);
      }
      selectingFromNext = false;
      document.getElementById('mapInstruction').textContent = `Départ fixé à « ${mapFrom} ». Cliquez maintenant sur votre destination.`;
    } else {
      if (chosen === mapFrom) {
        showToast('Choisissez une destination différente du départ.');
        return;
      }
      mapTo = chosen;
      selectingFromNext = true;
      document.getElementById('mapInstruction').textContent = 'Trajet prêt ! Cliquez sur un autre point pour modifier.';
    }
    updateSvgMapUI();
  };

  node.addEventListener('click', handleSelect);
  node.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleSelect();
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
// AVIS UTILISATEURS (SUPABASE + FALLBACK LOCAL)
// =====================================================
let selectedRating = 5;
const starButtons = document.querySelectorAll('#starPicker button');
starButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedRating = Number(btn.dataset.value);
    starButtons.forEach((s) => s.classList.toggle('selected', Number(s.dataset.value) <= selectedRating));
  });
});

function loadLocalReviews() {
  try {
    const saved = JSON.parse(localStorage.getItem('timbi_local_reviews') || 'null');
    return Array.isArray(saved) && saved.length ? saved : [...DEFAULT_REVIEWS];
  } catch {
    return [...DEFAULT_REVIEWS];
  }
}

function renderReviews() {
  const list = document.getElementById('reviewsList');
  if (!list) return;
  list.innerHTML = '';

  const total = reviewsCache.length;
  const avg = total
    ? (reviewsCache.reduce((sum, r) => sum + Number(r.note || 5), 0) / total).toFixed(1).replace('.', ',')
    : '5,0';
  document.getElementById('avgRatingSummary').textContent = `Moyenne : ${avg} / 5`;
  document.getElementById('reviewsCountBadge').textContent = `${total} avis`;

  reviewsCache.forEach((r) => {
    const note = Math.max(1, Math.min(5, Number(r.note || 5)));
    const div = document.createElement('div');
    div.className = 'review-item';
    div.innerHTML = `
      <div class="review-top">
        <strong>${escapeHtml(r.nom_client)}</strong>
        <span class="review-stars" aria-label="${note} sur 5">${'★'.repeat(note)}${'☆'.repeat(5 - note)}</span>
      </div>
      <p>« ${escapeHtml(r.commentaire)} »</p>
    `;
    list.appendChild(div);
  });
}

async function fetchReviews() {
  if (supabaseClient) {
    const { data, error } = await supabaseClient
      .from('avis')
      .select('*')
      .order('date_avis', { ascending: false })
      .limit(20);

    if (!error && Array.isArray(data)) {
      reviewsCache = data.length ? data : loadLocalReviews();
      renderReviews();
      return;
    }
  }
  reviewsCache = loadLocalReviews();
  renderReviews();
}

document.getElementById('reviewForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nom_client = document.getElementById('reviewerName').value.trim();
  const commentaire = document.getElementById('reviewComment').value.trim();
  if (!nom_client || !commentaire) return;

  const newReview = { nom_client, note: selectedRating, commentaire, date_avis: new Date().toISOString() };

  if (supabaseClient) {
    const { error } = await supabaseClient.from('avis').insert([{ nom_client, note: selectedRating, commentaire }]);
    if (!error) updateSyncBadge(true);
  }

  reviewsCache.unshift(newReview);
  localStorage.setItem('timbi_local_reviews', JSON.stringify(reviewsCache.slice(0, 30)));
  renderReviews();
  e.target.reset();
  selectedRating = 5;
  starButtons.forEach((s) => s.classList.add('selected'));
  showMsg('reviewMsg', 'Merci ! Votre avis a bien été publié.', 'success');
  showToast('Avis publié avec succès !');
});

// =====================================================
// INITIALISATION GLOBALE
// =====================================================
updateNavUI();
updateBookingPrice();
fetchCourses();
fetchReviews();
