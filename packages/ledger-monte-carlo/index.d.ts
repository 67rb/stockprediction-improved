/** Public API for the Ledger Monte Carlo simulation engine. */

export const CSV_COLUMNS: string[];

export type ModelMode = "realistic" | "historical" | "custom";
export type HistoricalSamplingRegime = "full" | "balanced" | "recent";
export type ConfidenceLevel = 80 | 90 | 95;

/** A scenario's probabilities and rates are decimal fractions. */
export interface MonteCarloScenario {
  id: string;
  probability: number;
  expectedReturn: number;
  volatility: number;
  epsGrowth: number;
  epsVolatility: number;
  targetPE: number;
}

interface MonteCarloInputBase {
  requestId: string;
  startingPrice: number;
  targetPrice: number;
  /** Simulation steps, clamped by the engine to the range 5 through 1260. */
  horizon: number;
  /** Number of paths, clamped by the engine to the range 1000 through 50000. */
  simulations: number;
  modelMode: ModelMode;
  /** At least five finite daily log returns. */
  historicalReturns: number[];
  /**
   * Optional per-observation volatility labels. When provided, this array must
   * match `historicalReturns` in length and contain only finite numbers.
   */
  returnRegimes?: number[];
  /** Optional finite numeric label for the current volatility regime. */
  currentVolatilityRegime?: number;
  /** Number of observations per year. Validated to be between 200 and 366. */
  periodsPerYear: number;
  /** Outer simulation band and bin bounds. Defaults to 90. */
  confidenceLevel?: ConfidenceLevel;
  /** Optional deterministic seed. Omitted or zero seeds use the same default state. */
  seed?: number;
  regime?: HistoricalSamplingRegime;
  /** Enables a gradual earnings and valuation anchor. Defaults to true. */
  fundamentalAnchor?: boolean;
  /** Defaults to 28 when omitted or zero, and is floored at 1. */
  currentPE?: number;
  /** Defaults to 0.55 when omitted or null. */
  meanReversionSpeed?: number;
  /** Defaults to false. */
  fatTails?: boolean;
  /** Defaults to 6 when fat tails are enabled, then rounded and clamped to 5 through 30. */
  degreesOfFreedom?: number;
  /** Defaults to false. */
  jumpRisk?: boolean;
  /** Optional annual jump probability. Omission disables jumps even if `jumpRisk` is true. */
  annualJumpProbability?: number;
  /** Accepted for caller compatibility. The current engine does not read it. */
  historicalAnnualReturn?: number;
}

export interface ScenarioMonteCarloInput extends MonteCarloInputBase {
  modelMode: "realistic" | "custom";
  scenarios: MonteCarloScenario[];
}

export interface HistoricalMonteCarloInput extends MonteCarloInputBase {
  modelMode: "historical";
  /** Scenarios are not used by the historical bootstrap. */
  scenarios?: MonteCarloScenario[];
}

export type MonteCarloInput = ScenarioMonteCarloInput | HistoricalMonteCarloInput;

export interface TerminalPriceBin {
  low: number;
  high: number;
  count: number;
}

export interface MonteCarloResult {
  /** Daily 25th percentile, including the starting price at index zero. */
  p25: number[];
  /** Daily median, including the starting price at index zero. */
  median: number[];
  /** Daily 75th percentile, including the starting price at index zero. */
  p75: number[];
  /** Daily lower percentile for `confidenceLevel`, including the starting price. */
  outerLow: number[];
  /** Daily upper percentile for `confidenceLevel`, including the starting price. */
  outerHigh: number[];
  /** Full price paths for the first 40 simulated paths. */
  samplePaths: number[][];
  /** 24-bin terminal-price distribution bounded by the selected outer percentiles. */
  terminalBins: TerminalPriceBin[];
  simulations: number;
  tradingDays: number;
  method: string;
  expectedBlockLength: number;
  confidenceLevel: ConfidenceLevel;
  percentileDefinitions: string;
  observationsUsed: number;
  medianTerminal: number;
  /** Lower terminal percentile selected by `confidenceLevel`. */
  lowTerminal: number;
  /** Upper terminal percentile selected by `confidenceLevel`. */
  highTerminal: number;
  p25Terminal: number;
  p75Terminal: number;
  medianGain: number;
  medianCagr: number;
  probabilityAboveTarget: number;
  /** Normal-approximation margin for the selected `confidenceLevel`. */
  probabilityMargin: number;
  probabilityBelowStart: number;
  probabilityGainOverTwenty: number;
  probabilityLossOverTwenty: number;
  probabilityOfGain: number;
  probabilityOfTenPercentLoss: number;
  medianMaxDrawdown: number;
  probabilityOfHalfLoss: number;
  medianTimeUnderwater: number;
  expectedShortfallReturn: number;
  scenarioShares: Record<string, number>;
  terminalPEMedian: number;
  probabilityAboveOneThousand: number;
}

export type ProgressCallback = (progress: number) => void;
export type RandomSource = () => number;

export function clamp(value: number, minimum: number, maximum: number): number;
export function annualToDailyLogDrift(
  annualReturn: number,
  annualVolatility: number,
  periodsPerYear?: number,
): number;
export function annualToDailyVolatility(annualVolatility: number, periodsPerYear?: number): number;
/** Accepts a pre-sorted regular array or typed numeric array. */
export function percentileSorted(sortedValues: ArrayLike<number>, percentile: number): number;
export function meanRevertingPE(
  currentPE: number,
  targetPE: number,
  speed: number,
  yearsElapsed: number,
): number;
export function fundamentalWeight(yearsElapsed: number): number;
export function medianCagr(
  startingPrice: number,
  endingPrice: number,
  tradingDays: number,
  periodsPerYear?: number,
): number;
export function createSeededRandom(seed: number): RandomSource;
export function selectScenarioIndex(randomValue: number, scenarios: MonteCarloScenario[]): number;
export function runSimulation(input: MonteCarloInput, onProgress?: ProgressCallback): MonteCarloResult;
