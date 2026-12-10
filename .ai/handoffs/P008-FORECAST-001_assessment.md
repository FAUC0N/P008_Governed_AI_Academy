# Assessment — P008-FORECAST-001 ARIMA financial forecasting knowledge foundation

| Field | Value |
|---|---|
| Activity | P008-FORECAST-001 — econometric knowledge materialization for the second comparative exercise (Financial Intelligence Studio) |
| Date | 2026-12-10 |
| Status | Assessment delivered; knowledge record and candidate contract **proposed, pending Owner acceptance**; no implementation |
| Companion records | `projects/financial_accounting/knowledge/arima_forecasting.md`, `projects/financial_accounting/docs/forecasting_contract.md`, `.ai/handoffs/P008-FORECAST-001_handoff.md` |

Evidence classes used here: **observed** (executed or inspected in this activity), **documented** (stated by an
official source read on 2026-12-10, not executed here), **proposed** (recommendation for Owner decision).

## 1. Scope

Documentary recovery, knowledge materialization, methodological and technical feasibility assessment for an ARIMA
forecasting extension. Not done: implementation in either application, changes to the frozen implementations, the
workbook, the course presentation or the comparison protocol; the common extension prompt; commit, push or
publication.

## 2. Documentary selection report

### 2.1 Method

The earlier private discovery (outside the repository) already inventoried the academic collection and identified
four ARIMA references. It was reused; the collection was not re-inventoried. Each selected source was resolved
through the discovery manifest and its identity re-verified (SHA-256 and size equal to the manifest; originals
opened read-only; no macros or external links executed: the two slide decks and the workbook were read by text
extraction from their binary records, and the workbook has no VBA storage).

### 2.2 Selected (minimum sufficient collection)

| ID | Source | Identity | Sections used | Coverage |
|---|---|---|---|---|
| M14 | Brooks, *Introductory Econometrics for Finance*, 2nd ed., CUP, 2008 | Verified | Ch. 5 §5.2–5.7, §5.11 (pp. 207–256); ch. 7 §7.1 (pp. 318–335) | Stationarity, ACF/PACF, AR/MA/ARMA, invertibility, Box-Jenkins, information criteria, ARIMA, Ljung-Box, in- and out-of-sample, recursive and rolling windows, naive methods, MAE/MSE/MAPE/Theil U, unit roots and KPSS |
| M17 | Course slides, Box-Jenkins and ARIMA (34 slides) | Verified | Whole deck | ARIMA as taught: steps, AR/MA/ARMA (MA with minus sign), differencing, parsimony, least squares, residual checks, forecasting |
| M18 | Course slides, forecasting models | Verified | Naive, averages, smoothing, Holt, Winters | Benchmarks |
| M26 | Course workbook, time series (26 sheets) | Verified (sheet list) | `Error de Pr.`, `Ventas Sierras`, `Autocorr`, `Estacionalidad.` | Error measures, naive models, hand ACF, seasonal indices |

### 2.3 Gaps and supplementary references

The collection does not cover seasonal ARIMA as a model, AICc, exact maximum likelihood, ARIMA prediction intervals
from ψ-weights or rolling-origin evaluation as a named procedure (discovery finding, confirmed for the selected
sources). The gap was closed with one public reference and the documentation of the reference software, instead of
further private documents:

| ID | Reference | Use |
|---|---|---|
| W01 | Hyndman and Athanasopoulos, *Forecasting: Principles and Practice*, 3rd ed., OTexts, 2021 (free to read online; no reuse license found: cite only) | §3.1, §5.2, §5.6, §5.8, §5.10, §9.5, §9.6, §9.8, §9.9 |
| W02 | statsmodels documentation (BSD-3-Clause software), consulted for 0.14/0.15 | `ARIMA`, `SARIMAX`, `acorr_ljungbox`, information-criteria code |
| W03 | R `stats::arima` documentation (stats 4.6.2) | Mean handling, MA sign, CSS-ML default, AIC validity |

