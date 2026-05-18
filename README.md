# Internal Tools API

## Technologies
- Langage: Typescript
- Framework: Node/Fastify
- Base de données: MySQL
- Port API: 3000

## Quick Start

1. `docker-compose --profile mysql up -d`

2. Installation du projet: `npm install` (*`prisma generate` est automatique après l'installation*)
3. Lancer le projet: `npm run dev`
4. API disponible sur http://localhost:3000
5. Documentation: http://localhost:3000/swagger-ui

## Configuration
- Variables d'environnement: voir .env.example

## Tests  
`npm test` - Tests unitaires + intégration

## Architecture
## Choix Technologiques et Architecture

Ce projet utilise une stack moderne orientée **sécurité des types**, **performances** et **confort de développement (Developer Experience)**. Chaque brique a été choisie pour répondre à un besoin précis de l'architecture :

* **Fastify (au lieu d'Express) :** Choisi pour ses performances brutes nettement supérieures et son architecture native basée sur les plugins. Sa gestion intégrée des schémas de validation permet de sécuriser les endpoints tout en optimisant la sérialisation JSON (jusqu'à 2x plus rapide qu'Express).
* **TypeScript :** Indispensable pour garantir une code base robuste, évolutive et auto-documentée. Permet de détecter les erreurs dès la phase de compilation et offre une autocomplétion maximale à travers toutes les couches de l'application (du modèle de données jusqu'aux contrôleurs).
* **Prisma ORM :** Utilisé pour sa génération automatique d'un client TypeScript entièrement typé à partir du schéma de la base de données. Il élimine le désalignement classique entre les tables SQL et le code applicatif, sécurisant ainsi l'accès aux données sans sacrifier la lisibilité des requêtes.
* **Zod :** Validation de données de l'API. Il permet de centraliser la logique de validation et de s'assurer d'avoir une unique source de vérité: un seul schéma écrit génère à la fois la validation d'entrée Fastify, les types TS via l'inférence (`z.infer`), et la documentation OpenAPI.

---

## Structure du Projet

L'API est structurée selon une approche **modulaire par domaine** (screaming architecture), facilitant l'isolation du code et son extensibilité :

* `src/config/` : Configurations globales (initialisation de la base de données, gestionnaires d'erreurs globaux).
* `src/generated/` : Emplacement isolé pour le client Prisma généré localement.
* `src/modules/` : Regroupement par entité métier (ex: `tools`). Chaque module contient :
    * `*.schema.ts` : Contrats d'entrée/sortie de l'API (Zod).
    * `*.routes.ts` : Déclaration des endpoints et association des schémas.
    * `*.controller.ts` : Orchestration HTTP (extraction des données, appels de services, réponses).
    * `*.service.ts` : Logique métier pure et interactions avec Prisma.
