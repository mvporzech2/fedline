# FedLine

Bio pages under one short link: `fedline.pl/yourname`.
Next.js 16, Postgres (Drizzle), Vercel Blob for uploads, Discord login. UI in Polish, English and Ukrainian.

## What's inside

| Route | What it does |
| --- | --- |
| `/` | Landing page: live demo cards, panel showcase, link claim with live availability check, FAQ |
| `/panel` | Discord login → "Create your BIO" → panel (Account / Customize / Links / Premium) |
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
   | `STRIPE_SECRET_KEY` | Stripe → Developers → API keys → Secret key (`sk_live_…` or `sk_test_…`) |
   | `STRIPE_WEBHOOK_SECRET` | from the webhook you create in the Premium section below (`whsec_…`) |

7. **Domain**: Vercel → Settings → Domains → add `fedline.pl` and set the DNS records it shows.
8. Redeploy. Done.

## Premium (19,99 zł, one-time) – Stripe setup

1. Create an account at https://dashboard.stripe.com and finish the business details (needed for live payments).
2. **Payment methods**: Settings → Payment methods → turn on **BLIK**, **Przelewy24** and **Cards**
   (Apple Pay / Google Pay come with cards). Checkout shows whatever you enable there.
3. **API key**: Developers → API keys → copy the *Secret key* into `STRIPE_SECRET_KEY` in Vercel.
4. **Webhook**: Developers → Webhooks → *Add endpoint*
   - URL: `https://www.fedline.pl/api/stripe/webhook`
   - Events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`
   - Copy the *Signing secret* into `STRIPE_WEBHOOK_SECRET`.
5. Redeploy.

Test first with **test mode** keys (`sk_test_…`) and card `4242 4242 4242 4242`, any future date, any CVC.
When it works, switch both variables to live keys and create the webhook again in live mode.

Premium is also confirmed when the buyer returns to `/panel` after paying, so it switches on instantly
even if the webhook is slow. To give Premium by hand:
```sql
update users set premium_since = now(), premium_payment_id = 'manual' where id = '<discord user id>';
```

**Updating an existing database** (if you created the tables before Premium existed): run
`migrations/002_premium.sql` once in the Neon SQL editor.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
```

Uploads need a real `BLOB_READ_WRITE_TOKEN` even locally (copy it from Vercel).

## Notes

- **Premium-only options** (avatar frames, cursor effects, entry animations + parallax, widgets) can be tried in the
  panel preview by everyone, but the public page only shows them for accounts with Premium.
- **Discord status** on bio pages uses the free Lanyard API. Each user must join `discord.gg/lanyard` once.
- **Badges**: `early` (first 100 pages), `og` (Discord account 5+ years), `rising` (100 views),
  `popular` (1000 views) and `premium` (bought Premium) are automatic. `verified` is granted by you:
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
