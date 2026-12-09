# FedLine

Bio pages under one short link: `fedline.pl/yourname`.
Next.js 16, Postgres (Drizzle), Vercel Blob for uploads, Discord login. UI in Polish, English and Ukrainian.

## What's inside

| Route | What it does |
| --- | --- |
| `/` | Landing page: live demo cards, panel showcase, link claim with live availability check, FAQ |
| `/panel` | Discord login → "Create your BIO" → panel (Account / Customize / Links) |
| `/<slug>` | The public bio page (enter screen, music, background, effects, Discord status, view counter) |

## Deploy on Vercel (step by step)

1. **Push this folder to a GitHub repo** and import it in Vercel (Framework: Next.js, no extra settings).
2. **Database**: in the Vercel project → *Storage* → *Create* → **Neon (Postgres)** → connect it to the project.
   It adds `DATABASE_URL` automatically.
3. **File storage**: *Storage* → *Create* → **Blob** → connect it. It adds `BLOB_READ_WRITE_TOKEN`.
4. **Create the tables** – either:
   - open the Neon SQL editor and paste the contents of `schema.sql`, **or**
   - locally: put `DATABASE_URL` in `.env` and run `npm install && npx drizzle-kit push`.
5. **Discord app**: https://discord.com/developers/applications → *New Application* → *OAuth2*:
   - copy **Client ID** and **Client Secret**,
   - add a redirect: `https://fedline.pl/api/auth/callback`
     (also add `https://<your-project>.vercel.app/api/auth/callback` if you test on the Vercel URL,
     and `http://localhost:3000/api/auth/callback` for local dev).
6. **Environment variables** (Vercel → Settings → Environment Variables):

   | Name | Value |
   | --- | --- |
   | `DISCORD_CLIENT_ID` | from step 5 |
   | `DISCORD_CLIENT_SECRET` | from step 5 |
   | `AUTH_SECRET` | any long random string (`openssl rand -hex 32`) |
   | `APP_URL` | `https://fedline.pl` (must match the Discord redirect) |
   | `STAFF_IDS` | optional, your Discord user ID(s), comma-separated → Staff badge |

7. **Domain**: Vercel → Settings → Domains → add `fedline.pl` and set the DNS records it shows.
8. Redeploy. Done.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
```

Uploads need a real `BLOB_READ_WRITE_TOKEN` even locally (copy it from Vercel).

## Notes

- **Discord status** on bio pages uses the free Lanyard API. Each user must join `discord.gg/lanyard` once.
- **Badges**: `early` (first 100 pages), `og` (Discord account 5+ years), `customizer`, `dj`, `rising` (100 views),
  `popular` (1000 views) are automatic. `verified` and `premium` are granted by you:
  ```sql
  update profiles set granted_badges = array_append(granted_badges, 'verified') where slug = 'someone';
  ```
- **Views** are unique per visitor per day (hashed IP + user agent, nothing personal stored). Countries come from Vercel's geo header.
- **Reserved links** (`panel`, `api`, `admin`, …) are listed in `src/lib/slug.ts`.
- The **Links** tab is a placeholder, ready for the next step.

## Where things live

```
src/app/            routes, global CSS (base / landing / panel / bio)
src/app/api/        auth (Discord), profile, slug check, upload, view tracking
src/components/bio  the bio page (shared by public page, panel preview and landing demos)
src/components/panel  panel tabs and controls
src/components/landing  landing page sections
src/lib/i18n/       pl.ts, en.ts, uk.ts – all interface text
src/lib/settings.ts every customization option + validation
src/db/schema.ts    database tables
```
