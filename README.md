# ENSA Stages — Prototype

Prototype interactif du module **Stages & Carrières** de la plateforme Mobile-First ENSA Agadir.

Réalisé dans le cadre du Mini-Projet de Synthèse "Transformation Digitale à l'ENSA" (2025–2026).

Cette démo couvre deux modules prioritaires (quick wins 90 jours) issus de l'analyse SWOT et de la fiche solution :

- **Module M3** — Dépôt de rapport de stage + planification de soutenance
- **Module M2 lite** — Convention électronique avec circuit de signature

Une vue **Administration** (M6) fournit un tableau de bord KPI tenant les cibles SMART du projet.

---

## Stack technique

| Couche | Choix |
|---|---|
| Framework | Next.js 15 (App Router, React 19) |
| Langage | TypeScript |
| ORM | Prisma 6 |
| Base de données | SQLite (fichier local — zéro configuration) |
| Style | Tailwind CSS 3 |
| Authentification | Cookie de session + mot de passe partagé (démo) |

---

## Prérequis

- **Node.js** 20 ou plus récent
- **npm** (livré avec Node.js)

Vérification :

```bash
node --version
npm --version
```

---

## Installation

```bash
# 1. Cloner le repo
git clone https://github.com/oubellaismail/ensa-stages-prototype.git
cd ensa-stages-prototype

# 2. Installer les dépendances
npm install

# 3. Initialiser la base SQLite + charger les données de démo
npm run setup

# 4. Lancer le serveur de dev
npm run dev
```

L'application est disponible sur **http://localhost:3000**.

> Le script `setup` exécute `prisma db push` (création des tables) puis `prisma/seed.ts` (peuplement avec 5 étudiants, 2 encadrants, 1 admin, 3 entreprises, 5 conventions et 3 rapports dans différents états).

---

## Connexion

Vous serez automatiquement redirigé vers `/login`.

**Mot de passe commun à tous les comptes de démo :** `ensa2026`

| Rôle | Email |
|---|---|
| Administration | `scolarite@ensa-agadir.ma` |
| Encadrant SITCN | `h.amrani@ensa-agadir.ma` |
| Encadrant SDBDIA | `f.zaidi@ensa-agadir.ma` |
| Étudiant SITCN | `k.benjelloun@etu.ensa-agadir.ma` |
| Étudiant SITCN | `s.elmansouri@etu.ensa-agadir.ma` |
| Étudiant SDBDIA | `y.bouhaddou@etu.ensa-agadir.ma` |
| Étudiant SDBDIA | `a.hamdaoui@etu.ensa-agadir.ma` |
| Étudiant SITCN (CI1) | `n.kabbaj@etu.ensa-agadir.ma` |

La liste complète est aussi affichée directement sur la page de connexion.

---

## Parcours de démonstration

### 1. Côté étudiant (M3 + M2)

Connectez-vous avec `k.benjelloun@etu.ensa-agadir.ma`.

- **Mon stage** — vue d'ensemble : convention en cours + rapport.
- **Rapport** — déposez un PDF, puis réservez un créneau de soutenance parmi les libres.
- **Convention** — suivez les 5 étapes du circuit de signature, signez électroniquement, puis simulez les signatures entreprise et administration pour faire avancer le pipeline.

### 2. Côté encadrant (M3)

Connectez-vous avec `h.amrani@ensa-agadir.ma`.

- **Mes étudiants** — KPI personnels (étudiants encadrés, rapports en attente, validés).
- **Examiner →** sur une ligne : consultez le PDF, attribuez une note /20 + commentaire, validez ou demandez des corrections.

### 3. Côté administration (M2 + M3 + M6)

Connectez-vous avec `scolarite@ensa-agadir.ma`.

- **Tableau de bord** — KPI temps réel : délai moyen de signature (cible SMART < 5 j), % étudiants accompagnés (≥ 60 %), conventions sous délai, rapports validés.
- **Conventions** — circuit de signature, action *Signer* sur les conventions en attente côté ENSA.
- **Rapports** — registre central des dépôts (remplace email/papier).
- **Soutenances** — planning par date avec créneaux libres et occupés.

---

## Scripts npm

| Commande | Effet |
|---|---|
| `npm run dev` | Démarre Next.js en mode dev (port 3000) |
| `npm run build` | Build production |
| `npm run start` | Lance le build production |
| `npm run db:push` | Synchronise le schéma Prisma avec la base SQLite |
| `npm run db:seed` | Recharge les données de démo |
| `npm run setup` | `db:push` + `db:seed` (idempotent — à relancer si besoin de repartir propre) |

---

## Structure

```
prototype/
├── prisma/
│   ├── schema.prisma        # Modèles : User, Convention, Rapport, SoutenanceSlot, Entreprise
│   └── seed.ts              # Jeu de données de démo
├── src/
│   ├── app/
│   │   ├── login/           # Écran de connexion
│   │   ├── etudiant/        # Espace étudiant (rapport + convention)
│   │   ├── encadrant/       # Espace encadrant (validation rapports)
│   │   ├── admin/           # Espace administration (KPI + listes)
│   │   └── layout.tsx
│   ├── components/Nav.tsx
│   ├── lib/
│   │   ├── db.ts            # Client Prisma (singleton)
│   │   ├── role.ts          # Auth + helpers session
│   │   └── format.ts        # Libellés statuts + formatage dates
│   └── middleware.ts        # Redirection vers /login si non authentifié
├── uploads/                 # PDF déposés (créé à la volée)
└── package.json
```

---

## Cibles SMART couvertes

Le tableau de bord administration suit en temps réel :

- **O5** — Délai moyen de signature convention **< 5 jours ouvrés** (vs problème #1 actuel à 35 %)
- **O1** — **≥ 60 %** des étudiants accompagnés via la plateforme
- **W4** — **0 perte** de rapport/soutenance (tout passe par la plateforme, fin du papier/email)

Ces objectifs proviennent de l'analyse SWOT du document `le_core.pdf` et sont implémentés dans `src/app/admin/page.tsx`.

---

## Notes

- L'authentification est volontairement simplifiée (mot de passe partagé en clair). La fiche solution prévoit LDAP/SSO ENSA en année 1 et fédération nationale en année 2 — non implémenté dans ce prototype.
- L'espace **Entreprise / maître de stage** n'est pas inclus côté connexion. Les signatures entreprise sont simulées par boutons côté étudiant pour les besoins de la démo.
- La base SQLite et les fichiers uploadés sont locaux (non commités). Lancez `npm run setup` pour recréer un état propre à tout moment.

---

## Licence

Prototype académique — Mini-Projet de Synthèse, ENSA Agadir 2025-2026.
