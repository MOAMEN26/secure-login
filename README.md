# Secure login (Next.js 15 + Auth.js + Prisma)

    npm install
    cp .env.example .env     # fill AUTH_SECRET and the Google keys
    npx prisma db push
    npm run dev              # http://localhost:3000

Reset links print in the server console until you plug in an email provider (see TODO in app/api/account/route.ts).
Before production: switch SQLite to Postgres, use Redis for lib/limit.ts, serve over HTTPS.
