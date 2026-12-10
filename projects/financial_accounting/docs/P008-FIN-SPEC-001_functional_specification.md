# P008-FIN-SPEC-001 — Financial Intelligence Studio
## Master functional specification and integrated contracts

| Field | Value |
|---|---|
| Revision | 0.2 — integrated baseline (P008-FINANCE-002); 0.1 was the Owner review candidate |
| Date | 2026-12-10 |
| Scope | P008, `projects/financial_accounting/` (Level 2 exercise) |
| Design authority | Owner accepted mockup v0.1 as conceptual representation; this specification requires acceptance before implementation |
| Status | Integrated as the single canonical product-behavior specification of the exercise; **Owner-accepted** (P008-BASELINE-001, 2026-12-10); implementation not authorized |
| Language | English technical identifiers; Spanish end-user UI |

## 1. Authority and baseline

This document defines the educational product and its functional, data, calculation applicability, architecture, UI/UX and validation contracts. P008 governing instructions retain precedence. The financial knowledge records own financial formulas and conventions; the schema owns workbook fields and constraints; this specification owns product behavior. The accepted mockup owns the visual reference, not calculation results or runtime evidence. Resolve conflicts explicitly; do not silently change financial methods or expand scope.

Before implementation, recover context through the exercise entrypoint `projects/financial_accounting/CLAUDE.md`, which routes to the applicable P008 governance, the exercise README, this specification, the design reference, the knowledge records, the schema and dictionary, the workbook and the validation obligations. Repository state is recorded in `PROJECT_MANIFEST.md` and the latest handoff, not here. Only P008 governance is normative for this exercise. Apply relevant engineering principles proportionately (single responsibility, DRY, cohesion, low coupling, composition, single state authority, Architecture First — No Patch). No new governance hierarchy or speculative abstractions.

### Baseline references (identities verified in P008-FINANCE-002)

| Reference | Responsibility |
|---|---|
| `projects/financial_accounting/docs/conceptual/P008_Financial_Intelligence_Studio_Mockup_v0.1.html` | Accepted conceptual design (original), nine views; SHA-256 `3c53dfc4a7a9808d767bead27e0bb38ba8996c4b77a0c1062cd16aef37b24526` (matches the reviewed copy). Embeds case figures; not given to comparison implementation sessions |
| `projects/financial_accounting/docs/conceptual/P008_Financial_Intelligence_Studio_Design_Reference_v0.1.html` | Comparison-safe design reference derived from the original by `projects/financial_accounting/tools/make_design_reference.py`: same markup, styles and interactions, every case figure removed; SHA-256 `b23c40ec2ff7949d9936c7d86cbfbf3f50c971139b1635dfe8910872f827e681`. The design reference for implementation sessions |
| `projects/financial_accounting/data/Financial_Business_Case.xlsx` | Common synthetic input, dataset 1.0.0; SHA-256 `046e441ea080fb49d040032fcc82bbf6467b126abd0627fed0654e37b548ea27` (matches the reviewed copy) |
| `projects/financial_accounting/data/business_case_schema.json`, `projects/financial_accounting/docs/business_case_data_dictionary.md` | Input schema 1.0.0 (structure and constraints) and field semantics; inspected and reconciled with this specification |
| `projects/financial_accounting/knowledge/financial_statements_and_periods.md` | Statements, monetary precision, debt, tax, equity and period rules |
| `projects/financial_accounting/knowledge/financial_ratios.md` | Sixteen ratios and units |
| `projects/financial_accounting/knowledge/trema.md`, `projects/financial_accounting/knowledge/wacc.md` | Annual rates and input assumptions |
| `projects/financial_accounting/knowledge/reconciliation_and_integrity.md` | I-01–I-19 financial invariants |
| `projects/financial_accounting/docs/documentary_index.md` | Seven academic references; original documents private |

The hashes identify the artifacts this revision was reconciled against; any later revision of an artifact records its new identity here. This specification does not adopt changes to the knowledge records by itself.

## 2. Functional contract (FC)

