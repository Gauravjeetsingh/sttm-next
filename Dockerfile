#
# Build-time configuration. Every value below arrives as a `--build-arg` from
# the GitHub Actions workflows in .github/workflows (see `buildArguments:` on
# the azure/container-apps-deploy-action step):
#
#   NPM_TOKEN                 auth for the private @khalisfoundation packages
#   NODE_ENV                  development | production
#   KHALIS_USER_STORE_API     \
#   KHALIS_AI_API              | inlined into the bundle at build time by
#   KHALIS_AI_ORIGIN           | next.config.js `env` — see note on the runner
#   USE_LEGACY_CHATBOT        /  stage below
#   AUDIO_TRANSCRIPTION_URL   \  read at request time by app/api/transcribe —
#   AUDIO_TRANSCRIPTION_KEY   /  needed in the runner stage, not the build

# ---- deps: install this app's node_modules ----
FROM node:20-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
ARG NPM_TOKEN

RUN npm install --legacy-peer-deps

# ---- builder: compile the Next.js app ----
FROM node:20-bookworm-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NODE_ENV=production
ARG KHALIS_USER_STORE_API
ARG KHALIS_AI_API
ARG KHALIS_AI_ORIGIN
ARG USE_LEGACY_CHATBOT
ARG AUDIO_TRANSCRIPTION_URL
ARG AUDIO_TRANSCRIPTION_KEY
ENV NODE_ENV=$NODE_ENV \
    KHALIS_USER_STORE_API=$KHALIS_USER_STORE_API \
    KHALIS_AI_API=$KHALIS_AI_API \
    KHALIS_AI_ORIGIN=$KHALIS_AI_ORIGIN \
    USE_LEGACY_CHATBOT=$USE_LEGACY_CHATBOT \
    AUDIO_TRANSCRIPTION_URL=$AUDIO_TRANSCRIPTION_URL \
    AUDIO_TRANSCRIPTION_KEY=$AUDIO_TRANSCRIPTION_KEY

RUN npm run build

# ---- runner: slim production image ----
FROM node:20-bookworm-slim AS runner
WORKDIR /app

ARG NODE_ENV=production
ARG KHALIS_USER_STORE_API
ARG KHALIS_AI_API
ARG KHALIS_AI_ORIGIN
ARG USE_LEGACY_CHATBOT
ARG AUDIO_TRANSCRIPTION_URL
ARG AUDIO_TRANSCRIPTION_KEY
ENV NODE_ENV=$NODE_ENV \
    KHALIS_USER_STORE_API=$KHALIS_USER_STORE_API \
    KHALIS_AI_API=$KHALIS_AI_API \
    KHALIS_AI_ORIGIN=$KHALIS_AI_ORIGIN \
    USE_LEGACY_CHATBOT=$USE_LEGACY_CHATBOT \
    AUDIO_TRANSCRIPTION_URL=$AUDIO_TRANSCRIPTION_URL \
    AUDIO_TRANSCRIPTION_KEY=$AUDIO_TRANSCRIPTION_KEY
ENV PORT=8080

COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.js ./next.config.js

EXPOSE 8080

CMD ["npm", "start"]
