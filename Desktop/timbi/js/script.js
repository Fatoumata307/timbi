// =====================================================
// CONFIGURATION SUPABASE (À remplacer par vos clés)
// =====================================================
const SUPABASE_URL = 'https://zcivqrrveoabxiqghyob.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_I7xSrCfsUJYnJxQrz6zgIg_WLlIsbt-';

const isConfigured =
  SUPABASE_URL !== 'VOTRE_PROJECT_URL' &&
  SUPABASE_ANON_KEY !== 'VOTRE_ANON_PUBLIC_KEY' &&
  window.supabase;

const supabaseClient = isConfigured
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// =====================================================
// GESTION UTILISATEUR (SESSION LOCALE)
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
  } else {
    openAuthBtn.style.display = 'inline-flex';
    userArea.style.display = 'none';
  }
}

function showMsg(elId, text, type = 'success') {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = text;
  el.className = 'status-msg ' + type;
}

// =====================================================
// MODALE CONNEXION / INSCRIPTION
// =====================================================
const authModal = document.getElementById('authModal');
const openAuthBtn = document.getElementById('openAuthBtn');
const closeAuthBtn = document.getElementById('closeAuthBtn');
const logoutBtn = document.getElementById('logoutBtn');

openAuthBtn.addEventListener('click', () => authModal.classList.add('active'));
closeAuthBtn.addEventListener('click', () => authModal.classList.remove('active'));
authModal.addEventListener('click', (e) => {
  if (e.target === authModal) authModal.classList.remove('active');
});

logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('timbi_user');
  updateNavUI();
});

// Onglets Connexion / Inscription
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// Afficher champ plaque si rôle = conducteur
document.getElementById('regRole').addEventListener('change', (e) => {
  document.getElementById('plaqueGroup').style.display =
    e.target.value === 'conducteur' ? 'block' : 'none';
});

// Soumission Inscription
document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!supabaseClient) {
    showMsg('authMsg', 'Veuillez configurer SUPABASE_URL et SUPABASE_ANON_KEY dans js/script.js.', 'error');
    return;
  }

  const nom = document.getElementById('regNom').value.trim();
  const telephone = document.getElementById('regTel').value.trim();
  const mot_de_passe = document.getElementById('regPass').value;
  const role = document.getElementById('regRole').value;
  const plaque_moto = role === 'conducteur' ? document.getElementById('regPlaque').value.trim() : null;

  const { data, error } = await supabaseClient
    .from('users')
    .insert([{ nom, telephone, mot_de_passe, role, plaque_moto }])
    .select();

  if (error) {
    showMsg('authMsg', 'Erreur inscription : ' + error.message, 'error');
    return;
  }

  localStorage.setItem('timbi_user', JSON.stringify(data[0]));
  showMsg('authMsg', 'Inscription réussie ! Bienvenue ' + nom + '.', 'success');
  updateNavUI();
  setTimeout(() => authModal.classList.remove('active'), 1000);
});

// Soumission Connexion
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!supabaseClient) {
    showMsg('authMsg', 'Veuillez configurer SUPABASE_URL et SUPABASE_ANON_KEY dans js/script.js.', 'error');
    return;
  }

  const telephone = document.getElementById('logTel').value.trim();
  const mot_de_passe = document.getElementById('logPass').value;

  const { data, error } = await supabaseClient
    .from('users')
    .select('*')
    .eq('telephone', telephone)
    .eq('mot_de_passe', mot_de_passe)
    .single();

  if (error || !data) {
    showMsg('authMsg', 'Numéro ou mot de passe incorrect.', 'error');
    return;
  }

  localStorage.setItem('timbi_user', JSON.stringify(data));
  showMsg('authMsg', 'Connexion réussie ! Bienvenue ' + data.nom + '.', 'success');
  updateNavUI();
  setTimeout(() => authModal.classList.remove('active'), 900);
});

// =====================================================
// COMMANDE DE COURSE
// =====================================================
const departSelect = document.getElementById('depart');
const destSelect = document.getElementById('destination');
const priceDisplay = document.getElementById('priceDisplay');

function updatePrice() {
  const d1 = departSelect.value;
  const d2 = destSelect.value;
  let prix = 5000;
  if (d1 && d2 && d1 !== d2) {
    prix = 5000 + Math.abs(d1.length - d2.length) * 1000;
  }
  priceDisplay.textContent = prix.toLocaleString('fr-FR') + ' GNF';
  return prix;
}

departSelect.addEventListener('change', updatePrice);
destSelect.addEventListener('change', updatePrice);

document.getElementById('bookingForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const depart = departSelect.value;
  const destination = destSelect.value;
  const telephone_client = document.getElementById('telClient').value.trim();
  const prix = updatePrice();
  const commission = Math.round(prix * 0.1);

  if (depart === destination) {
    showMsg('bookingMsg', 'Le départ et la destination doivent être différents.', 'error');
    return;
  }

  if (!supabaseClient) {
    showMsg('bookingMsg', 'Course simulée (configurez Supabase dans js/script.js pour enregistrer en base).', 'error');
    return;
  }

  const user = getCurrentUser();
  const { error } = await supabaseClient
    .from('courses')
    .insert([{
      passager_id: user ? user.id : null,
      depart,
      destination,
      telephone_client,
      prix,
      commission
    }]);

  if (error) {
    showMsg('bookingMsg', 'Erreur commande : ' + error.message, 'error');
    return;
  }

  showMsg('bookingMsg', `Course commandée (${depart} → ${destination}, ${prix} GNF) !`, 'success');
  e.target.reset();
  updatePrice();
});

// Init
updateNavUI();
updatePrice();
