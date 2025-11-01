# SaaS Révision Espacée – Backend (MVP)

Backend Node.js TypeScript (Fastify) pour un outil LTI 1.3 (Moodle) avec endpoints JWKS, login-init, launch. Infra locale via Docker Compose (Postgres, Redis, Adminer).

## Prérequis
- Node.js 18+
- Docker Desktop
- PowerShell (Windows) ou bash

## Installation

```bash
# Dans le dossier backend
npm install

# Copie de l'exemple d'env
cp .env.example .env.local  # ou dupliquez manuellement sous Windows
```

Variables importantes (extraits):
- LTI_TOOL_ISSUER: http://localhost:3000
- LTI_TOOL_CLIENT_ID: tool-client-dev
- LTI_PLATFORM_ISSUER: http://localhost:8080/moodle (pour tests; non requis pour E2E mock)
- LTI_PLATFORM_JWKS_URL: http://localhost:8080/mod/lti/certs.php
- LTI_LOGIN_INIT_URL: http://localhost:3000/lti/login-init
- LTI_REDIRECT_URI: http://localhost:3000/lti/launch

## Démarrage en local

Option A (Node local):
```bash
npm run dev
# API: http://localhost:3000
# JWKS: http://localhost:3000/.well-known/jwks.json
# Health: http://localhost:3000/healthz
```

Option B (Docker Compose – recommandé):
```bash
# À la racine du repo
docker compose -f infra/docker-compose.yml up --build
# API: http://localhost:3000
```

## E2E mock LTI launch
Ce script génère un id_token signé par une clé "plateforme" temporaire et le POST au endpoint /lti/launch.

```bash
# Depuis le dossier backend (ou racine)
npm run test:e2e -- --issuer=http://localhost:8080/moodle \
  --client-id=tool-client-dev \
  --user-id=technicien-1 \
  --course-id=course-123
```

Attendu: page HTML de succès avec claims minimaux.

Note: Ce mock ne vérifie pas la signature vis-à-vis de Moodle (il signe avec une clé ad hoc). Pour un test réel, configurez la plateforme Moodle et utilisez son JWKS.

## Intégration Moodle (local)

Dans Moodle (admin):
1. Plugins > External Tools > Manage tools > Configure un outil LTI 1.3
2. Paramètres:
   - Issuer: `http://localhost:3000`
   - Client ID: `tool-client-dev`
   - Key Set URL (JWKS): `http://localhost:3000/.well-known/jwks.json`
   - Initiate Login URL: `http://localhost:3000/lti/login-init`
   - Redirect URL: `http://localhost:3000/lti/launch`
   - Activer NRPS/AGS/Deep Linking (sera implémenté progressivement)
3. Ajouter une activité LTI dans un cours et lancer.

## Notes de conformité (MVP)
- Minimisation des données: `sub, email, name, roles, context`
- Aucune clé privée commitée: génération RSA au démarrage, exposée via JWKS en public.
- Journaux structurés (pino). Stockage local seulement en dev.

## Roadmap technique (MVP → Sprints)
- Sprint 1: JWKS, login-init, launch, schema DB, E2E mock
- Sprint 2: Moteur SM-2 + endpoints de session
- Sprint 3: NRPS/AGS/Deep Linking réels
- Sprint 4+: xAPI, dashboards, RGPD complet, multi-tenant

## TODO
- Persistance Redis pour `state`/`nonce` (actuellement mémoire)
- Upsert org/user/course en DB lors du launch
- NRPS/AGS clients
- Deep Linking UI
