# Ledger Monte Carlo

A dependency-free JavaScript engine for reproducible, scenario-based price simulations. It runs synchronously in Node.js and modern browsers. It does not fetch quotes or historical data. Supply a starting price, assumptions, and historical log returns.

## Package status

The package is named `ledger-monte-carlo`, and its npm publication is pending. Do not install it from npm yet. The package manifest targets Node.js 18 or newer and exposes an ESM entry point with TypeScript declarations at the package root.

To try it from a local Ledger checkout, clone the repository and run the packaged example from the repository root:

```sh
git clone https://github.com/67rb/stockprediction-improved.git
cd stockprediction-improved
node packages/ledger-monte-carlo/examples/basic.mjs
```

The example imports the local package by its package name through Node's package self-reference. From another local project, you can install the checkout directory with `npm install /path/to/stockprediction-improved/packages/ledger-monte-carlo` before importing `ledger-monte-carlo`.

## JavaScript usage

Inputs use decimal fractions for returns, volatility, and probabilities. For example, 10% is `0.10`.

```js
import { runSimulation } from "ledger-monte-carlo";

const scenarios = [
  { id: "bear", probability: 0.25, expectedReturn: 0.03, volatility: 0.32, epsGrowth: 0.03, epsVolatility: 0.06, targetPE: 22 },
  { id: "base", probability: 0.50, expectedReturn: 0.10, volatility: 0.26, epsGrowth: 0.09, epsVolatility: 0.05, targetPE: 28 },
  { id: "bull", probability: 0.25, expectedReturn: 0.17, volatility: 0.29, epsGrowth: 0.14, epsVolatility: 0.06, targetPE: 34 },
];

const result = runSimulation({
  requestId: "aapl-1y-example",
  startingPrice: 100,
  targetPrice: 120,
  horizon: 252,
  simulations: 5_000,
  periodsPerYear: 252,
  confidenceLevel: 90,
  seed: 42,
  modelMode: "realistic",
  scenarios,
  historicalReturns: [-0.01, 0.004, 0.008, -0.002, 0.006],
  returnRegimes: [0, 0, 1, 0, 0],
  currentVolatilityRegime: 0,
  currentPE: 28,
  meanReversionSpeed: 0.55,
  fatTails: true,
  degreesOfFreedom: 6,
  jumpRisk: true,
  annualJumpProbability: 0.25,
  fundamentalAnchor: true,
  regime: "balanced",
});

console.log(result.medianTerminal);
console.log(result.outerLow.at(-1), result.outerHigh.at(-1));
```

For useful calibration, pass a sufficiently long and representative history of daily log returns. A return is the natural logarithm of a close-to-close price ratio, such as `Math.log(closeToday / closeYesterday)`. The short history above keeps the example compact.

## TypeScript

The package's `index.d.ts` exports these input types:

```ts
import {
  runSimulation,
  type MonteCarloInput,
  type MonteCarloScenario,
} from "ledger-monte-carlo";

const scenarios: MonteCarloScenario[] = [
  { id: "bear", probability: 0.25, expectedReturn: 0.03, volatility: 0.32, epsGrowth: 0.03, epsVolatility: 0.06, targetPE: 22 },
  { id: "base", probability: 0.50, expectedReturn: 0.10, volatility: 0.26, epsGrowth: 0.09, epsVolatility: 0.05, targetPE: 28 },
  { id: "bull", probability: 0.25, expectedReturn: 0.17, volatility: 0.29, epsGrowth: 0.14, epsVolatility: 0.06, targetPE: 34 },
];

const input: MonteCarloInput = {
  requestId: "aapl-1y-example",
  startingPrice: 100,
  targetPrice: 120,
  horizon: 252,
  simulations: 5_000,
  modelMode: "realistic",
  confidenceLevel: 90,
  scenarios,
  historicalReturns: [-0.01, 0.004, 0.008, -0.002, 0.006],
  periodsPerYear: 252,
  seed: 42,
};

const result = runSimulation(input, (progress) => {
  console.log(`Simulation progress: ${Math.round(progress * 100)}%`);
});
```

`MonteCarloInput` is a discriminated union. Forward modes require scenarios. Historical mode accepts scenarios as optional because it does not use them.

## Input contract

