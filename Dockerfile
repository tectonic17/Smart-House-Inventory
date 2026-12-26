# The build and runtime use the same Node and Debian ABI for better-sqlite3.
FROM node:22-bookworm-slim AS builder
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm_config_nodedir=/usr/local npm ci
COPY . .
RUN npm run db:generate && npm run build

# Prisma is an optional peer of @prisma/client. Omitting optional packages as
# well as dev packages keeps the CLI and its transitive dependencies out.
FROM node:22-bookworm-slim AS production-dependencies
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm_config_nodedir=/usr/local npm ci --omit=dev --omit=optional

FROM node:22-bookworm-slim AS production
WORKDIR /app
ENV NODE_ENV=production PORT=3001 SHI_LAN=1 SHI_DB=/app/data/shi.db
COPY --from=production-dependencies --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder --chown=node:node /app/package.json ./package.json
COPY --from=builder --chown=node:node /app/backend/dist ./backend/dist
COPY --from=builder --chown=node:node /app/backend/start.cjs ./backend/start.cjs
COPY --from=builder --chown=node:node /app/backend/prisma/db-path.cjs /app/backend/prisma/migrate.cjs ./backend/prisma/
COPY --from=builder --chown=node:node /app/backend/prisma/migrations ./backend/prisma/migrations
COPY --from=builder --chown=node:node /app/dist ./dist
RUN mkdir -p /app/data && chown node:node /app/data
USER node
EXPOSE 3001
CMD ["node", "backend/start.cjs"]
