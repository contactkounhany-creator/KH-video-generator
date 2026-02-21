# KH Video Generator (Next.js 14 + Prisma + NextAuth + Tailwind)

## Setup
1. `cp .env.example .env`
2. Configure Supabase Postgres or Vercel Postgres in `DATABASE_URL`.
3. `npm install`
4. `npx prisma generate`
5. `npx prisma migrate deploy` (or `npx prisma migrate dev` in local dev)
6. `npm run dev`

## Déploiement (Vercel)
- Import project in Vercel.
- Add environment variables from `.env.example`.
- Set build command: `npm run build`.
- Use managed Postgres (Supabase / Vercel Postgres).

## Fonctionnalités
- Auth email/password via NextAuth Credentials.
- Dashboard `Projets` avec bouton **Nouveau Projet**.
- Wizard 6 étapes (langue, idée+script, TTS, scènes éditables drag/drop, images, vidéos).
- Zustand for multi-step state.
- Sonner toasts for feedback and retry-ready UX.
- Routes/API sécurisées par session + ownership checks.
- Support RTL for Arabic (`dir=rtl`).

## Endpoints utilisés
- `QWEN_ENDPOINT` `/generate-script`
- `TTS_ENDPOINT` `/generate-audio`
- `SCENE_ENDPOINT` `/split-scenes`
- `IMAGE_ENDPOINT` `/generate-image`
- `VIDEO_ENDPOINT` `/image-to-video`

