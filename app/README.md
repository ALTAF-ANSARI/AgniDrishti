# AgniDrishti Next.js Application (`app/`)

This directory contains the Next.js 16 (App Router) + React 19 + Prisma 7 + PostgreSQL 18 application for **AgniDrishti (अग्निदृष्टि)**.

## Quick Start

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate deploy
npm run dev
```

## Available Scripts
- `npm run dev` — Start Next.js development server (`next dev --webpack`)
- `npm run build` — Build production bundle (`next build --webpack`)
- `npm run start` — Start production server (`next start`)
- `npm run lint` — Run ESLint across `src/`
- `npm run seed` — Seed 23 Punjab districts and benchmark demonstration records