Not selected: Gujarati (M15) and Wooldridge (M16) duplicate M14 for this scope; the Owner's ARIMA coursework (M21,
M22) is private, uses third-party data and is overparameterized (useful only as a private teaching anti-pattern).

### 2.4 Rights

M14 is a commercial textbook; M17, M18 and M26 are instructor materials. None is copied or redistributed; no
private reference copies were made in this activity (the existing private collection holds none of them and none
was needed). The public repository receives only original explanatory text with citations by section. Equations
are standard notation, written in the project's own form. W01 is cited, not copied.

### 2.5 Source conflicts (escalated, not silently resolved)

| ID | Conflict | Sources | Recommendation |
|---|---|---|---|
| CF-F1 | Model selection by residual MSE and t-tests vs information criteria | M17 vs M14, W01 | AICc (OD-F6) |
| CF-F2 | MA sign `−ω` vs `+θ` | M17 vs M14, W02, W03 | `+θ`, mapping `θ = −ω` recorded |
| CF-F3 | AIC as `ln σ̂² + 2k/T` vs `−2 ln L + 2k` | M14 vs W01, W02, W03 | Likelihood form, `k` includes `σ²` |
| CF-F4 | Constant named intercept `c` vs mean `μ` | M14, M17 vs W03 | Parameterize by mean or drift and state which |
| CF-F5 | Least squares (CSS) vs exact maximum likelihood | M17 vs W02, W03 defaults | Exact ML; CSS only for start values |

## 3. Original prompt registration

`.ai/prompts/P008-FIN-PROMPT-001_initial_implementation.md`: SHA-256 `8975acb7bf49bdf173ad2496bfb577c940459598190f10c722e6a33498448260`
(observed, equals the expected value), 15,335 bytes, UTF-8 with CRLF line endings. It excludes ARIMA, forecasting
and econometric models (its §10), which is historically correct and preserved. Registration: governance §4.1 now
lists `.ai/prompts/` (moved from deferred §4.4, its materialization condition being met), and `.ai/prompts/README.md`
indexes the prompt. Observed risk corrected: `* text=auto` would have stored the file with normalized line endings
(Git blob of the filtered file differed from the raw file), so the committed bytes would no longer match the hash.
A narrow `.gitattributes` rule (`-text` for registered prompts) now makes the filtered and raw blobs identical.

## 4. Series suitability (observed, qualitative)

A read-only profile of the monthly aggregates was computed outside the repository; no value or statistic is
published. Workbook SHA-256 before and after: `046e441e…ea27` (unchanged).

| Finding | S1 net sales | S2 COGS | S3 operating expenses |
|---|---|---|---|
| Strictly positive (log admissible) | Yes | Yes | Yes |
| 2022 start-up ramp distorts level and seasonal differences | Strong | Strong | Moderate |
| Annual seasonality | Dominant within-year variation; lag-12 autocorrelation of first differences far outside the bands | Same | Dominant; calendar items |
| Trend | Growth decelerating over 2023–2026; January price steps | Follows S1 | Annual increments |
| Structural changes in the window | 2024-07 capacity, 2025-05..07 contraction, 2026 product demand loss | Same | 2023-03..05 one-off campaign |
| After `∇₁₂ ln y` | Strong lag-1 persistence (AR-type) | Similar | Similar, with calendar residue |
| Relation | — | Nearly proportional to S1 | Partly variable with S1 |

Consequences: non-seasonal ARIMA is misspecified for all three; seasonal differencing is required; 2022 is excluded
from estimation; 48 observations remain (36 effective with `D = 1`); structural changes stay as documented
limitations (no interventions). The dataset was not regenerated or tuned.

## 5. Horizon and SARIMA assessment

- **Horizons.** With the 2023 window and a 24-effective-observation minimum training size, rolling-origin evidence is
  10 origins for `h = 3`, 7 for `h = 6` and 1 for `h = 12`. Six months is defensible as the principal horizon only
  with the thin evidence stated; twelve months cannot be validated (recommendation OD-F1).
