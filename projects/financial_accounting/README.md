# Sistema de contabilidad financiera (ejercicio educativo)

| Dato | Valor |
|---|---|
| Estado | Base financiera, caso sintético (P008-FINANCE-001), especificación integrada, mockup aceptado y referencia de diseño (P008-FINANCE-002) **materializados**; aplicación F01–F09 **registrada como línea base del producto** (P008-BASELINE-002, [`app/`](app/README.md)); F10 **no implementado**. Conocimiento ARIMA, contrato de pronóstico y mockup Dashboard/F10 v0.2: **candidatos no normativos**, diferidos a P008-FINANCE-003 |
| Gobernanza | Nivel 2 (ejercicio). Punto de entrada [CLAUDE.md](CLAUDE.md); contratos en la [especificación P008-FIN-SPEC-001](docs/P008-FIN-SPEC-001_functional_specification.md) |
| Datos | Exclusivamente sintéticos |
| Aceptación | Aceptados por el Owner (P008-BASELINE-001): base financiera, especificación 0.2, registros de conocimiento corregidos, caso sintético 1.0.0, mockup conceptual v0.1 y referencia de diseño v0.1; aplicación F01–F09 como línea base de evolución (P008-BASELINE-002) |
| Licencia | Herramientas, esquema, código HTML y código de la aplicación (`app/`): MIT. Documentación, conocimiento, diseño visual y libros sintéticos: CC BY 4.0 ([alcance](../../LICENSE-DOCS.md)) |

## Intención educativa

Demostrar el desarrollo gobernado de un dominio de negocio: una aplicación que deriva los tres estados financieros,
razones esenciales, TREMA y WACC a partir de datos de entrada **sintéticos** de una empresa manufacturera ficticia, y
que concilia sus resultados con controles independientes.

Por dirección del Owner, la entrada son **registros mensuales estructurados** (ventas por producto, gastos por
cuenta, saldos de capital de trabajo, calendarios de activos, deuda, capital e impuestos) y no un sistema general de
contabilidad por partida doble.

## Conceptos que puede enseñar

- Propiedad del dominio y contratos de datos.
- Identidad contable e invariantes de negocio.
- Diferencia entre flujos y saldos; periodos mensuales, anuales y acumulados.
- Trazabilidad de cada cifra a sus datos fuente.
- Conciliación por rutas independientes.
- Validación determinista y casos negativos.

## Contenido

