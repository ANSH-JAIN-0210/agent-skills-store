FROM node:24-bookworm-slim
WORKDIR /srv
RUN npm install -g pnpm@11.25.0
COPY . .
RUN pnpm install --frozen-lockfile
USER node
ENV HOST=0.0.0.0
CMD ["pnpm","api"]