- **SARIMA.** Seasonal differencing alone, ARIMA(p,0,q)(0,1,0)₁₂ with drift, is the simplest defensible model and
  keeps estimation an ARMA on the differenced log series. Seasonal MA (`Q = 1`, the classic airline form) would be
  estimated from three seasonal lags of information, tends to the invertibility boundary in short samples and
  raises the state dimension to at least 13; recommended outside the workshop scope (OD-F3).

## 6. Runtime technical feasibility

Constraints carried from the specification (AC-01, AC-04, FC-02): local browser, offline, no mandatory backend, no
participant terminal, simple launch (today: open the HTML entrypoint), workbook untouched.

| Option | Capabilities | Estimation | Intervals | file:// and offline | Size | License and provenance | Verification | Effort and risk |
|---|---|---|---|---|---|---|---|---|
| R1 Bounded in-app JavaScript, no library | Exactly the contract scope: ARMA(p,q), `p+q ≤ 3`, with mean, on `∇^d ∇₁₂ ln y` | Exact Gaussian ML (Kalman filter or innovations, state dimension ≤ 3), deterministic optimizer, stationarity/invertibility by reparameterization or rejection | ψ-weights (knowledge §5.3) | Yes (plain script) | Small | Project code (MIT) | Against statsmodels with the §12 tolerances | Medium; numerical subtlety bounded by the small order set. Proposed |
| R2 npm `arima` 0.2.8 (WASM port of ctsa) | ARIMA, SARIMA, SARIMAX, AutoARIMA | Exact ML default, CSS, L-BFGS | Returns forecast variances, intervals computed by caller; no AIC documented | WASM embedded in JS (no separate fetch); synchronous compilation blocked in Chrome, async or worker required; file:// not verified | Moderate | package.json says MIT but no LICENSE file; ctsa claims BSD-3, unasserted; 2021–2026 release gap; 2026 fixes for memory corruption and NaN; open issue on prediction | Opaque; full qualification needed | Low code, high provenance and numerical risk. Not recommended without a separate qualification |
| R3 Pyodide 314.0.8 + statsmodels 0.14.6 | Reference-grade | Exact ML (state space) | Yes | **Not from file://** (official FAQ: browsers block local file loading; serve over HTTP); self-hosting requires a web server | Core ≈ 7 MB compressed; full distribution 200+ MB; required subset unverified, tens of MB | MPL-2.0, BSD-3 | Same library as the reference (weak independence) | Requires a local server or launcher, contrary to current launch rules. Not recommended for the application |
| R4 webR 0.6.1 | Base R, `stats::arima` likely (not verified) | CSS-ML | Yes | Self-host on a web server; COOP/COEP recommended | ≈ 40 MB archive | GPL-3 binaries | R as a reference | Same deployment problem; license weight. Not recommended |
| R5 Precomputed results imported | Any | Offline, by the preparer | Yes | Yes | Small | — | Exact | Not a genuine functional extension (Owner direction). Fallback only |
| R6 Benchmarks only | Naive, seasonal naive | Deterministic | Empirical only | Yes | None | Project code | Exact | Low. Fallback |

All R2–R4 facts are **documented** (official pages, registries and repository files read on 2026-12-10); nothing
was downloaded or executed. **Observed:** this workstation has no statsmodels, SciPy or R installed (Python 3.11 with
NumPy only); no feasibility experiment was run, because none was essential to choose between the options and any
library experiment would require downloads not authorized in this activity.

**Recommendation (OD-F7):** R1, restricted to the contract's bounded model class, with R6 always present as the
benchmark layer. **Bounded fallback for Owner decision:** if R1 cannot be qualified against the reference within
the tolerances, deliver R6 with ARIMA shown as *no disponible*; R2 only after its own license and numerical
qualification; R3 only if the Owner accepts a local server launcher under the Phase 1 infrastructure decisions.

