# MergeLeague

MergeLeague is a global scoreboard for open-source contributors. Sign in with GitHub, submit a merged pull request URL, and earn points from verified evidence. The repository currently contains the Next.js starter and the [MVP specification](docs/mvp.md).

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
npm exec -- next typegen
npm exec -- tsc --noEmit
npm run build
```

The starter downloads Geist fonts during the production build, so the build needs access to Google Fonts.

## Contributing

Read [AGENTS.md](AGENTS.md) for the branch and commit workflow. The [MVP specification](docs/mvp.md) records the product rules and the proposed scoring weights.
