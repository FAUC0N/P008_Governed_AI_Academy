# P008-FIN-FCST-001 — Forecasting contract (candidate)

| Field | Value |
|---|---|
| Revision | 0.1 — candidate prepared in P008-FORECAST-001 |
| Date | 2026-12-10 |
| Scope | `projects/financial_accounting/` (Level 2 exercise), proposed functional extension of Financial Intelligence Studio |
| Status | **Proposed, pending Owner acceptance. Not in force.** Deferred by the Owner to P008-FINANCE-003, after the P008-RELEASE-001 publication (master plan OD-R2). The accepted specification P008-FIN-SPEC-001 revision 0.2 excludes forecasting (FC-01, UI-06) and remains the baseline. Implementation is not authorized |
| Method authority | `projects/financial_accounting/knowledge/arima_forecasting.md` (methods, formulas, conventions); this contract does not restate them |
| Open items | UI/UX and architecture of the extension are finalized separately by the Owner (candidate UI/UX: `projects/financial_accounting/docs/conceptual/P008_Financial_Intelligence_Studio_Dashboard_F10_Mockup_v0.2.html`, proposed, not accepted); decisions OD-F1 to OD-F9 (§15) |

Every rule below is a **proposal** ([P] in the knowledge record) unless it cites an accepted document. Nothing here
changes the financial calculations, the input contract or the nine accepted views.

## 1. Purpose

Add univariate statistical forecasting of selected monthly financial aggregates, estimated locally from the imported
workbook, with honest benchmark comparison, diagnostics and prediction uncertainty. Not in scope: forecast financial
statements, balance-sheet or cash-flow projections, forecast ratios or rates, scenario simulation, exogenous
variables, interventions, model editing by the user, or any claim that ARIMA beats simpler methods.

## 2. Candidate series

| ID | Series | Definition (authority) | Recommendation |
|---|---|---|---|
| S1 | Monthly net sales | Σ `Sales.net_sales` per period (`projects/financial_accounting/knowledge/financial_statements_and_periods.md` §1.1) | Primary series |
| S2 | Monthly cost of goods sold | Σ `Sales.cost_of_goods_sold` per period (same) | Candidate; forecast independently with the coherence diagnostic of §8 |
| S3 | Monthly operating expenses | Σ `Expenses.amount` with `cost_destination = OPERATING_EXPENSE` per period (same; manufacturing conversion costs excluded) | Candidate |

All three are computed by the existing financial engine or analysis model from the validated case; the forecasting
component must not re-derive them from workbook cells (AC-02 single financial authority). Series characteristics and
their consequences: knowledge record §7.

## 3. Input requirements

| ID | Requirement |
|---|---|
| IN-1 | Forecasting runs only on a case that passed import validation (DC-04) and financial integrity (FC-05) |
| IN-2 | Each series is a contiguous monthly sequence keyed `YYYY-MM`, strictly positive (log transform), finite |
| IN-3 | Estimation window (candidate, OD-F2): 2023-01 to the last observed month (2026-12): 48 observations. 2022 is excluded as the start-up ramp. The window is reported with every result |
| IN-4 | The workbook is never modified; the series are not edited, smoothed, winsorized or interpolated |
| IN-5 | A different but valid workbook yields its own series and results; nothing is hard-coded to the reference case |

## 4. Horizons

| Horizon | Rolling-origin evidence available (IN-3 window, first origin 2025-12) | Assessment |
|---|---|---|
| 3 months | 10 origins | Best supported |
| 6 months | 7 origins | **Proposed principal horizon**; evidence is thin and must be stated |
| 12 months | 1 origin | Not validatable by rolling origin; recommended **out of scope**, or shown only with an explicit "not validated" status (OD-F1) |

Forecasts start in the month after the last observation (2027-01 for the reference case). Each forecast row carries
its target month, horizon `h` and origin.

## 5. Model-selection strategy