**FC-01 Purpose.** A read-only, local, Spanish-language financial analysis application for the synthetic metal-furniture manufacturer, 2022–2026, MXN. Derive statements and indicators from the workbook, not from mockup aggregates or expected results. Show the fictional company identity from Company, with a conspicuous synthetic-case label. No live data, forecasting, ARIMA, valuation (NPV/IRR), scenario editor, ERP, journal posting, multi-company, authentication, cloud or tax-law engine.

**FC-02 Entry and lifecycle.** Provide a clearly visible workbook selection action using a native file picker. Start with a welcome/no-data state; after successful import default to dashboard, latest complete year (2026 for baseline), annual period, all categories. Allow replacement explicitly; validate candidate before committing state. If rejected, retain previous valid case clearly identified, or remain empty if none. No stale mixed results. No writes to workbook or persistent storage required. No upload or network calls. Import progress, success, and errors visible. No simulated success or hard-coded default results. A packaged launch page or local server is acceptable subject to P008 launch constraints; no participant CLI required for normal use.

**FC-03 Shared period selection.** One global year and month selector; annual or one of twelve months. Default annual. Retain selection across views. Changing year retains selected month. Compare annual to previous annual, monthly to same month prior year; show N/A for missing baseline; optional previous-month comparison only if explicitly labelled, not required. No YTD selector in this release (knowledge retains YTD semantics for later use). Annual cash opening/closing are endpoints, not sums. Annual rate assumptions remain annual in monthly view. The case view is period-independent; visibly indicate this, and do not imply it is filtered. All trends identify their independent horizon (selected year's twelve months or all five annual rates); highlight selected month where applicable.

### Required views

| ID | View | Required content and behavior |
|---|---|---|
| F01 | Dashboard ejecutivo | Net sales, COGS, gross profit, gross margin; comparative delta where applicable; monthly sales and gross profit trend for selected year; category sales shares; product table with units, sales, COGS, GP, margin, share of net sales; operating-expense breakdown and share of sales; operating expenses, derived closing cash, net income, annual TREMA/WACC; links to sales, expenses and capital. No control-bank value substituted for computed cash. |
| F02 | Ventas y rentabilidad | Selected-period total sales, units, GP and margin; category participation; product details and totals; category selector (all or one). Filter affects designated detail/table and its totals, not global KPIs; clear labels for filtered vs all-business totals. Product not launched yet is absent or explicitly not active, not missing-data error. |
| F03 | Costos y gastos | Separate operating expenses from manufacturing conversion costs capitalized in inventory; operating expenses by account/group and % net sales; manufacturing conversion detail separately labelled; no sum double-counting COGS; comparisons and totals. |
| F04 | Estado de resultados | Full derived income statement per knowledge record, including sales, COGS, gross profit, operating expenses, depreciation, EBIT, interest, pretax income, ISR, net income. Current and comparable prior period, variation and common-size % of sales (where meaningful); show signed losses and tax reversals. |
| F05 | Balance general | Full closing balance per knowledge record, current/noncurrent assets and liabilities, equity, accumulated earnings and current-year earnings, total assets and total liabilities/equity; comparison and variation; accounting equation difference and status. Assets/liabilities as positive magnitudes with contra accounts correctly signed. |
| F06 | Estado de flujo de efectivo | Indirect CFO, CFI, CFF with component lines, net movement, opening and closing cash. Separate bank control and difference, visible reconciliation result. Interest paid in operating, dividends paid in financing per knowledge. Bank receipts/payments may be supplementary controls, never substitute the derived statement. |
| F07 | Razones financieras | All 16 ratios in four mockup groups; value, unit, period convention, formula, inputs and concise interpretation; N/A reason, negative values where meaningful. No arbitrary good/bad thresholds. |
| F08 | TREMA y WACC | Separate annual results, real required return and inflation, CAPM inputs, cost of equity, debt before/after tax, tax shield and target weights; annual evolution for all five years; formulas and source assumptions; no editable assumptions in scope. No required inequality between rates. |
| F09 | Caso de negocio | Fixed informational view with startup events, opening balance and workbook structure tabs. Show actual company name, horizon, counts, classifications and values from imported dataset; startup sources/uses distinguished. No hard-coded counts or simulated file loader. |

**FC-04 Transparency.** For each financial measure, provide discoverable source lineage (sheet, fields, selected keys/period; formula or aggregation rule). Reuse an accessible detail disclosure or inspector; full row listing optional, but user must be able to identify contributing records. Derived subtotal references its components. Distinguish raw inputs, calculated results, and bank controls. Provide formula descriptions from canonical knowledge without a second calculation implementation. No placeholder “Por calcular” in accepted functional views.

**FC-05 Financial integrity.** Blocking data or reconciliation errors must prevent presenting the candidate as a valid case. Report check ID, affected period/sheet/key, actual/expected or reason; do not patch values to make balance equal. N/A ratio due to valid denominator conditions is not a global dataset failure.

## 3. Data contract (DC)

**DC-01 Source.** Only authorized local `.xlsx` input, using actual schema version and dictionary. Read values, not formulas/macros; reject invalid workbook or external dependencies as required by schema. No use of original corporate models. Validate before financial engine invocation. Use a qualified local XLSX reader; pin version, verify license and offline availability, no remote CDN or runtime installation. Selection of library/build is delegated subject to constraints. No Python runtime for participants.

**DC-02 Input map.** Reviewed workbook has 17 sheets, 60 months, five annual assumptions, 3 categories, 7 products, 405 sales records (launch periods), 780 expense records, 9 assets, 2 loans, 15 startup and 15 equity events. These are baseline evidence, not hard-coded parser rules except fixed educational horizon where schema specifies it. Header names exact as schema; normalize dates, keys, numeric values, units and signs. Validate uniqueness, references, completeness and launch periods. Do not require 420 sales records when launch rules explain absence. Reject unexplained gaps; distinguish valid zero from missing.

| Sheets | Role |
|---|---|
| README, Company | Version, identity, assumptions, documentation |
| Startup_Expenses, Opening_Balance | Startup events and period-zero positions; cross-check, no duplicate recognition |
| Categories, Products, Sales | Product master and monthly sales facts |
| Expense_Accounts, Expenses | Account classification and monthly expense facts; cost destination determines treatment |
| Fixed_Assets, Debt | Asset acquisitions and contractual depreciation/debt schedule inputs |
| Working_Capital | Closing AR, inventory, AP and material purchases |
| Equity_Events, Tax | Equity and dividend events; simplified tax assumptions |
| Market_Assumptions, TREMA_Assumptions | Explicit annual synthetic financial assumptions |
| Bank_Control | Independent control totals and bank opening/closing, not authoritative derived cash |

**DC-03 Normalization.** Construct a validated normalized case keyed by stable identifiers and YYYY-MM/year. Do not depend on Excel row position. Use integer cents or equivalent exact decimal handling with the knowledge record's half-up rule at defined calculation boundaries. Rates remain decimal fractions; display conversion does not alter source. Guard invalid/overflowing values and non-finite results. Workbook text is untrusted: escape DOM output, do not evaluate formulas or scripts. Do not send data externally.

**DC-04 Failure behavior.** Handle unsupported/corrupt file, missing sheet/column, duplicate/unknown key, invalid/missing period, invalid amount, formula cell, invalid WACC weights, inconsistent opening and cash. Use existing eight negative fixtures for acceptance; inspect exact schema and fixture intent. NF-06 must be caught by financial reconciliation even if input checks pass. Do not accept malformed data silently or use zero-fill to conceal missing rows.

## 4. Calculation applicability contract (CC)

**CC-01** Compute the monthly financial model sequentially from opening through 60 periods. Derive depreciation, debt, ISR, equity, inventory consistency and all statements using `financial_statements_and_periods.md`. Annual flows aggregate monthly derived amounts; stocks use closing month; ratio averages use appropriate opening and closing balances. Do not re-run annual tax/debt independently from monthly state. Carry tax losses and equity across years as specified. Include debt current portion across next twelve scheduled payments even beyond dataset horizon, where contractual terms require. No duplicate opening events. Apply educational simplifications explicitly (no VAT/PTU/legal reserve, no bad debt or asset disposals, depreciation of machinery as operating item, operating expenses paid when incurred).

**CC-02** Compute product and category aggregates from Sales; gross margin and share use correct denominator, weighted via totals, never arithmetic mean of product margins. Operating expense aggregation uses OPERATING_EXPENSE only; conversion costs use INVENTORY and must not enter OPEX again. Group totals reconcile to financial statement lines as applicable.

**CC-03** Compute all sixteen ratios using `financial_ratios.md`, 360-day/30-day convention, monthly return/turnover annualized ×12 and labelled. DSO and DPO are proxies using total sales and COGS respectively. Label total liabilities/equity as “Pasivo total a capital contable”. Valid negative numerator remains negative; zero/invalid denominator returns N/A with reason. Do not create arbitrary thresholds.

**CC-04** TREMA and WACC calculated from annual assumptions per their knowledge nodes; real required return is real, expected inflation is inflation rate, resulting TREMA nominal effective annual. WACC nominal effective annual with target weights and educational ISR shield; debt schedule annual rate /12 convention is distinct from effective rate conversion for TREMA/WACC. Never derive hurdle rate from realized profits; no enforced TREMA ≥ WACC. Retain full precision before display. Use annual labels even in monthly context.

**CC-05** Apply I-01–I-19 from reconciliation record. Cash derived from indirect method, cross-checked against independent direct-route bank control. Check accounting and cash differences in cents, not rounded UI values. Negative cases must not be marked valid. Reference outputs used only by independent evaluation, never as input or embedded answers.

**CC-06 — Knowledge corrections (resolved in P008-FINANCE-002; Owner-accepted in P008-BASELINE-001).** `trema.md` §3 classifies the real required return (real, annual effective), expected inflation (annual assumption) and TREMA (nominal, annual effective); the example's monthly equivalent is 1.1816^(1/12) − 1 ≈ 1.40 % (0.0140029…); the categorical TREMA > WACC explanation is replaced by: no mandatory inequality, any observed relation follows from the synthetic assumptions. `financial_ratios.md` labels “Pasivo total a capital contable”, marks receivable and payable days as approximations, states monthly and annual conventions and records YTD as deferred knowledge. `financial_statements_and_periods.md` §2.3 states the debt rate as nominal contractual ÷ 12, distinct from the effective TREMA/WACC conversion; §1.3 and I-06 apply to total retained earnings; annual cash opening and closing are endpoints; tax-payment lag and educational simplifications are explicit. No formula, assumption or workbook figure changed; the workbook was not regenerated.

## 5. Architecture contract (AC)

**AC-01 Delivery.** Local browser application in HTML/CSS/JavaScript, offline capable, no obligatory backend. Prefer compact multi-module source with a simple launch artifact; a single HTML distribution is acceptable if calculation and UI responsibilities remain separately testable. Do not choose a framework, build system or dependency without clear need. No unnecessary infrastructure. Proposed output location (decided by the implementation activity under governance §4.3, which creates directories only with their artifact): a single new `app` directory inside the exercise. Launch mechanism: opening the delivered HTML entrypoint locally; any other mechanism follows Phase 1 workshop-infrastructure constraints. The mockup and its design reference remain documentation, not application source or answer bank.

**AC-02 Responsibilities and dependency direction.**

| Component | Owns | Must not own |
|---|---|---|
| Workbook Importer | XLSX parsing, schema validation, normalization | Rendering or financial interpretation |
| Financial Data Model | Validated immutable/read-only inputs, keys, provenance | Mutable UI filters |
| Financial Calculation Engine | Deterministic financial derivations, reconciliations, monthly and annual models | DOM, charts, file dialogs |
| Financial Analysis Model | Period queries, aggregates, ratios, lineage and comparison presentation data | A second authority for financial formulas |
| Presentation State | Current case, import lifecycle, selected year/month, route, local category and case tab | Financial facts or independently calculated statements |
| UI Components & Views | Layout, display formatting, event handling, accessibility and navigation | Authoritative financial calculations or direct workbook cell lookups |

Dependencies point toward data/domain interfaces. UI consumes analysis results through explicit interfaces. Engine must be callable without browser DOM. Prefer pure functions and composition; avoid speculative service layers, class hierarchies or global mutable financial data. Derived caches allowed only with clear case/period identity and invalidation. One event path for UI actions; prevent duplicate subscriptions and stale state. Replace dataset atomically on successful validation.

**AC-03 Comparison isolation.** Same prompt, workbook, input assumptions and permitted runtime tools for both arms, model/tool/time differences recorded. Governed arm additionally has approved knowledge, specification and the design reference. The accepted original mockup embeds case figures; comparison sessions receive the design reference instead (`projects/financial_accounting/docs/conceptual/P008_Financial_Intelligence_Studio_Design_Reference_v0.1.html`) unless the Owner decides otherwise and the precomputed-data advantage is reported. Resource classes, staging and verification: `projects/financial_accounting/docs/comparison_protocol.md`. Exclude generator, reference calculations and expected outputs from both implementation sessions by effective workspace/tool isolation. Negative inputs may be shared equally for self-test; private expected results withheld. No access to original corporate models. Independent evaluator holds frozen reference outputs; do not let either arm inspect the other's work. Do not claim causal isolation of governance if model/tools differ.

**AC-04 Security and portability.** No telemetry, network fetch, external scripts or live financial services. Use local dependencies with license and provenance. Reject malformed/unsafe inputs; never execute workbook content; protect file data in memory and escape text. Browser reload may reset state; no persistence requirement. Document supported browser, launch procedure and dependency version; test actual launch path, not only injected DOM.

## 6. UI/UX contract (UI)

**UI-01 Visual identity.** Preserve accepted mockup visual hierarchy: dark navy sidebar, light gray-blue workspace, white panels, restrained blue/teal/amber analytical accents, compact typography, Spanish headings, clear numeric tables. Use reusable tokens and components for colors, spacing, typography, panels, tables, KPI and controls. No copied corporate branding. Exact pixel equivalence not required; preserve layout intent and information relationships. Replace mockup “no operativo” badge with truthful synthetic-data status in functional app.

**UI-02 Shell/navigation.** Persistent navigation with four groups and nine views in mockup order; dashboard default. Active view visually and programmatically identified; page heading and breadcrumb/period context visible. Global year/month selection remains accessible. Internal dashboard links navigate to corresponding view preserving period. Native controls keyboard-operable, meaningful labels and visible focus; no keyboard-only dead ends. Maintain responsive layout at desktop 1280×720 and narrow 390px reference widths; sidebar may collapse, content remains reachable; table horizontal scroll within table only, no page-wide horizontal overflow. Test 100% and 125% zoom desktop where practical. Navigation should not reset valid local filters without documented reason.

**UI-03 Period and number presentation.** Spanish Mexico locale, MXN explicitly indicated, amounts aligned right, thousands separators, monetary detail two decimals (compact KPI may use M/mil with exact amount accessible), percentages two decimals, ratio × or days as appropriate. Negative figures have visible minus or parentheses and not color alone. N/A distinct from zero, with reason. Use current/previous labels explicitly; no misleading comparison when absent. Trend charts include units, labels, legends, readable values/accessible alternative, negative values correctly represented when relevant. Comparisons signed; avoid interpreting every decrease in cost as good or every increase as bad.

**UI-04 Panels and interactions.** F01 cards lead to relevant views; F02 category filter local to detail; F09 tabs expose startup, opening and data structure. Formula/source disclosure consistent across views, accessible via keyboard and mouse. F04–F06 hierarchical rows, subtotals and totals visually distinguished; F05 and F06 integrity checks clearly labelled. F08 assumptions read-only, annual rates labelled. No decorative controls that appear functional but do nothing. Avoid arbitrary alarms and simulated financial results.

**UI-05 Lifecycle states.** Welcome/no data with clear file action; importing/validating state with disabled conflicting actions; valid case; rejected candidate with reason and prior-case preservation; empty filter result; N/A and reconciliation failure. Display file name, company identity and synthetic label; no claims of validated status until checks run. On navigation focus management should make new view discoverable; charts and tables accessible without hover. Do not present prototype placeholder text in finished calculation fields.

**UI-06 Scope discipline.** Mockup is approved conceptual representation, not exact pixel contract. Implement missing functionality (file import, validation, derived numbers, traceability) in its visual language. Do not add forecast, valuation, editable what-if controls or additional modules. Owner acceptance of implemented UI remains separate from conceptual approval.

## 7. Validation contract (VC)

Use existing P008 tools and applicable Skills, check structure/public-content and preserve existing tests. Reference evaluation outside both implementation contexts. Record commands, versions, exact source/artifact hash, environment and actual results (PASS/FAIL/BLOCKED/NOT EXECUTED/N/A). Do not report PASS based on mockup screenshots or cached figures.

| ID | Requirements | Required evidence |
|---|---|---|
| V01 | AC-01/04, DC-01 | Actual browser launch offline using delivered entrypoint; dependencies/license documented; no console errors or external requests; public-content/structure checks |
| V02 | DC-01–04, FC-02/05 | Valid workbook loads; schema and all 8 negative fixtures tested with correct rejection stage; corrupt/unsupported file and replacement failure retain prior case; no stale results |
| V03 | CC-01/05, F04–F06 | 60 monthly and five annual statements compared line-by-line to frozen independent reference; A=L+E and bank reconciliation in cents; opening/closing, debt, tax, equity, inventory and stock/flow checks |
| V04 | FC-03, CC-02/03, F01–F03/F07 | Period matrix monthly/annual, prior comparison availability, product/category/expense totals, 16 ratios, denominator edge tests and labels; independently checked reference values |
| V05 | CC-04, F08 | Five annual TREMA/WACC recomputations including components/weights and monthly context label; no hard-coded values |
| V06 | FC-04, UI-02–05, F01–F09 | Actual browser exercise: all views, global selectors persist, local filter, F09 tabs, disclosure, keyboard/focus, loading/error/empty/N/A, desktop/narrow layout; representative screenshots plus observed behavior |
| V07 | AC-02/03 | Source review: separation of domain/UI, one financial authority, deterministic repeated inputs, no use of mockup data or expected outputs; record isolation protocol |
| V08 | Owner | Visual/functional acceptance against mockup and specification; record differences and known limitations; publication separately authorized |

Monetary comparison: exact cents under adopted rounding; ratio/rate comparisons with documented numeric tolerance (proposed absolute 1e-8 in decimal units before display; reconcile with reference precision); displayed values match rounding conventions. Independent evaluator checks outputs, not only UI presence. Exercise all 60 months programmatically and representative periods in runtime (January 2022, December 2022, a month in 2024 expansion, December 2026, all five annual views). Report no presumed winner. Compare functional completeness, financial correctness, usability, architecture, reproducibility, error handling, traceability and elapsed effort separately; do not penalize isolated arm against hidden visual requirements without labeling that as governed-design comparison rather than common functional correctness.

## 8. Scope and readiness decisions

Accepted by Owner: conceptual mockup v0.1; design reference v0.1; this specification revision 0.2 (P008-BASELINE-001); educational scope without forecasting; five complete years 2022–2026; case synthetic; implementation not yet authorized in this activity.

Accepted by Owner in P008-BASELINE-001 (previously proposed): integrated contracts in this document, annual/monthly only (no YTD selector), read-only assumptions, explicit local file loading, prior-year comparison, initial annual 2026, traceability disclosure, offline local browser deployment, architecture responsibilities, validation criteria and knowledge corrections CC-06. Preserve provisional fictional company name until Owner decides otherwise. Do not add further functionality for the workshop.

Integration (P008-FINANCE-002) placed this specification at its canonical path `projects/financial_accounting/docs/P008-FIN-SPEC-001_functional_specification.md` (no other active specification exists), verified repository state and artifact identities, resolved CC-06, removed derived figures from the generated dictionary, prepared the design reference, established the exercise entrypoint and settings, and defined comparison staging. Evidence and remaining obligations: `.ai/handoffs/P008-FINANCE-002_handoff.md`. No application development, staging, commit, push or publication is authorized by this specification.

## 9. Review record and limitations

Revision 0.1 was drafted by the Owner with an AI assistant from the HTML mockup, the workbook's sheet headers and counts, the knowledge records and the reported repository state; general engineering principles were used as design guidance, not as P008 normative authority. Revision 0.2 (P008-FINANCE-002) reconciled it against the actual governance, schema, dictionary, knowledge records, mockup and validation tools. No runtime implementation or financial suite has been executed for this specification. It is a reviewable design artifact, not a technical completion claim.
