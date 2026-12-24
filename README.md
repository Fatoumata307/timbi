# 🏍️ Timbi Moto

**Timbi Moto** est une plateforme web moderne, responsive et 100 % dynamique dédiée au transport par taxi-moto dans la sous-préfecture de **Timbi Madina** (Guinée).  
Elle relie les passagers (habitants, commerçants, élèves) aux conducteurs identifiés avec des tarifs transparents en francs guinéens (**GNF**), un suivi de course en direct et un tableau de bord dédié aux motards.

Conçu pour être **léger, autonome et hébergé directement sur Vercel**, le site ne nécessite aucune base de données externe ni étape de build complexe.

---

## ✨ Fonctionnalités principales

### 1. Accueil & Radar en direct
- **Radar interactif de Timbi Madina** : affichage en temps réel des taxis-motards disponibles autour de votre position. Cliquer sur une moto révèle le nom du conducteur, sa note, sa plaque et son temps d'arrivée estimé, avec sélection rapide pour commander.
- **Fil d'activité en direct** : bandeaux dynamiques des dernières courses et compteurs animés.
- **Mode Sombre & Mode Clair** : bouton dans la barre de navigation pour basculer instantanément entre le thème nuit et le thème jour (mémorisé automatiquement).

### 2. 👤 Espace Passager (Commande & Suivi)
- **Calcul instantané du trajet** : sélection du point de départ et de la destination parmi 7 zones clés de Timbi Madina (*Centre-ville, Marché Central, Gare Routière, Sous-préfecture, Hôpital / Centre de Santé, Lycée / Collège, Quartier Périphérique*), avec bouton d'inversion rapide (`⇅`) et trajets populaires en 1 clic.
- **3 formules de service** : *Standard*, *Express (prioritaire)* et *Colis (livraison rapide)*.
- **Paiement flexible** : *Espèces*, *Orange Money* ou *MTN MoMo*, avec champ optionnel pour un point de repère.
- **Suivi de course étape par étape** : barre de progression animée (*Demandée → Assignée → En trajet → Arrivé*), fiche du motard attribué, lien direct **WhatsApp**, code reçu unique (`#TM-...`) et bouton **Partager le reçu**.

### 3. 🏍️ Espace Conducteur (Tableau de bord Motard)
- **Statut En ligne / Hors ligne** : contrôle immédiat de la disponibilité pour recevoir les demandes.
- **Gestion des courses en direct** : réception des commandes créées côté Passager (ou via le bouton *+ Nouvelle demande*), acceptation et clôture en un clic avec mise à jour automatique des gains nets (90 % conducteur, 10 % commission plateforme).
- **Graphique hebdomadaire des revenus** : visualisation dynamique des gains nets sur 7 jours.
- **Simulateur de revenus interactif** : curseurs pour estimer ses gains nets par jour, par semaine et par mois.

### 4. 📋 Activité & Historique en direct
- Journal complet des courses récentes avec **barre de recherche**, **filtres par statut** (*Toutes, En attente, Acceptées, Terminées*), volume total en GNF et bouton pour recommander un trajet en 1 clic.
- **Synchronisation multi-onglets** : les données persistent dans le navigateur (`localStorage`) et se synchronisent instantanément entre plusieurs onglets ouverts (`BroadcastChannel`).

### 5. 🗺️ Carte interactive & Tarifs
- Carte vectorielle SVG interactive de Timbi Madina : cliquez sur deux quartiers pour afficher le tracé animé, la distance, la durée estimée et le tarif exact en GNF, puis appliquez le trajet au formulaire en 1 clic.

### 6. Authentification, Avis & FAQ
- **Espace membre** : inscription et connexion (Passager ou Conducteur avec numéro de plaque) + boutons **Démo Passager** et **Démo Conducteur** en un clic pour tester immédiatement toutes les interfaces.
- **Avis & répartition des notes** : publication d'avis avec sélection de 1 à 5 étoiles, moyenne dynamique et barres de répartition.
- **Feuille de route Phase Pilote (12 mois)** et **FAQ accordéon interactive**.
- **100 % Responsive** : adapté aux ordinateurs, tablettes et smartphones avec menu mobile et barre d'accès rapide fixe en bas d'écran sur téléphone.

---

## 📁 Structure du projet

```text
timbi/
├── index.html      # Structure complète de l'application et des sections
├── css/
│   └── style.css   # Design system (thèmes sombre/clair, animations, responsive)
├── js/
│   └── script.js   # Logique interactive (radar, tarifs, suivi, motard, carte, avis)
├── vercel.json     # Configuration d'hébergement et en-têtes HTTP pour Vercel
├── .gitignore      # Fichiers ignorés par Git
└── README.md       # Documentation du projet
```

---

## 🚀 Déploiement sur Vercel

Ce dépôt est configuré pour un déploiement automatique sur **Vercel** sans configuration supplémentaire :

1. Importer le dépôt GitHub `Fatoumata307/timbi` sur [Vercel](https://vercel.com/new).
2. Laisser **Framework Preset** sur `Other` et **Root Directory** à la racine du dépôt.
3. Cliquer sur **Deploy** : chaque nouveau `git push` sur la branche `main` met automatiquement le site en ligne à jour.

---

## 🛠️ Personnalisation rapide

- **Numéro WhatsApp** : remplacer `224620000000` dans `index.html` et les numéros dans `DRIVERS_POOL` (`js/script.js`).
- **Quartiers & tarifs** : ajuster les objets `ZONES` et `ROUTE_TABLE` dans `js/script.js`.
- **Couleurs & thème** : modifier les variables CSS (`--primary`, `--bg`, etc.) en haut de `css/style.css`.

---

© 2026 **Timbi Moto** — Projet Pilote Timbi Madina • Hébergé sur Vercel.