| Field | Required | Meaning and accepted values |
| --- | --- | --- |
| `requestId` | Yes | Non-empty identifier. The current engine validates it but does not return it. |
| `startingPrice` | Yes | Positive starting price. |
| `targetPrice` | Yes | Positive target used for `probabilityAboveTarget`. |
| `horizon` | Yes | Number of periods, rounded and clamped to 5–1,260. |
| `simulations` | Yes | Number of paths, rounded and clamped to 1,000–50,000. |
| `modelMode` | Yes | `"realistic"` or `"custom"` for forward scenarios, or `"historical"` for historical resampling. |
| `confidenceLevel` | No | Symmetric outer band level: 80, 90, or 95. Defaults to 90. |
| `scenarios` | Forward modes | Each scenario has a non-empty `id`, non-negative decimal probability, annual expected return greater than -1, positive annual volatility, EPS growth greater than -1, non-negative EPS volatility, and positive `targetPE`. Probabilities must total 1 within 0.0001. |
| `historicalReturns` | Yes | At least five finite daily log returns. Resampled in historical mode. In forward modes, the engine uses scenario assumptions and the current volatility-regime label. Non-finite values are rejected. |
| `periodsPerYear` | Yes | 200–366. Use 252 for trading days or 365 for calendar days. |
| `seed` | No | Seed for deterministic random numbers. Set it explicitly to reproduce a run. |
| `returnRegimes` | No | If supplied, must contain one finite numeric label per historical return. Mismatched lengths or non-finite labels are rejected. |
| `currentVolatilityRegime` | No | Optional finite numeric label used for balanced history sampling and the initial volatility state. Non-finite values are rejected. |
| `regime` | No | `"full"`, `"balanced"`, or `"recent"` historical sampling mode. |
| `fundamentalAnchor` | No | Enables the gradual EPS and P/E price anchor. Defaults to true. |
| `currentPE` | No | Current positive P/E multiple. Defaults to 28 when missing or zero. |
| `meanReversionSpeed` | No | Controls how quickly the P/E approaches its scenario target. Defaults to 0.55. |
| `historicalAnnualReturn` | No | Accepted for caller compatibility. The current engine does not read it. |
| `fatTails` | No | Uses Student-t innovations when true and normal innovations when false. |
| `degreesOfFreedom` | No | Student-t degrees of freedom, rounded and clamped to 5–30. |
| `jumpRisk` | No | Enables the engine's asymmetric jump process. |
| `annualJumpProbability` | No | Annual jump probability as a decimal fraction. Supply it when jump risk is enabled. |

Invalid core inputs and invalid scenario assumptions throw an `Error`.

## Results

`runSimulation(input, onProgress?)` returns a `MonteCarloResult` synchronously. The optional progress callback receives numeric updates while paths are simulated and summarized. The current implementation reports up to 0.88 before returning.

- `p25`, `median`, and `p75` are daily price percentile series from day zero through the horizon.
- `outerLow` and `outerHigh` form a symmetric band selected by `confidenceLevel`. Level 80 uses the 10th and 90th percentiles, level 90 uses the 5th and 95th percentiles, and level 95 uses the 2.5th and 97.5th percentiles. The default is 90.
- `p25`, `median`, and `p75` stay at the 25th, 50th, and 75th percentiles for every confidence level. `confidenceLevel` reports the selected outer-band level, and `percentileDefinitions` identifies the five series.
- `medianTerminal` is the median ending price. `lowTerminal` and `highTerminal` are the selected outer percentiles. `p25Terminal` and `p75Terminal` remain the 25th and 75th percentile endings.
- `probabilityAboveTarget` is the share of paths ending at or above `targetPrice`. `probabilityMargin` is a normal-approximation sampling margin at the selected confidence level.
- `probabilityBelowStart`, `probabilityOfGain`, `probabilityGainOverTwenty`, `probabilityLossOverTwenty`, `probabilityOfTenPercentLoss`, and `probabilityOfHalfLoss` describe ending-return thresholds.
- `medianGain` and `medianCagr` report the median terminal return and its annualized equivalent.
- `medianMaxDrawdown` and `medianTimeUnderwater` summarize drawdown paths.
- `expectedShortfallReturn` is the mean ending return among the lowest 5% of paths.
- `scenarioShares` reports the observed share of paths assigned to each scenario ID.
- `terminalPEMedian` is the median terminal P/E when the fundamental anchor is used.
- `terminalBins` contains a 24-bin terminal-price distribution bounded by the selected outer percentiles.
- `samplePaths` contains complete paths for the first 40 simulated paths.
- `simulations`, `tradingDays`, `method`, `expectedBlockLength`, `confidenceLevel`, `percentileDefinitions`, and `observationsUsed` describe the run.
- `probabilityAboveOneThousand` is the share of paths with a terminal price above 1,000 in the same units as `startingPrice`.

## Reproducibility and limits

The seeded pseudorandom generator produces the same output with the same engine version, seed, and full input. Record the seed and assumptions with saved results. A seed does not make the model more accurate, and outputs can change between engine versions.

Forward modes select a scenario per path using the supplied probabilities. They combine scenario return and volatility assumptions with optional Student-t shocks, volatility regimes, jumps, and an EPS/P/E anchor. Historical mode resamples the supplied return series in blocks. Its balanced and recent modes can favor recent observations or matching volatility regimes.

Scenario probabilities are caller assumptions, not calibrated probabilities of future events. Simulated results cannot predict market prices, represent every risk, or guarantee an outcome. Historical data can be a poor guide to future markets.

The function runs synchronously and stores daily prices for all simulated paths while computing percentiles. Large runs can use substantial memory, so use a Web Worker or Node.js worker thread to keep an interface responsive. Callers are responsible for sourcing and preparing market data lawfully.

## Public API

The root export described by `index.d.ts` includes `runSimulation`, `CSV_COLUMNS`, and these helpers:

- `clamp`
- `annualToDailyLogDrift`
- `annualToDailyVolatility`
- `percentileSorted`
- `meanRevertingPE`
- `fundamentalWeight`
- `medianCagr`
- `createSeededRandom`
- `selectScenarioIndex`

The type exports are `ModelMode`, `HistoricalSamplingRegime`, `ConfidenceLevel`, `MonteCarloScenario`, `MonteCarloInput`, `ScenarioMonteCarloInput`, `HistoricalMonteCarloInput`, `MonteCarloResult`, `TerminalPriceBin`, `ProgressCallback`, and `RandomSource`.
