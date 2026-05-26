FROM oven/bun:1.2-alpine AS base

WORKDIR /app

COPY package.json bun.lockb* ./
COPY apps/api/package.json ./apps/api/
COPY packages/shared/package.json ./packages/shared/

RUN bun install --frozen-lockfile

COPY apps/api ./apps/api
COPY packages/shared ./packages/shared

WORKDIR /app/apps/api

RUN bunx prisma generate

RUN mkdir -p /app/uploads

EXPOSE 3001

CMD ["bun", "run", "src/index.ts"]
