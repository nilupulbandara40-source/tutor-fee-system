FROM node:22-bookworm-slim AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY . .

# Used by Jenkins: docker build --target test ./backend
FROM base AS test
RUN node --test tests/*.test.js

FROM base AS runtime
ENV NODE_ENV=production
EXPOSE 5000
USER node
CMD ["node", "server.js"]
