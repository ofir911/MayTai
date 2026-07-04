# Migrations directory

Run `npx prisma migrate dev --name init` once you have a real DATABASE_URL
(e.g. from Neon) pointing at Postgres. This generates the initial migration
here; commit it so `prisma migrate deploy` can apply it on every deploy.
