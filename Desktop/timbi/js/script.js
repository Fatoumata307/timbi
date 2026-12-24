// ===== OUTIL NOTIFICATION TOAST =====
const toastEl = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 3500);
}

// ===== MENU MOBILE =====
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));

// ===== COMPTEURS ANIMÉS (HERO) =====
document.querySelectorAll(".counter").forEach((counter) => {
  const target = Number(counter.dataset.target);
  let current = 0;
  const step = Math.max(1, Math.ceil(target / 40));
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      counter.textContent = target;
      clearInterval(timer);
    } else {
      counter.textContent = current;
    }
  }, 30);
});

// ===== ONGLETS PASSAGER / CONDUCTEUR =====
const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    tabContents.forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
  });
});

// ===== CALCUL DYNAMIQUE DU TARIF =====
const departEl = document.getElementById("depart");
const destEl = document.getElementById("destination");
const distanceAffiche = document.getElementById("distanceAffiche");
const tarifAffiche = document.getElementById("tarifAffiche");

const tarifs = {
  "Marché Central-Gare Routière": { dist: "1,8 km", prix: 5000 },
  "Marché Central-Lycée / Collège": { dist: "2,6 km", prix: 6000 },
  "Marché Central-Quartier Périphérique": { dist: "4,5 km", prix: 12000 },
  "Gare Routière-Quartier Périphérique": { dist: "5,2 km", prix: 15000 },
  "Lycée / Collège-Sous-préfecture": { dist: "2,1 km", prix: 5000 },
};

function estimerCourse() {
  const d = departEl.value;
  const a = destEl.value;
  if (d === a) {
    distanceAffiche.textContent = "0 km";
    tarifAffiche.textContent = "Choisissez une autre destination";
    return { dist: "0 km", prix: 0 };
  }
  const key1 = `${d}-${a}`;
  const key2 = `${a}-${d}`;
  const info = tarifs[key1] || tarifs[key2] || { dist: "3,0 km", prix: 8000 };
  distanceAffiche.textContent = info.dist;
  tarifAffiche.textContent = `${info.prix.toLocaleString("fr-FR")} GNF`;
  return info;
}

departEl.addEventListener("change", estimerCourse);
destEl.addEventListener("change", estimerCourse);
estimerCourse();

// ===== SIMULATION SUIVI DE COURSE EN TEMPS RÉEL =====
const courseForm = document.getElementById("courseForm");
const trackingIdle = document.getElementById("trackingIdle");
const trackingActive = document.getElementById("trackingActive");
const statusPill = document.getElementById("statusPill");
const progressFill = document.getElementById("progressFill");
const tripRoute = document.getElementById("tripRoute");
const tripPrice = document.getElementById("tripPrice");
const tripFee = document.getElementById("tripFee");
const cancelCourseBtn = document.getElementById("cancelCourseBtn");

let simTimers = [];
function clearSimTimers() {
  simTimers.forEach((t) => clearTimeout(t));
  simTimers = [];
}

courseForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const info = estimerCourse();
  if (info.prix === 0) {
    showToast("Le départ et la destination doivent être différents.");
    return;
  }

  clearSimTimers();
  trackingIdle.classList.add("hidden");
  trackingActive.classList.remove("hidden");

  const fee = Math.round(info.prix * 0.1);
  tripRoute.textContent = `${departEl.value} → ${destEl.value}`;
  tripPrice.textContent = `${info.prix.toLocaleString("fr-FR")} GNF`;
  tripFee.textContent = `${fee.toLocaleString("fr-FR")} GNF`;

  statusPill.textContent = "🔎 Recherche d'un taxi-motard proche...";
  progressFill.style.width = "20%";
  showToast("Demande envoyée aux motards de Timbi Madina !");

  simTimers.push(setTimeout(() => {
    statusPill.textContent = "✅ Conducteur trouvé : en route vers vous";
    progressFill.style.width = "55%";
  }, 1800));

  simTimers.push(setTimeout(() => {
    statusPill.textContent = "🏍️ Course en cours vers " + destEl.value;
    progressFill.style.width = "85%";
  }, 4200));

  simTimers.push(setTimeout(() => {
    statusPill.textContent = "🏁 Arrivé à destination — Merci d'avoir choisi Timbi Moto !";
    progressFill.style.width = "100%";
  }, 6800));
});

cancelCourseBtn.addEventListener("click", () => {
  clearSimTimers();
  trackingActive.classList.add("hidden");
  trackingIdle.classList.remove("hidden");
  progressFill.style.width = "10%";
  showToast("Simulation réinitialisée.");
});

// ===== ESPACE CONDUCTEUR =====
let isOnline = true;
let ridesToday = 4;
let earningsToday = 22500;