| Ruta | Contenido |
|---|---|
| [CLAUDE.md](CLAUDE.md), `.claude/settings.json` | Punto de entrada del ejercicio para Claude Code y permisos conservadores |
| [app/index.html](app/index.html), [app/README.md](app/README.md) | Aplicación Financial Intelligence Studio (vistas F01–F09): **línea base del producto** registrada en P008-BASELINE-002 para la evolución posterior de pronóstico. Es la entrega del brazo gobernado del primer experimento, copiada sin cambios; se abre con doble clic en `index.html` y se carga el libro del caso. Su README documenta ejecución, arquitectura, pruebas y limitaciones |
| [docs/P008-FIN-SPEC-001_functional_specification.md](docs/P008-FIN-SPEC-001_functional_specification.md) | Especificación funcional maestra: contratos funcional, de datos, de cálculo, de arquitectura, de UI/UX y de validación (única especificación activa) |
| [docs/conceptual/P008_Financial_Intelligence_Studio_Mockup_v0.1.html](docs/conceptual/P008_Financial_Intelligence_Studio_Mockup_v0.1.html) | Mockup conceptual aceptado (original; contiene cifras del caso, no es resultado ni evidencia) |
| [docs/conceptual/P008_Financial_Intelligence_Studio_Design_Reference_v0.1.html](docs/conceptual/P008_Financial_Intelligence_Studio_Design_Reference_v0.1.html) | Referencia de diseño derivada del mockup, sin cifras; la que usan las sesiones de implementación |
| [docs/conceptual/P008_Financial_Intelligence_Studio_Dashboard_F10_Mockup_v0.2.html](docs/conceptual/P008_Financial_Intelligence_Studio_Dashboard_F10_Mockup_v0.2.html) | Mockup conceptual **candidato** v0.2 (propuesta UI/UX, no aceptada): Dashboard con cifras ilustrativas ajenas al caso y vista F10 *Pronósticos financieros* (Pronóstico, Modelo, Validación) sin resultados. Complementa al mockup v0.1; no lo sustituye |
| [docs/comparison_protocol.md](docs/comparison_protocol.md) | Protocolo de la comparación aislada frente a gobernada (recurso protegido del Owner) |
| [data/Financial_Business_Case.xlsx](data/Financial_Business_Case.xlsx) | Libro de entrada sintético: 60 meses (2022-01 a 2026-12), 16 hojas de datos más README. Insumo común de las implementaciones |
| [data/business_case_schema.json](data/business_case_schema.json) | Contrato de entrada legible por máquina: hojas, columnas, tipos, llaves y convenciones |
| [docs/business_case_data_dictionary.md](docs/business_case_data_dictionary.md) | Diccionario de datos, hechos autoritativos, parámetros de generación y reproducción (generado) |
| [data/negative_fixtures/](data/negative_fixtures/README.md) | Libros con un defecto deliberado cada uno, para pruebas de rechazo. En la comparación se reservan para la evaluación posterior a la entrega |
| [docs/documentary_index.md](docs/documentary_index.md) | Índice de las referencias financieras y econométricas y su manejo de derechos |
| [docs/forecasting_contract.md](docs/forecasting_contract.md) | Contrato candidato de pronóstico (propuesto, no vigente): series, horizontes, selección, evaluación, diagnósticos y obligaciones de regresión |
| [knowledge/financial_statements_and_periods.md](knowledge/financial_statements_and_periods.md) | Estados financieros, periodos, comparación y reglas de derivación (depreciación, deuda, ISR, capital) |
| [knowledge/trema.md](knowledge/trema.md) | TREMA: significado, fórmula adoptada y convenciones |
| [knowledge/wacc.md](knowledge/wacc.md) | WACC: CAPM, costo de la deuda neto, escudo fiscal, pesos objetivo |
| [knowledge/financial_ratios.md](knowledge/financial_ratios.md) | Razones esenciales, semántica mensual y anual, manejo de denominadores inválidos |
| [knowledge/reconciliation_and_integrity.md](knowledge/reconciliation_and_integrity.md) | Invariantes, control bancario independiente y tratamiento de cada categoría de entrada |
| [knowledge/arima_forecasting.md](knowledge/arima_forecasting.md) | Series de tiempo, ARIMA, validación y pronóstico (propuesto, no vigente) |
| [tools/generate_business_case.py](tools/generate_business_case.py) | Generador reproducible del libro (semilla fija) |
| [tools/validate_business_case.py](tools/validate_business_case.py) | Validador del contrato de entrada |
| [tools/make_negative_fixtures.py](tools/make_negative_fixtures.py) | Generador de los libros negativos |
| [tools/make_design_reference.py](tools/make_design_reference.py) | Deriva la referencia de diseño sin cifras a partir del mockup aceptado |
| [tools/stage_comparison_workspaces.py](tools/stage_comparison_workspaces.py) | Prepara y verifica los espacios de trabajo de la comparación |

Cada registro de `knowledge/` es la fuente única de su tema; los demás documentos lo citan en lugar de repetir sus
fórmulas.

## Uso

- **Participantes y sesiones de implementación:** abren Claude Code en esta carpeta; `CLAUDE.md` los dirige a la
  especificación, la referencia de diseño, el conocimiento, el esquema y el libro. No necesitan Python ni las fuentes
  académicas, y no deben usar `tools/` ni el mockup original (recursos de preparación).
- **Mantenimiento:** Python 3.10 o posterior con `openpyxl`. Desde esta carpeta:

```
python tools/generate_business_case.py
python tools/validate_business_case.py --check-reproducibility
python tools/make_negative_fixtures.py
```

El libro no contiene estados financieros, razones ni tasas calculadas: la aplicación debe derivarlos. Los resultados
esperados para evaluar las implementaciones se conservan fuera del repositorio.

## Límites

- Solo datos sintéticos, creados para enseñar e identificables como tales. La empresa es ficticia y su nombre es
  provisional y parametrizado.
- No es un sistema contable de producción ni ofrece cumplimiento fiscal o normativo; el ISR es un modelo educativo
  simplificado.
- La aplicación F01–F09 (`app/`) es la línea base aceptada por el Owner para la evolución del producto
  (P008-BASELINE-002); modificarla o extenderla requiere una asignación del Owner.
- Fuera del alcance: pronósticos (ARIMA y otros), evaluación de proyectos (VPN, TIR, sensibilidad), edición de
  escenarios, ERP y multiempresa.
- El conocimiento ARIMA, el contrato candidato y el mockup Dashboard/F10 v0.2 documentan una extensión futura
  **candidata**, diferida a P008-FINANCE-003; no la activan. Solo una revisión de la especificación aceptada por el
  Owner la incorporaría al alcance. La extensión F10 está autorizada como **ejercicio experimental** posterior mediante
  el prompt registrado `P008-FIN-PROMPT-002` revisión 1.1 (`../../.ai/prompts/`); esa autorización no adopta el
  contrato candidato y todavía no hay pronósticos implementados ni validados.

## Cómo abrirlo con Claude Code

Ver `docs/guides/opening_an_exercise_in_claude_code.md`.
