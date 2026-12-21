import pack from "../data/monte-carlo-historical-pack.json" with { type: "json" };
import { buildStockScenarioDefaults } from "../lib/monte-defaults.js";
import { runSimulation } from "../packages/ledger-monte-carlo/index.js";

const apple = pack.profiles.APPLE;
const defaults = buildStockScenarioDefaults({ symbol: "AAPL" });

// Keep the seed and starting price fixed to isolate the effect of scenario weights.
function forecast(weights) {
  const scenarios = defaults.scenarios.map((scenario) => ({
    id: scenario.id,
    probability: weights[scenario.id],
    expectedReturn: scenario.expectedReturn / 100,
    volatility: scenario.volatility / 100,
    epsGrowth: scenario.epsGrowth / 100,
    epsVolatility: scenario.epsVolatility / 100,
    targetPE: scenario.targetPE,
  }));

  const result = runSimulation({
    requestId: "offline-example",
    startingPrice: 100,
    targetPrice: 120,
    horizon: 252,
    periodsPerYear: 252,
    simulations: 5000,
    seed: 42,
    modelMode: "custom",
    scenarios,
    currentPE: defaults.currentPE,
    meanReversionSpeed: 0.55,
    historicalReturns: apple.logReturns,
    returnRegimes: apple.volatilityRegimes,
    currentVolatilityRegime: apple.currentVolatilityRegime,
    regime: "balanced",
    fatTails: true,
    degreesOfFreedom: 6,
    jumpRisk: true,
    annualJumpProbability: 0.25,
  });

  return {
    "5th percentile": result.outerLow.at(-1).toFixed(2),
    median: result.medianTerminal.toFixed(2),
    "95th percentile": result.outerHigh.at(-1).toFixed(2),
    "below $100": (100 * result.probabilityBelowStart).toFixed(1) + "%",
  };
}

console.log("AAPL assumptions · hypothetical $100 start · 252 trading days · 5,000 paths per run");
console.table({
  "Default": forecast({ bear: 0.25, base: 0.50, bull: 0.25 }),
  "Higher bear weight": forecast({ bear: 0.45, base: 0.30, bull: 0.25 }),
});
