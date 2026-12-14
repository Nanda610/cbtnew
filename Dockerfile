FROM node:22-bookworm-slim

WORKDIR /app

ENV NODE_ENV=production
ENV CBT_SELF_HOSTED=1
ENV CBT_STATE_FILE=/data/cbt_live_state.json
ENV PORT=3000

COPY package.json package-lock.json* ./
RUN npm install --legacy-peer-deps --ignore-scripts

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npx", "tsx", "server.ts", "--prod", "--self-hosted"]
