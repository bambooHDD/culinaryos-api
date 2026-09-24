# CulinaryOS API

Eigenständiges NestJS-Backend für CulinaryOS. Eine REST-API (`/v1`), die sich die heutige Next.js-Web-App und eine künftige Mobile-App teilen — beide sprechen ausschließlich HTTP/JSON mit diesem Dienst, keiner greift direkt auf Postgres, MinIO oder den Auth-Provider zu.

## Stand

Früher Aufbau. Grundgerüst steht (Modulstruktur angelegt, App startet), fachliche Module sind noch leer. Siehe „Bauplan" unten für die geplante Reihenfolge.

## Architektur in Kürze

| Baustein | Wahl | Warum |
|---|---|---|
| Framework | NestJS | Klare Modul-/Decorator-Struktur für mehrere Domänen (Rezepte, Inventar, Planer, Einkauf) |
| Datenbank | PostgreSQL 16 + Drizzle ORM | Typsicher, SQL-nah, eigener Provider statt Community-Paket |
| Dateien | MinIO (S3-kompatibel) | Uploads über signierte URLs, direkt Client → MinIO, nicht über die API |
| Auth | Authentik (OIDC), JWT-Bearer | API prüft nur Token-Signatur/Ablauf gegen JWKS — kein Passwort, kein Session-Store hier |
| Mandanten-Scoping | `HouseholdGuard` (global) | Ein einziger DB-Eintrittspunkt (die API) statt Postgres-RLS |
| API-Vertrag | OpenAPI/Swagger, versioniert (`/v1`) | Ein Vertrag für Web- und Mobile-Client, generierte TypeScript-Typen statt Handschrift |

## Voraussetzungen

- Node 22 LTS
- npm
- Docker (für eine lokale Wegwerf-Postgres — **nicht** die Produktions-DB)

## Setup

```bash
npm install

# lokale Postgres für die Entwicklung
docker run --rm --name cos-test-deb -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=culinaryos -p 5432:5432 postgres:16

npm run start:dev
```

Läuft danach auf `http://localhost:3000`.

## Scripts

| Befehl | Zweck |
|---|---|
| `npm run start:dev` | Watch-Mode für die Entwicklung |
| `npm run start:debug` | Watch-Mode mit Node-Inspector |
| `npm run start:prod` | Kompilierten Build ausführen (`dist/main`) |
| `npm run build` | TypeScript-Build nach `dist/` |
| `npm run lint` | oxlint über `src/` und `test/` |
| `npm run format` | Prettier über `src/` und `test/` |
| `npm test` | Unit-Tests (Vitest) |
| `npm run test:watch` | Unit-Tests im Watch-Mode |
| `npm run test:cov` | Unit-Tests mit Coverage |
| `npm run test:e2e` | End-to-End-Tests |

## Projektstruktur

```
src/
├── main.ts             Bootstrap
├── app.module.ts        Root-Modul
├── auth/                JWT-Strategie gegen Authentik, Guards
├── households/          Haushalte, Mitglieder, Einladungscodes
├── recipes/              Rezepte, Import-from-URL/Video
├── inventory/            Inventar, Scan-Product/Receipt
├── planner/              Essensplaner
├── shopping/             Einkaufslisten
├── settings/             Kategorien, Lagerorte
├── storage/              MinIO/S3-Client, Upload-URLs
└── db/                   Drizzle-Provider, Schema
```

## Bauplan

Der Aufbau folgt einer festen Reihenfolge, dokumentiert im internen Planungsdokument „API-Bauplan" (Artifact, nicht Teil dieses Repos):

1. Projekt-Grundgerüst *(erledigt)*
2. Konfiguration & Health-Check
3. Datenbankanbindung (Drizzle)
4. Erstes Modul: Households
5. Auth gegen Authentik
6. Mandanten-Scoping global erzwingen
7. Restliche Domänen (Recipes → Inventory → Planner → Shopping → Settings)
8. Datei-Uploads über MinIO
9. API-Vertrag (Swagger, Versionierung, generierter Client)
10. Querschnittsthemen härten (CORS, Rate-Limiting, Logging)
11. Deployment (Coolify, eigenständige Application)
12. Next.js-Cutover, Domäne für Domäne

## Deployment

Läuft als eigenständige Coolify-Application auf demselben Server wie Postgres, MinIO und Authentik — internes Docker-Netz für API↔DB/Storage, öffentliche Domain (`api.…`) für Mobile-Clients und browserseitige Calls.

# Dev
## Docker-Image bauen und starten

```bash
docker build -t cos-api:latest .
```

```bash
docker run --rm -p 3000:3000 --env-file .env --name cos-api-test cos-api:latest
```

```bash
curl http://localhost:3000
```