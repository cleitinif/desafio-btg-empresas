FROM node:24-alpine AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN corepack enable pnpm && \ 
  pnpm install --frozen-lockfile

COPY . .
RUN pnpm run build && \
  pnpm prune --prod

FROM gcr.io/distroless/nodejs24-debian12 AS runner

COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/dist /app/dist

WORKDIR /app

CMD ["dist/main.js"]