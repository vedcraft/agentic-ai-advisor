# Database migrations

PostgreSQL (Neon) schema changes, applied in order by `scripts/migrate.mjs`.

- Name each file `NNNN_description.sql`, with the next four-digit number.
- **Never edit a file that may already have been applied.** The runner records only the number and will not run it again. Add a new file.
- Each file runs in its own transaction.
- Run `yarn db:migrate` (needs `DATABASE_URL` in `.env`; `DATABASE_URL_UNPOOLED` is preferred when set).
- Production deploys on Vercel migrate automatically after a successful build.

See [Database schema](../docs/architecture.md#database-schema) for the tables and the rules for changing them.
