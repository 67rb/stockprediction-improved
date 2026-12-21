# Ledger Market Dashboard

Track a watchlist, inspect price moves, and test how changing your assumptions affects a stock’s simulated returns. Ledger pairs a TypeScript dashboard with a Monte Carlo engine you can run offline.

[Try the offline example](#offline-example) · [Run the dashboard](#run-locally) · [Model assumptions](#monte-carlo-model-for-global-stocks) · [MIT license](LICENSE)

![Ledger dashboard showing a five-stock watchlist, an intraday Apple chart, and the largest moves in the list](examples/dashboard.png)

*Dashboard preview with simulated quotes. The running app requests market data from Yahoo Finance.*

## Reuse the simulation engine

Ledger includes a standalone JavaScript package for reproducible Monte Carlo simulations. It has no runtime dependencies, ships TypeScript declarations, and is designed to work in Node.js and modern browsers. The package is in [`packages/ledger-monte-carlo`](packages/ledger-monte-carlo/README.md). It is not published to npm yet.

You can import it directly from a checkout:

```js
import { runSimulation } from "./packages/ledger-monte-carlo/index.js";
```

The package example runs with Node.js 18 or newer:

```sh
node packages/ledger-monte-carlo/examples/basic.mjs
```

If you find a problem or want to extend the engine, the [contributor guide](CONTRIBUTING.md) and GitHub issue forms are ready for focused reports and pull requests.

## Offline example

**What happens if you give the bear case more weight?** From the repository root, run this with Node.js 22.13 or newer. It uses the bundled AAPL profile and works before installing dependencies.

```sh
node examples/forecast.mjs
```

The [example](examples/forecast.mjs) starts at a hypothetical $100 and simulates 5,000 paths over 252 trading days for each mix. Both runs use the same random seed. Moving 20 percentage points from the base case to the bear case raises the share of paths finishing below the starting price by 3.9 percentage points.

| Bear / base / bull | 5th percentile | Median | 95th percentile | Below $100 |
| --- | ---: | ---: | ---: | ---: |
| 25% / 50% / 25% | $71.67 | $105.56 | $151.44 | 40.7% |
| 45% / 30% / 25% | $68.17 | $103.45 | $150.82 | 44.6% |

These figures describe simulated outcomes under the chosen assumptions. The dashboard uses a market quote as its starting price, so its results will differ.

## Run locally

Use Node.js 22.13 or newer with npm and a POSIX shell (macOS, Linux, or WSL).

```sh
git clone https://github.com/67rb/stockprediction-improved.git
cd stockprediction-improved
npm ci
npm run db:setup
npm run dev
```

Open [localhost:3000](http://localhost:3000) or the address printed by the dev server. **My Watchlist** starts with AAPL, MSFT, NVDA, AMZN, and TSLA. Select a symbol to explore its chart. Live quotes and news require internet access.

If watchlists fail to load, run setup from the repository root, restart the server, and check [the watchlist endpoint](http://localhost:3000/api/watchlists) for a JSON response.

## Data and local configuration

The local app does not require an application `.env` file or provider API keys. Quote, chart, ticker-search, company-search, and news routes request data from Yahoo Finance. Gold spot quotes use Gold API. Live data requires internet access and may be delayed, incomplete, rate-limited, or unavailable.

Forecast calibration uses the checked-in historical pack for its mapped symbols. For other tickers, the history route requests five years of adjusted daily prices from Yahoo Finance; a forecast can be unavailable when the source returns too few observations. See [model limitations](docs/model-limitations.md) for more about the data and assumptions.

Watchlists are stored in a local Cloudflare D1 database under `.wrangler/state`. The `DB` binding is configured in `wrangler.jsonc`; `npm run db:setup` applies pending migrations to the local database only and preserves existing lists. This repository does not configure a remote D1 database.

## Try a forecast

Select AAPL in the Monte Carlo simulator and run the default model. Increase the bear-case probability, reduce the base-case probability by the same amount, and run it again. Compare the median and the lower edge of the forecast band to see how the change affects the range of outcomes.

## Monte Carlo model for global stocks

The ticker search accepts any listing available through the existing Yahoo search and history source. The default forecast is a forward-looking scenario mixture rather than an extrapolation of a stock's historical CAGR. Each selected stock loads its own daily history to calibrate realised volatility, volatility regimes, downside behaviour, and the optional historical comparison mode.

Apple retains the originally validated assumptions:

| Scenario | Probability | Annual price growth | Volatility | EPS growth ± σ | Five-year P/E |
| --- | ---: | ---: | ---: | ---: | ---: |
| Bear | 25% | 3% | 32% | 3% ± 6% | 22× |
| Base | 50% | 10% | 26% | 9% ± 5% | 28× |
| Bull | 25% | 17% | 29% | 14% ± 6% | 34× |

Every other stock receives an adaptive profile:

- Bear/base/bull forward price-growth assumptions of 1%/8%/15%.
- Volatility derived from a blend of that stock's long-run and recent realised volatility, with transparent guardrails.
- A fundamental EPS/P-E anchor only when the market source supplies a reliable positive P/E.
- No invented earnings multiple for companies with negative earnings or missing valuation data. Those stocks default to the stock-specific market-price process; a user may enter a manual P/E and explicitly enable the anchor.
- Editable scenario probabilities, returns, volatility, EPS growth and normalized multiples for company-specific research.

The price process uses volatility-adjusted GBM log drift, Student-t innovations with six degrees of freedom, persistent normal/high-volatility regimes, and asymmetric jump risk. After the short term, a smooth EPS-and-P/E fundamental anchor increasingly influences price. P/E mean reverts continuously rather than changing immediately. Annual EPS growth draws are limited to -20% through +30%; there is no stock-price cap.

The UI defaults to 20,000 deterministic paths and offers a 50,000-path high-accuracy mode. Its outer band uses the selected 80%, 90%, or 95% level, defaulting to the 5th–95th percentile range calculated from all paths. The CSV schema remains:

`trading_day,date,p25,median,p75,outer_low,outer_high`

The historical bootstrap remains available as `Historical extrapolation — may overstate long-term growth`.

## Development checks

```bash
npm test
npm run lint
npm run check --prefix packages/ledger-monte-carlo
npm run example --prefix packages/ledger-monte-carlo
```

`npm test` first builds the production app, then runs the Node.js tests. The test suite covers financial-math conversions, scenario allocation, adaptive stock defaults, P/E reversion, price-only behavior without a P/E, seeded reproducibility, percentiles, positive finite outputs, multi-stock runs, trading-day counts, CAGR, CSV compatibility, and broad AAPL statistical regression ranges. `npm run lint` runs ESLint. The package checks validate the standalone engine and run its example without installing the dashboard dependencies.

## Important limitation

This is a probabilistic model, not a price target or guarantee. Long-term outcomes are highly sensitive to earnings growth and valuation assumptions. The dashboard uses a market-supplied P/E when the existing quote source provides one; otherwise it displays and permits editing of a manual fallback. Read [the full model limitations](docs/model-limitations.md) before interpreting simulated probabilities or percentiles.
