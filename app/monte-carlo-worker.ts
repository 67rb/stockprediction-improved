import { runSimulation, type MonteCarloInput, type MonteCarloResult } from "../packages/ledger-monte-carlo/index.js";

type WorkerRequest = Partial<MonteCarloInput> & {
  requestId?: string;
  confidence?: number;
  annualDriftAdjustment?: number;
  volatilityMultiplier?: number;
};

type WorkerResponse = {
  type: "progress" | "result" | "error";
  requestId: string;
  progress?: number;
  result?: MonteCarloResult & { bootstrapMethod: string };
  message?: string;
};

function adjustedHistoricalReturns(request: WorkerRequest) {
  const history = request.historicalReturns || [];
  const adjustment = request.annualDriftAdjustment;
  const multiplier = request.volatilityMultiplier;
  if (adjustment === undefined && multiplier === undefined) return history;

  const mean = history.reduce((total, value) => total + value, 0) / history.length;
  const driftPerPeriod = (Number.isFinite(adjustment) ? adjustment || 0 : 0)
    / (request.periodsPerYear || 252);
  const volatilityScale = Number.isFinite(multiplier) ? Math.max(0, multiplier || 0) : 1;
  return history.map((value) => mean + (value - mean) * volatilityScale + driftPerPeriod);
}


self.addEventListener("message", (event: MessageEvent<WorkerRequest>) => {
  const request = event.data;
  const requestId = typeof request.requestId === "string" ? request.requestId : "";
  const legacyHistoryRequest = request.modelMode === undefined;

  try {
    const input = {
      ...request,
      requestId,
      modelMode: request.modelMode || "historical",
      simulations: request.simulations || 20_000,
      scenarios: request.scenarios || [],
      confidenceLevel: legacyHistoryRequest
        ? request.confidence || 90
        : request.confidenceLevel,
      historicalReturns: legacyHistoryRequest
        ? adjustedHistoricalReturns(request)
        : request.historicalReturns || [],
    } as MonteCarloInput;
    const result = runSimulation(input, (progress) => {
      const response: WorkerResponse = { type: "progress", requestId, progress };
      self.postMessage(response);
    });

    const response: WorkerResponse = {
      type: "result",
      requestId,
      result: {
        ...result,
        bootstrapMethod: result.method,
      },
    };
    self.postMessage(response);
  } catch (error) {
    const response: WorkerResponse = {
      type: "error",
      requestId,
      message: error instanceof Error ? error.message : "Simulation failed",
    };
    self.postMessage(response);
  }
});
