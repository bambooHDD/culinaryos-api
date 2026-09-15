# ========== Stage 1: Base ==========
FROM node:22-alpine AS base
WORKDIR /app

# ========== Stage 2: Dependencies ==========
FROM base AS deps
# npm@11 installieren, da node:22-alpine noch npm@10 hat und npm ci ein Problem mit package-lock.json v3 hat
RUN npm install -g npm@11
COPY package*.json ./
# Alle Dependencies (inkl. dev) für den Build
RUN npm ci

# ========== Stage 3: Build ==========
FROM deps AS builder
COPY . .
# TypeScript zu JavaScript kompilieren
RUN npm run build
RUN npm prune --omit=dev

# ========== Stage 4: Production Runtime ==========
FROM base AS runner
# Security: nicht als root laufen
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nestjs

USER nestjs

# Nur production dependencies
COPY --from=builder /app/node_modules ./node_modules
# Build‑Artefakte
COPY --from=builder /app/dist ./dist
# package.json für evtl. runtime scripts / metadata
COPY --from=builder /app/package*.json ./

# Port dokumentieren (anpassen, falls anders)
EXPOSE 3000

# Startcommand (passe ggf. an, z. B. dist/main.js)
CMD ["node", "dist/main"]