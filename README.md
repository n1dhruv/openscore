# OpenScore

OpenScore is a global scoreboard for open-source contributors. The app supports GitHub sign-in, a personal profile and contribution calendar, PR scoring, and an all-time league. The [MVP specification](docs/mvp.md) describes eligibility and scoring.

In [the workspace](/app), submit a public GitHub PR URL. The thread shows the score breakdown and league credit status. To earn points, sign in with the GitHub account that opened the PR. Select **Refresh from GitHub** on an existing thread to verify it for credit. [League](/league) displays standings and, when signed in, your rank, total points, and PR submissions.

## Local setup

Use Node.js 22.13 or later in the 22.x series with npm.

```sh
npm ci
cp .env.example .env.local
node -p 'require("node:crypto").randomBytes(32).toString("base64url")'
```

1. Create a [GitHub OAuth app](https://github.com/settings/applications/new). Set its homepage to `http://localhost:3000` and its authorization callback URL to `http://localhost:3000/api/auth/github/callback`. Put the Client ID and generated client secret in `.env.local` as `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`.
2. Create a project in the [Neon Console](https://console.neon.tech/). In the SQL Editor, select the intended branch and database and run [db/001_github_auth.sql](db/001_github_auth.sql) and [db/002_league.sql](db/002_league.sql) in order. For an existing auth database, apply `002_league.sql` only. From **Connect**, enable connection pooling and copy the runtime role's connection string into `.env.local` as `DATABASE_URL`.
3. Set `AUTH_ENCRYPTION_KEY` to the generated value above and keep `APP_ORIGIN=http://localhost:3000`. Run `npm run dev` and open [localhost:3000](http://localhost:3000). Use the exact hostname and port in `APP_ORIGIN` when opening the app.

For deployment, use an HTTPS `APP_ORIGIN`, register its exact callback URL, and set the five variables in your host’s server-side environment. Use separate GitHub OAuth registrations, Neon databases or branches, and encryption keys for local and production. Apply the migration with an administrative role and give the runtime role only the table permissions it uses. Keep the database connection string, client secret, and encryption key in your host’s secret store.

```sql
-- Run after creating a login role named openscore_app.
grant usage on schema public to openscore_app;
grant select, insert, update on openscore_users to openscore_app;
grant select, insert, delete on openscore_sessions to openscore_app;
grant select, insert, update on openscore_pr_submissions to openscore_app;
```

Expired sessions are rejected immediately. A returning sign-in removes that user’s expired rows. Schedule `delete from openscore_sessions where expires_at <= now();` as database maintenance to remove expired rows for users who don’t return. Replacing the encryption key requires users with existing sessions to sign in again.

## Checks

```sh
npm run lint
npm test
npm exec -- next typegen
npm exec -- tsc --noEmit
npm run build
```

Geist fonts are bundled locally, and `gsap` (`@gsap/react`) powers scroll choreography and horizontal section scrolling with no extra environment variables.

## Authentication

| Entry point | Purpose |
| --- | --- |
| `POST /api/auth/github` | Checks the request origin, sets a short-lived OAuth transaction cookie, and redirects to GitHub. |
| `GET /api/auth/github/callback` | Checks OAuth state, exchanges the authorization code using PKCE, verifies the bearer token against GitHub’s authenticated user endpoint, and creates an OpenScore session. |
| `POST /api/auth/logout` | Checks the request origin, deletes the current session from Neon, and clears the browser cookies. |
| `/onboarding` | A protected page whose Server Action validates and saves a new contributor’s answers once. |
| `/profile` | A protected page that reads the signed-in account’s GitHub profile and contribution calendar on the server. |
| `/league` | All-time standings and the signed-in contributor’s private submission history. |

GitHub handles account authentication. OpenScore requests public access and uses GitHub’s numeric user ID as its database key. The browser receives a random session key in an HTTP-only, SameSite cookie. Neon stores the key’s SHA-256 hash and the GitHub access token encrypted with AES-256-GCM. The session expires after eight hours or at GitHub’s token expiry, whichever comes first. OpenScore discards refresh tokens. Signing out ends the current OpenScore session. The GitHub authorization can be revoked separately in [GitHub’s authorized OAuth apps](https://github.com/settings/applications).

Onboarding answers stay in Neon. The profile page reads GitHub data using the token from the current session, with no public lookup by username or account ID. GitHub determines what appears in its past-year contribution calendar.

## Contributing

Read [AGENTS.md](AGENTS.md) for the branch and commit workflow. The [MVP specification](docs/mvp.md) records the product rules, and the [scoring specification](docs/scoring.md) defines version 1's thresholds and evidence contract.
