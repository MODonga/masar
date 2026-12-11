FROM node:22-bookworm-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY . .
# The image builds against a throwaway database so that build-time pages have data to read.
# At run time DATABASE_URL points at the volume instead (see CMD); nothing from this file is
# ever copied over the volume.
ENV DATABASE_URL=file:./prisma/dev.db
RUN npm ci --no-audit --no-fund && npx prisma generate && npx prisma db push --skip-generate \
 && npx tsx scripts/seed.ts && npm run build \
 && sha256sum content/*.json | sha256sum | cut -d' ' -f1 > /app/.content-hash
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
# Start-up order:
#   1. point DATABASE_URL at the volume, never at a file inside the image;
#   2. create or migrate the schema in place (a no-op when it already matches);
#   3. run the content seed, which only upserts content and never writes to User, Session,
#      Enrollment, PhaseProgress, TopicTick or QuizAttempt. It runs when the content hash
#      changed, so a code-only deploy skips it and a content deploy refreshes lessons in place.
# This replaces the older "copy the freshly seeded dev.db over the volume" step, which reset
# every account and every quiz attempt on each content update.
CMD ["sh","-c","mkdir -p /data; export DATABASE_URL=file:/data/masar.db; npx prisma db push --skip-generate; H=$(cat /app/.content-hash 2>/dev/null || echo none); if [ \"$(cat /data/.content-hash 2>/dev/null)\" != \"$H\" ]; then npx tsx scripts/seed.ts && echo \"$H\" > /data/.content-hash; fi; exec npm start"]
