# Registered prompts

Prompts used in teaching or development, registered by the activity that adds them (governance §4.1). A historical
prompt is evidence of what was actually issued: it is never edited, reformatted or updated to match later scope. Its
identity is its SHA-256; `.gitattributes` disables line-ending conversion for registered prompt files so the
committed bytes keep that identity.

| ID | File | SHA-256 | Registered | Status | Use |
|---|---|---|---|---|---|
| P008-FIN-PROMPT-001 | [P008-FIN-PROMPT-001_initial_implementation.md](P008-FIN-PROMPT-001_initial_implementation.md) | `8975acb7bf49bdf173ad2496bfb577c940459598190f10c722e6a33498448260` | P008-FORECAST-001 (2026-12-10) | Historical, frozen | Common prompt of the first comparative implementation of Financial Intelligence Studio (both arms). Spanish, UTF-8, CRLF, 15,335 bytes. Its exclusion of ARIMA, forecasting and econometric models is historically correct and stays unchanged |
| P008-FIN-PROMPT-002, revision 1.1 | [P008-FIN-PROMPT-002_r1.1_forecasting_extension.md](P008-FIN-PROMPT-002_r1.1_forecasting_extension.md) | `a497658568215649d93b5dd29ee7e0294948fe0e662c222fdc1d55b9c7010b4e` | P008-BASELINE-002 (2026-12-10) | Owner-approved, frozen; **authorized assignment artifact for the subsequent forecasting activity, not yet executed** | Common prompt of the F10 forecasting extension of Financial Intelligence Studio: a non-destructive evolution that keeps the original `index.html` and its files, adds `index_forecasting.html` and separate forecasting components, and verifies both versions. Spanish, UTF-8, LF, 10,281 bytes (ends with a newline). Embedded in workshop presentation v1.16 as the text offered by *Consultar y copiar prompt de pronósticos*: identical except for that final newline (10,280 bytes, SHA-256 `a3a270da…3263`). Its registration is not evidence that forecasting is implemented or validated, and it does not adopt the candidate forecasting contract or decide OD-F1 to OD-F9 |

A later prompt is registered as a new file with its own ID; it does not replace an earlier one.
