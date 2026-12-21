# Monte Carlo model assumptions and limitations

Ledger's Monte Carlo simulator explores outcomes under chosen assumptions. It does not forecast a price with certainty, recommend a trade, or estimate the probability that a particular future event will happen. A simulation percentage is conditional on the model and inputs.

## Forward scenario mode

The forward model selects a bear, base, or bull scenario for each simulated path according to the configured probabilities. Scenario probabilities must sum to 100%. Annual price growth, volatility, earnings growth, earnings volatility, and target P/E assumptions determine how each path evolves.

Apple has a documented default profile. Other tickers receive generic growth assumptions and volatility inputs blended from long-run and recent realized volatility, with guardrails. These generic assumptions do not represent company-specific analyst estimates. Users can edit the scenario inputs.

The daily market component uses volatility-adjusted geometric Brownian motion log drift and Student-t innovations. The default Student-t distribution has six degrees of freedom and is scaled to unit variance. A persistent higher-volatility regime may activate after downside moves. Optional jump risk adds positive or negative shocks, with a higher chance of a negative jump and a small chance of a larger jump.

When the fundamental anchor is enabled, the app initializes earnings from the starting price and current P/E. Annual earnings growth is drawn from the selected scenario and bounded between -20% and +30%. A scenario P/E target mean-reverts from the current P/E. A smooth weight gives the market price process more influence early in the horizon and the earnings/P-E anchor more influence over roughly 2.5 years. This anchor is a modeling choice, not a valuation conclusion.

For symbols without a reliable positive P/E, the default is a price-only process. A user can enter a manual P/E and enable the anchor. The model cannot determine whether the market P/E or manually entered valuation is appropriate.

## Historical comparison mode

Historical extrapolation resamples observed daily log returns with a stationary block bootstrap. Blocks preserve some short runs of observed moves, while the sampling options can favor a recent period or volatility regime. The method assumes past return blocks are informative about possible future blocks. That assumption can fail when market structure, company fundamentals, interest rates, liquidity, or volatility change.

Historical extrapolation may overstate long-term growth. It is most useful as a comparison against the forward scenario mode, not as a standalone expectation.

## Data and calibration

The dashboard relies on the existing Yahoo Finance quote and history source. Data may be delayed, incomplete, unavailable, or revised. For supported assets, a bundled historical pack provides observations and volatility-regime labels. Calibration depends on the coverage, quality, corporate-action treatment, and age of that data. A ticker without a usable history may not be simulatable until the data source returns sufficient observations.

Historical realized volatility does not bound future volatility. A fitted profile may miss rare events, structural breaks, trading halts, changing correlations, or risks specific to a company or asset class.

## Reading results

The outer chart band uses the selected 80%, 90%, or 95% level, with a 90% default. Its percentiles are calculated from all simulated paths. The band describes dispersion within the simulation. It is not a confidence interval for the true future price.

A displayed probability such as the share of paths above a target is a simulated frequency. Its Monte Carlo sampling error decreases as the number of paths grows, but more paths do not correct a misspecified model or unreliable input. Small differences between runs or assumptions should be interpreted in light of that uncertainty.

The result depends on the starting quote, selected horizon, data window, scenario assumptions, regime choices, and enabled model options. Long-horizon results are especially sensitive to earnings growth and valuation assumptions. The interface's deterministic seed makes the same inputs reproducible in the same engine version. It does not make the model accurate, and changes to the implementation can change seeded results.

## Responsible use

Use Ledger for exploration and education. Verify market data and assumptions independently. Consider fees, taxes, liquidity, execution gaps, and portfolio concentration, which this model does not fully represent. Do not treat a simulated path, percentile, or probability as a price target or guarantee.
