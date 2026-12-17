FROM node:24.24.0-alpine AS verified
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY fetch-policy.js ./
RUN node fetch-policy.js

FROM node:24.24.0-alpine
WORKDIR /app
COPY --from=verified /app/package.json /app/week-policy.md ./
COPY --from=verified /app/node_modules ./node_modules
COPY server.js ./
ENV HOST=0.0.0.0
EXPOSE 8787
USER node
HEALTHCHECK --interval=2s --timeout=2s --retries=8 CMD ["node", "-e", "fetch('http://127.0.0.1:8787/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"]
CMD ["node", "server.js"]
