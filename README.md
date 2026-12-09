# OpenScore

OpenScore is a global scoreboard for open-source contributors. Sign in with GitHub, submit a merged pull request URL, and earn points from verified evidence. The repository contains a frontend preview and the [MVP specification](docs/mvp.md).

## Local setup

Use Node.js 22.13 or later in the 22.x series with npm. Then install dependencies from the lockfile and start the app.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The app uses the Next.js App Router in `src/app/`.

## Checks

```sh
npm run lint
npm test
npm exec -- next typegen
npm exec -- tsc --noEmit
npm run build
```

Geist fonts are bundled locally, and `gsap` (`@gsap/react`) powers scroll choreography and horizontal section scrolling with no extra environment variables.

## Try the frontend preview

Open the scoreboard to explore demo contributor profiles and score breakdowns. To try the end-to-end flow, open **Submit a PR**, continue as the demo contributor, then choose a sample URL and evaluate it. Try **Pending PR** followed by **Retry verification** to see the recovery flow. The workspace shows submission history and lets you edit your public profile.

The demo stores profile changes and submissions in the current browser. Fixture scores and contributor assignments are illustrative. GitHub sign-in, verification, scoring, and shared rankings will require the backend.

## Contributing

Read [AGENTS.md](AGENTS.md) for the branch and commit workflow. The [MVP specification](docs/mvp.md) records the product rules and the proposed scoring weights.
