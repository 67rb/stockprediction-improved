# Contributing to Ledger

Thanks for helping improve Ledger. Bug reports, focused fixes, clearer documentation, and carefully scoped features are welcome.

## Before you start

- Check open issues and existing pull requests for related work.
- For a large change or a change to the forecasting method, open an issue first so the intended behavior can be discussed.
- Keep pull requests focused. Explain the problem, your change, and how you checked it. Add screenshots for interface changes.
- Do not commit credentials, private account data, provider responses containing personal data, or local environment files.

## Local setup

Ledger requires Node.js 22.13 or newer and npm.

1. Fork `67rb/stockprediction-improved` on GitHub.
2. Clone your fork and add the original repository as `upstream`.
3. Update your local `main` from `upstream/main`, then create a branch for your change.
4. Install dependencies and start the dashboard.

```sh
git clone https://github.com/YOUR-USERNAME/stockprediction-improved.git
cd stockprediction-improved
git remote add upstream https://github.com/67rb/stockprediction-improved.git
git fetch upstream
git switch main
git merge --ff-only upstream/main
git switch -c descriptive-branch
npm ci
npm run db:setup
npm run dev
```

If you are working only on `packages/ledger-monte-carlo`, you can skip `npm run db:setup` and `npm run dev` and use the package checks below.

The dashboard opens at `http://localhost:3000`. The database setup command applies local migrations only. It does not initialize a remote database.

Commit the focused change on your branch with a clear message, then push the branch to your fork and open a pull request against `67rb/stockprediction-improved:main`.

```sh
git add path/to/changed-files
git commit -m "Describe the change"
git push -u origin descriptive-branch
```

To sync your branch with updates from the original repository, update local `main` and merge it into your branch:

```sh
git fetch upstream
git switch main
git merge --ff-only upstream/main
git switch descriptive-branch
git merge main
git push
```

## Checks

Run the root build and test suite with:

```sh
npm test
```

Run the root linter with:

```sh
npm run lint
```

Check the dependency-free Monte Carlo package and run its example from the repository root with:

```sh
npm run check --prefix packages/ledger-monte-carlo
npm run example --prefix packages/ledger-monte-carlo
```

The root engine tests cover annual-to-daily conversions, scenario selection, seeded repeatability, finite positive prices, percentiles, historical bootstrap behavior, adaptive defaults, and the CSV column contract. The package example also checks seeded repeatability while showing a simulation summary. Avoid checks that depend on live quote services.

## Good first contributions

- Improve keyboard focus, labels, or small-screen behavior on one dashboard control.
- Add root test coverage for edge cases in ticker input, scenario validation, or numeric formatting.
- Improve setup and error messages when a market data source is unavailable.
- Add a clear explanation of an existing output statistic without presenting it as a prediction.
- Extend the package example with a documented, reproducible parameter comparison.

For Monte Carlo changes, explain which assumptions or reported values change and why. Use a fixed seed in examples and regression checks when comparing outcomes.

## Monte Carlo package and API

The dependency-free package lives at `packages/ledger-monte-carlo`. Its `package.json` export map points to `index.js` and its TypeScript declarations in `index.d.ts`. The package also contains its own README and runnable example at `examples/basic.mjs`.

The package-facing API includes `runSimulation`, `CSV_COLUMNS`, and the declared utility functions and types. Keep runtime exports and TypeScript declarations in sync. Treat exported input and result shapes as an API contract. Preserve compatibility where practical, and document breaking changes clearly. The CSV column names and order are used by exported files, so preserve them unless a change includes a documented migration and an updated compatibility check.

`public/monte-carlo-engine.js` remains available as a static browser entry point. Keep it byte-for-byte in sync with `packages/ledger-monte-carlo/index.js` when changing the engine.

The package is at version 0.1.0, so contributors should expect the API to evolve. Do not add undocumented runtime exports or rely on private implementation details outside the package.