## 7. Independent validation strategy

1. **Environment.** An evaluator-only environment outside the repository and both implementation workspaces: a
   dedicated Python virtual environment with pinned statsmodels, NumPy, SciPy, pandas and openpyxl (versions
   recorded), optionally R with `stats`. Installation requires Owner authorization.
2. **Reference script.** Built from the contract only (§2–§6): series from the workbook (matching the financial
   engine's aggregates, already covered by the private statement reference), log, `∇₁₂`, candidate set, ARMA with
   mean on the differenced series fitted by exact ML (statsmodels `ARIMA(w, order=(p,0,q), trend='c')`), AICc with
   `k` including `σ²`, rolling origins, benchmarks, metrics, Ljung-Box (`model_df = p + q`), final forecasts and
   ψ-weight intervals back-transformed with `exp`.
3. **Cross-checks.** Intervals and point forecasts against a second construction: statsmodels `SARIMAX` on `ln y`
   with `seasonal_order = (0,1,0,12)` and an explicit drift, or R `arima` with `xreg` time index. Formula unit tests
   reuse the generic verifications of knowledge record §8.
4. **Dry run.** Before the extension prompt is issued, run the reference end to end to confirm that the contract
   is fully specified and the tolerances are attainable; adjust only by Owner decision (OD-F8).
5. **Freezing.** Store outputs with SHA-256 next to the existing private reference results, before either arm
   starts. They never enter the repository, a workspace or any implementation-facing document.
6. **Evaluation.** Apply contract §12 per quantity and §10 behaviors with crafted invalid inputs (missing month,
   zero, short window), reporting PASS / FAIL per obligation.

## 8. Software evolution evaluation criteria (candidate)

Proposed for the Owner to integrate into the comparison protocol; nothing assumes which arm will do better.

| Criterion | Measurement |
|---|---|
| Preservation of the nine environments | Runtime exercise of F01–F09 after the extension, same checks as the first evaluation |
| Financial calculations, cash reconciliation, TREMA and WACC | Cent-level comparison of all 60 monthly and five annual statements, reconciliation results and rates before and after, against the frozen private reference |
| Import and validation | The eight negative fixtures re-applied; same rejection stages |
| Changes to existing responsibilities | Per existing file: modified or not, lines changed, responsibility changed (source review) |
| New modules and dependencies | Files added; dependencies with license, size and offline behavior |
| Reuse of financial data | Forecast inputs obtained from the existing aggregates vs re-derived (duplication) |
| Architectural impact | Dependency direction, DOM-free forecasting computation, coupling to views |
| Corrective iterations | Count of fix cycles after the first delivery claim, from the session records |
| Elapsed effort | Wall-clock time and model/effort settings, as recorded per arm |
| Reproducibility | Two clean runs give identical forecasts and diagnostics |
| Forecasting correctness | Contract §12 against the frozen reference |

Engineering principles (SOLID, DRY, separation of responsibilities, composition, cohesion, coupling) are reviewed
qualitatively and reported with evidence from the diff, not presumed from the original architecture.

Comparison set-up notes for the Owner: copy each frozen implementation to a new workspace rather than extending the
frozen one; decide whether the governed arm's staging allow-list adds the knowledge record and the contract
(`projects/financial_accounting/tools/stage_comparison_workspaces.py`, unchanged here); keep the forecasting
reference outside both workspaces.

## 9. Limitations

- Brooks's title page is absent from the PDF; the edition is taken from the verified discovery record and
  consistent with the chapter structure. Slide numbers of M17 are inferred from the file's text order.
- The runtime options were assessed from documentation only; file:// behavior of R2 and the package subset size of
  R3 are unverified.
- The series profile is descriptive; no model was fitted to the case, so the order recommendations rely on method
  and structure, not on fitted results. That is intentional: fitted results would be expected outputs.
- Evaluation evidence for six-month forecasts rests on seven origins; any accuracy conclusion from it is weak.
