FROM node:24-bookworm-slim
WORKDIR /srv
RUN npm install -g pnpm@11.25.0
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm install --frozen-lockfile && pnpm --filter web build
USER node
ENV HOST=0.0.0.0
CMD ["node","--import","tsx","apps/api/public.ts"]