const driverStatusText = document.getElementById("driverStatusText");
const toggleOnlineBtn = document.getElementById("toggleOnlineBtn");
const kpiRides = document.getElementById("kpiRides");
const kpiEarnings = document.getElementById("kpiEarnings");
const requestsList = document.getElementById("requestsList");
const simulateBonusBtn = document.getElementById("simulateBonusBtn");

let pendingRequests = [
  { id: 1, route: "Marché Central → Lycée", price: 6000, client: "Mariama S." },
  { id: 2, route: "Gare Routière → Sous-préfecture", price: 8000, client: "Ibrahima B." },
];

function renderRequests() {
  requestsList.innerHTML = "";
  if (!isOnline) {
    requestsList.innerHTML = `<p class="muted">Passez en ligne pour recevoir des courses.</p>`;
    return;
  }
  if (pendingRequests.length === 0) {
    requestsList.innerHTML = `<p class="muted">Aucune demande en attente pour le moment.</p>`;
    return;
  }
  pendingRequests.forEach((req) => {
    const net = Math.round(req.price * 0.9);
    const div = document.createElement("div");
    div.className = "request-item";
    div.innerHTML = `
      <div>
        <strong>${req.route}</strong>
        <small>Client : ${req.client} • Net conducteur : ${net.toLocaleString("fr-FR")} GNF</small>
      </div>
      <button class="btn btn-primary btn-sm">Accepter</button>
    `;
    div.querySelector("button").addEventListener("click", () => {
      ridesToday += 1;
      earningsToday += net;
      kpiRides.textContent = ridesToday;
      kpiEarnings.textContent = `${earningsToday.toLocaleString("fr-FR")} GNF`;
      pendingRequests = pendingRequests.filter((r) => r.id !== req.id);
      renderRequests();
      showToast(`Course acceptée ! +${net.toLocaleString("fr-FR")} GNF ajoutés.`);
    });
    requestsList.appendChild(div);
  });
}

toggleOnlineBtn.addEventListener("click", () => {
  isOnline = !isOnline;
  driverStatusText.textContent = isOnline ? "En ligne" : "Hors ligne";
  driverStatusText.className = isOnline ? "text-green" : "text-danger";
  toggleOnlineBtn.textContent = isOnline ? "Passer hors ligne" : "Passer en ligne";
  renderRequests();
});

simulateBonusBtn.addEventListener("click", () => {
  const newId = Date.now();
  pendingRequests.unshift({
    id: newId,
    route: "Centre de Santé → Quartier Périphérique",
    price: 12000,
    client: "Ousmane D.",
  });
  renderRequests();
  showToast("Nouvelle demande de course reçue !");
});

renderRequests();

// ===== SYSTÈME D'AVIS =====
const starPicker = document.querySelectorAll("#starPicker span");
let selectedRating = 5;

starPicker.forEach((star) => {
  star.addEventListener("click", () => {
    selectedRating = Number(star.dataset.value);
    starPicker.forEach((s) => {
      s.classList.toggle("selected", Number(s.dataset.value) <= selectedRating);
    });
  });
});

const reviewsList = document.getElementById("reviewsList");
const reviewForm = document.getElementById("reviewForm");

const reviews = [
  { name: "Fatoumata S.", rating: 5, comment: "Très rapide pour aller au marché le matin, tarif connu d'avance." },
  { name: "Thierno B.", rating: 4, comment: "Conducteur poli et casque fourni. Excellente initiative pour Timbi !" },
];

function renderReviews() {
  reviewsList.innerHTML = "";
  reviews.forEach((r) => {
    const div = document.createElement("div");
    div.className = "review-item";
    div.innerHTML = `
      <strong><span>${r.name}</span><span class="stars">${"★".repeat(r.rating)}</span></strong>
      <p>${r.comment}</p>
    `;
    reviewsList.appendChild(div);
  });
}

reviewForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("reviewerName").value.trim();
  const comment = document.getElementById("reviewComment").value.trim();
  if (!name || !comment) return;
  reviews.unshift({ name, rating: selectedRating, comment });
  renderReviews();
  reviewForm.reset();
  showToast("Merci pour votre avis !");
});

renderReviews();

// ===== MODALE CONNEXION =====
const authModal = document.getElementById("authModal");
document.getElementById("openAuthBtn").addEventListener("click", () => authModal.classList.remove("hidden"));
document.getElementById("closeAuthBtn").addEventListener("click", () => authModal.classList.add("hidden"));
document.getElementById("authForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const role = document.getElementById("authRole").value;
  document.getElementById("authFeedback").textContent =
    `Connexion simulée en tant que ${role} (prêt pour le backend PHP).`;
  showToast(`Bienvenue (${role}) !`);
});