| ID | Rule |
|---|---|
| MS-1 | Transformation: natural log of each series (knowledge §2.6) |
| MS-2 | Seasonal differencing `D = 1`, `s = 12`; no seasonal AR or MA terms (`P = Q = 0`). Seasonal MA `Q ≤ 1` is an Owner option (OD-F3), not recommended for 36 effective observations |
| MS-3 | Regular differencing: `d = 0` fixed (recommended, OD-F4). Alternative: `d ∈ {0, 1}` chosen by a KPSS test on `∇₁₂ ln y`, which adds a test implementation and its reference matching |
| MS-4 | Estimand: exact Gaussian maximum likelihood of an ARMA(p, q) **with mean** on `w_t = ∇^d ∇₁₂ ln y_t` (with `d = 0` the mean is the drift: average annual log growth); `d + D = 2` has no constant |
| MS-5 | Bounded search: `p, q ∈ {0, 1, 2}`, `p + q ≤ 3` (at most 9 candidates); all candidates on the same `w_t` |
| MS-6 | Selection: minimum AICc among admissible candidates (knowledge §3.8 and §4.7); ties within 0.01 go to the model with fewer parameters, then smaller `p` |
| MS-7 | MA sign convention `+θ`; parameters inside the stationary and invertible region |
| MS-8 | Selection is repeated from scratch inside every training window (no leakage) |

The search is deliberately small: identification plots (ACF/PACF of `w_t`) are shown as diagnostics, not used to
pick orders by hand. No model order is fixed in advance of the data.

## 6. Evaluation strategy

| ID | Rule |
|---|---|
| EV-1 | Expanding-window rolling origin. First origin 2025-12 (training 2023-01 to 2025-12, 24 effective observations); origins advance monthly while `origin + h ≤ last observation` |
| EV-2 | At each origin: full selection (§5), forecasts for `h = 1..H`, and the benchmarks naive and seasonal naive on the original series |
| EV-3 | Per horizon and method: MAE and RMSE in MXN; MAPE as secondary information (series strictly positive); relative RMSE = RMSE(model) ÷ RMSE(seasonal naive) |
| EV-4 | Empirical coverage of the 80 % and 95 % intervals over the origins, reported with the number of origins (few origins make coverage nearly uninformative) |
| EV-5 | The final model is then selected and estimated on the whole window (IN-3) and produces the forward forecast |
| EV-6 | Preferred method per series: ARIMA only if it is admissible (knowledge §4.7) and its relative RMSE at the principal horizon is ≤ 1; otherwise seasonal naive, stated as such |

## 7. Output structure (logical, not a UI)

Per series and run:

- **Metadata:** series ID and definition, unit (MXN), frequency, estimation window, effective `n`, transformation,
  `d`, `D`, horizon set, interval levels, algorithm identifier and version, run status (§10).
- **Selection table:** every candidate with order, convergence status, log-likelihood, AICc, BIC, admissibility and
  reason.
- **Selected model:** coefficients with approximate standard errors, mean or drift, `σ²`, log-likelihood, AIC, AICc,
  BIC, AR and MA root moduli.
- **Diagnostics (§8).**
- **Evaluation (§6):** per horizon and method, MAE, RMSE, MAPE (or N/A with reason), relative RMSE, coverage,
  number of origins; the preferred method.
- **Forecast table:** target month, `h`, median point forecast, 80 % and 95 % bounds (MXN), method, and the label
  *pronóstico*. Observed values are listed separately and never in the same column as forecasts.

## 8. Required diagnostics

ACF and PACF of `w_t` with `±1.96/√n` bands; residual time plot and residual ACF; Ljung-Box with lag
`m = min(24, ⌊n/5⌋)` and `df = m − (p + q)`; residual mean; AR/MA root moduli; convergence report. For S2, an
informational coherence diagnostic: the gross margin implied by the S1 and S2 forecasts at each target month,
flagged when outside the range observed in the estimation window. It never changes either forecast.

## 9. Convergence and failure handling

| Event | Behavior |
|---|---|
| Candidate does not converge, or leaves the admissible region | Candidate excluded from selection; reason recorded |
| No admissible candidate | ARIMA status *no disponible*; benchmarks still reported |
| Selected model fails Ljung-Box or the root check | Shown as *no apto* with its diagnostics; benchmark preferred (EV-6) |
| Numerical error (non-finite value) | Run stops for that series with the reason; other series unaffected; no partial forecast shown |
| Any failure | The nine financial views and their results are unaffected |

## 10. Error and insufficient-data behavior

| Condition | Status shown | Forecast |
|---|---|---|
| No valid case loaded | *Sin datos* | None |
| Missing month, zero, negative or non-finite value in the window | *Serie no apta* with the offending period | None |
| Effective `n` < 20, or a candidate with more coefficients than `⌊n/5⌋` (σ² not counted) | Candidate excluded; if none left, *Muestra insuficiente* | Benchmarks only |
| Horizon beyond the validated horizon | *Horizonte no validado* | None for that horizon (OD-F1) |

## 11. Numerical precision and reproducibility

