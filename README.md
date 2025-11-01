# SaaS Révision Espacée – MVP (LTI 1.3)

Ce dépôt contient un MVP d’un outil SaaS multi‑tenant compatible LTI 1.3 (Moodle), incluant:
- Backend Node.js (Fastify) avec endpoints: JWKS, /lti/login-init, /lti/launch, health
- Infra locale: Docker Compose (Postgres, Redis, Adminer)
- Schéma SQL conforme à la spécification (organizations, users, courses, modules, questions, user_question_state, answers, review_sessions, module_settings)
- Script E2E mock (génère un id_token et le POST sur /lti/launch)

## Démarrage rapide

1) Backend
```bash
cd backend
npm install
copy .env.example .env.local   # sous Windows: Copy-Item .env.example .env.local -Force
npm run dev
# API: http://localhost:3000
# JWKS: http://localhost:3000/.well-known/jwks.json
# Health: http://localhost:3000/healthz
```

2) Infra (optionnel tout‑en‑un)
```bash
docker compose -f infra/docker-compose.yml up --build
# Postgres: localhost:5432 (postgres/postgres)
# Adminer: http://localhost:8081 (host: db)
```

3) Test E2E (mock LTI launch)
```bash
cd backend
npm run test:e2e -- --issuer=http://localhost:8080/moodle \
  --client-id=tool-client-dev --user-id=technicien-1 --course-id=course-123
```
Attendu: une page HTML « LTI launch OK » avec les claims minimaux.

Note: le mock signe avec une clé temporaire « plateforme », utile pour tester le parsing. Pour un test réel, configurez Moodle et laissez la validation par JWKS.

## Intégration Moodle (local, LTI 1.3)

Dans Moodle (admin):
1. Plugins > External tools > Manage tools > Configure un outil LTI 1.3
2. Paramètres:
   - Issuer (Tool): `http://localhost:3000`
   - Client ID: `tool-client-dev`
   - Key Set URL (JWKS): `http://localhost:3000/.well-known/jwks.json`
   - Initiate Login URL: `http://localhost:3000/lti/login-init`
   - Redirect URL: `http://localhost:3000/lti/launch`
   - Activer NRPS/AGS/Deep Linking (implémentés progressivement)
3. Ajouter une activité LTI dans un cours et lancer.

## Conformité (MVP)
- Minimisation des données: sub, email, name, roles, context
- Pas de secrets en clair, clés générées au démarrage (JWKS)
- Logs locaux uniquement en dev (UE‑only à respecter en hébergement)

## Roadmap (selon spec)
- Sprint 1: LTI foundation, JWKS, launch, DB, E2E
- Sprint 2: SM-2 + UI révision (frontend minimal)
- Sprint 3: Intégrations NRPS/AGS/Deep Linking réelles
- Sprint 4+: xAPI + dashboards + RGPD avancé + multi‑tenant
