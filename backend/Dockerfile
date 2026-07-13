FROM node:20-alpine

WORKDIR /app

RUN mkdir -p /app/data

COPY package.json package-lock.json* ./

RUN npm ci --omit=dev

COPY . .

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=10s --retries=3 --start-period=15s \
  CMD node -e "fetch('http://localhost:3001/api/health').then(r => { if (!r.ok) process.exit(1) }).catch(() => process.exit(1))"

CMD ["sh", "-c", "node src/db/seed.js && node src/server.js"]