- IEEE-754 double precision throughout; no intermediate rounding. Forecasts are not accounting amounts and do not
  follow the cents rounding of the financial statements; they are rounded only for display (MXN with two decimals,
  UI-03).
- Deterministic algorithm: fixed starting values (for example from CSS), fixed optimizer and tolerances, fixed
  iteration limit, no randomness. The same workbook gives identical results on every run in the supported browser.
- The algorithm, its version and every tolerance are documented with the delivery.

## 12. Statistical acceptance criteria and independent verification

The implementation is accepted against an independent reference computed by the evaluator **outside** every
implementation workspace (statsmodels pinned to a recorded version as primary, optionally R `stats::arima` as a
cross-check) with the same window, transformation, differencing, candidate set, estimand (MS-4), `k` counting and
metric definitions. Proposed tolerances:

| Quantity | Tolerance |
|---|---|
| Series, benchmarks, ACF/PACF, metrics computed from given forecasts | Relative 1e-9 (deterministic arithmetic) |
| Selected order | Exact match, unless the reference AICc gap between the two best candidates is < 0.01 (either accepted, then compared to that model) |
| ARMA coefficients | Absolute 1e-3 |
| Mean or drift (log units) | Absolute 1e-4 |
| `σ²` | Relative 1e-3 |
| Log-likelihood | Absolute 1e-3; AICc and BIC absolute 2e-3 |
| Point forecasts (MXN) | Relative 1e-3 |
| Interval bounds (MXN) | Relative 5e-3 |
| Ljung-Box statistic and p-value | Relative 1e-3 and absolute 1e-3 |
| Admissibility, status and preferred method | Exact match |

The reference outputs are evaluator-only artifacts. They are never placed in this repository's implementation-facing
documents, in a comparison workspace or in an implementation.

## 13. Traceability

Each forecast result links to: the series definition and the contributing records (FC-04 lineage), the knowledge
record section of every method used, the estimation window, and the run metadata (§7). Forecast values are never
written back into the financial data model.

## 14. Regression-preservation obligations

| ID | Obligation |
|---|---|
| RP-1 | The nine accepted views (F01–F09) keep their behavior; their results are identical, to the cent, before and after the extension on the reference workbook and on the negative fixtures |
| RP-2 | Specification §7 V01–V08 are re-executed and still pass, including offline launch, import and DC-04 rejection, statements, exact cash reconciliation, ratios, TREMA and WACC |
| RP-3 | The financial calculation authority is unchanged; forecasting only reads validated monthly aggregates through an explicit interface and is callable without the DOM (AC-02) |
| RP-4 | No new network access, CDN, telemetry or mandatory backend; any new dependency is local, pinned, licensed and documented (AC-01, AC-04) |
| RP-5 | A forecasting failure never blocks or alters the financial views |
| RP-6 | Changes to existing source files are recorded file by file with their reason |

## 15. Decisions pending (Owner)

| ID | Decision | Recommendation |
|---|---|---|
| OD-F1 | Horizons offered | 3 and 6 months; 6 as principal; 12 excluded |
| OD-F2 | Estimation window | 2023-01 onward (exclude the 2022 start-up ramp) |
| OD-F3 | Seasonal terms | `D = 1`, `P = Q = 0` |
| OD-F4 | Regular differencing rule | `d = 0` fixed with drift |
| OD-F5 | Series in scope | S1, S2 and S3 with one common procedure; S1 primary |
| OD-F6 | Selection criterion conflict (course: residual MSE and t-tests; textbooks: information criteria) | AICc |
| OD-F7 | Runtime approach | Bounded in-application estimation in JavaScript without a runtime library (`.ai/handoffs/P008-FORECAST-001_assessment.md` §6) |
| OD-F8 | Tolerances of §12 | Adopt as proposed after a reference dry run |
| OD-F9 | Adoption mechanism | Specification revision 0.3 (below) |

## 16. Adoption mechanism (proposed)

The accepted baseline (specification 0.2, nine views, forecasting excluded) stays as the historical record of the
first comparative implementation. On acceptance the Owner would issue **P008-FIN-SPEC-001 revision 0.3** that:
amends FC-01 and UI-06 to admit this bounded forecasting scope; adds the forecasting view or panel defined by the
UI/UX and architecture contracts; cites this contract and the knowledge record as authorities; adds validation
obligations for forecasting (§12) and regression preservation (§14); and records the new artifact identities. This
contract and the knowledge record then change status from *proposed* to *Owner-accepted*. Until then, no session
implements forecasting.
