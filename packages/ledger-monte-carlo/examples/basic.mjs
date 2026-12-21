import assert from "node:assert/strict";
import { runSimulation } from "ledger-monte-carlo";

// The engine accepts historical log returns as part of its input contract.
// Custom scenario paths use the assumptions below and do not replay this sample.
const illustrativeReturns = [
  0.008, -0.012, 0.004, 0.015, -0.006, 0.002, -0.019, 0.011,
  0.006, -0.003, 0.014, -0.009, 0.005, 0.003, -0.016, 0.010,
  -0.004, 0.013, -0.007, 0.009, -0.011, 0.002, 0.017, -0.005,
  0.006, -0.014, 0.012, 0.004, -0.008, 0.009, -0.002, 0.011,
];

// Scenario returns and volatilities are annual decimals, so 0.10 means 10%.
const scenarios = [
  {
    id: "bear",
    probability: 0.25,
    expectedReturn: 0.03,
    volatility: 0.32,
    epsGrowth: 0.03,
    epsVolatility: 0.06,
    targetPE: 22,
  },
  {
    id: "base",
    probability: 0.5,
    expectedReturn: 0.1,
    volatility: 0.26,
    epsGrowth: 0.09,
    epsVolatility: 0.05,
    targetPE: 28,
  },
  {
    id: "bull",
    probability: 0.25,
    expectedReturn: 0.17,
    volatility: 0.29,
    epsGrowth: 0.14,
    epsVolatility: 0.06,
    targetPE: 34,
  },
];

const assumptions = {
  requestId: "basic-example",
  startingPrice: 100,
  targetPrice: 120,
  horizon: 252,
  simulations: 5000,
  modelMode: "custom",
  scenarios,
  historicalReturns: illustrativeReturns,
  currentVolatilityRegime: 0,
  periodsPerYear: 252,
  seed: 42,
  regime: "balanced",
  currentPE: 24,
  meanReversionSpeed: 0.55,
  fatTails: true,
  degreesOfFreedom: 6,
  jumpRisk: true,
  annualJumpProbability: 0.25,
};

const firstRun = runSimulation(assumptions);
const repeatRun = runSimulation(assumptions);

// A fixed seed and identical inputs produce the same sampled paths and summary.
assert.deepEqual(firstRun.samplePaths, repeatRun.samplePaths);
assert.equal(firstRun.medianTerminal, repeatRun.medianTerminal);

const money = (value) => `$${value.toFixed(2)}`;
const terminalRange = [
  ["5th percentile", firstRun.lowTerminal],
  ["25th percentile", firstRun.p25Terminal],
  ["Median", firstRun.medianTerminal],
  ["75th percentile", firstRun.p75Terminal],
  ["95th percentile", firstRun.highTerminal],
];

console.log(`Seed ${assumptions.seed} · ${firstRun.simulations.toLocaleString()} paths · ${firstRun.tradingDays} trading days`);
console.log("Repeated seed check: sample paths match.");
console.log(`Assumed starting price: ${money(assumptions.startingPrice)}`);
console.log("Annual scenario mix:");
for (const scenario of scenarios) {
  console.log(
    `  ${scenario.id.padEnd(4)} ${(scenario.probability * 100).toFixed(0)}% probability · `
    + `${(scenario.expectedReturn * 100).toFixed(0)}% return · `
    + `${(scenario.volatility * 100).toFixed(0)}% volatility`,
  );
}

console.log("\nTerminal price percentiles after one year:");
for (const [label, value] of terminalRange) {
  console.log(`  ${label.padEnd(17)} ${money(value)}`);
}
console.log(`  Paths at or above ${money(assumptions.targetPrice)}: ${(firstRun.probabilityAboveTarget * 100).toFixed(1)}%`);
console.log("\nThese are simulated outcomes under the sample assumptions, not a price prediction.");
