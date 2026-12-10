# Registered prompts

Prompts used in teaching or development, registered by the activity that adds them (governance §4.1). A historical
prompt is evidence of what was actually issued: it is never edited, reformatted or updated to match later scope. Its
identity is its SHA-256; `.gitattributes` disables line-ending conversion for registered prompt files so the
committed bytes keep that identity.

| ID | File | SHA-256 | Registered | Status | Use |
|---|---|---|---|---|---|
| P008-FIN-PROMPT-001 | [P008-FIN-PROMPT-001_initial_implementation.md](P008-FIN-PROMPT-001_initial_implementation.md) | `8975acb7bf49bdf173ad2496bfb577c940459598190f10c722e6a33498448260` | P008-FORECAST-001 (2026-12-10) | Historical, frozen | Common prompt of the first comparative implementation of Financial Intelligence Studio (both arms). Spanish, UTF-8, CRLF, 15,335 bytes. Its exclusion of ARIMA, forecasting and econometric models is historically correct and stays unchanged |

The prompt for a later extension, if any, is registered as a new file with its own ID; it does not replace this one.
