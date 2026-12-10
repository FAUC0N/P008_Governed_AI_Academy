# Índice documental del ejercicio financiero

| Campo | Valor |
|---|---|
| Ámbito | Ejercicio *Sistema de contabilidad financiera* (nivel 2) |
| Estado | Referencias financieras: materializadas en P008-FINANCE-001 y aceptadas por el Owner (P008-BASELINE-001, 2026-12-10). Referencias econométricas (sección 4): seleccionadas en P008-FORECAST-001, **pendientes de aceptación del Owner** |
| Alcance | Las siete referencias financieras del taller y las referencias de la extensión de pronóstico propuesta |

Las referencias de este índice son **de consulta privada del Owner**. Ninguna se incluye ni se redistribuye en el
repositorio, y ninguna es necesaria para trabajar el ejercicio: el conocimiento que el ejercicio requiere está
redactado de forma original en los registros de [knowledge](../knowledge/) y en el
[diccionario de datos](business_case_data_dictionary.md). La identificación completa de cada documento, su ubicación
y su verificación de integridad se conservan en un índice privado fuera del repositorio.

Los identificadores M01–M36 son estables y permiten rastrear cada cita hasta ese índice privado.

## 1. Referencias

| ID | Referencia | Tipo | Rol | Secciones usadas | Registros que la citan |
|---|---|---|---|---|---|
| M01 | Capítulo IV de una tesis sobre la evaluación de un proyecto de inversión (autor no identificado en el extracto consultado) | Extracto de tesis | Núcleo: método de TREMA (TMAR) | §4.1.1 TMAR sin financiamiento; §4.1.2 TMAR mixta; conversión mensual de tasas | [trema.md](../knowledge/trema.md) |
| M13 | Ross, S. A., Westerfield, R. W. y Jaffe, J. F., *Finanzas corporativas*, 8.ª ed., McGraw-Hill, 2009 | Libro de texto | Núcleo: estados financieros, razones, CAPM y WACC | Cap. 2 (estados financieros y flujo de efectivo, §2.6); cap. 3 (análisis de estados financieros); capítulos de CAPM y costo de capital; capítulo de valuación de la empresa apalancada; ciclo operativo y de efectivo | [financial_statements_and_periods.md](../knowledge/financial_statements_and_periods.md), [wacc.md](../knowledge/wacc.md), [financial_ratios.md](../knowledge/financial_ratios.md) |
| M29 | Libro de trabajo de curso: razones financieras | Material de curso | Núcleo: conjunto de razones, año de 360 días, saldos promedio | Hoja única con rangos nombrados: liquidez, endeudamiento, actividad, cobertura, rentabilidad | [financial_ratios.md](../knowledge/financial_ratios.md) |
| M31 | Libro de trabajo de curso: clasificación del estado de flujo de efectivo | Material de curso (ejemplo derivado de un libro de texto) | Núcleo: clasificación operación, inversión, financiamiento; método directo e indirecto | Hojas de clasificación y de método | [financial_statements_and_periods.md](../knowledge/financial_statements_and_periods.md) |
| M12 | Peterson, P. P. y Fabozzi, F. J., *Financial Management and Analysis*, 2.ª ed., Wiley, 2003 | Libro de texto | Apoyo: estados financieros, costo de capital, análisis de razones y de flujo | Cap. 6 (estados financieros); cap. 11 (costo de capital); cap. 22 (análisis de razones, ciclo operativo); cap. 24 (análisis del flujo de efectivo) | [financial_statements_and_periods.md](../knowledge/financial_statements_and_periods.md), [wacc.md](../knowledge/wacc.md), [financial_ratios.md](../knowledge/financial_ratios.md) |
| M36 | Diapositivas de curso *Cost of Capital — Unit 5* (editor no identificado) | Material de curso | Apoyo: CAPM y pesos contables frente a pesos de mercado | Diapositiva de CAPM; diapositiva de pesos contables y de mercado | [wacc.md](../knowledge/wacc.md) |
| M02 | Libro de trabajo de curso: cálculo de la TREMA | Material de curso con trabajo del Owner | Apoyo: construcción aditiva de la tasa, citada como contraste y no adoptada | Hoja de cálculo de TREMA | [trema.md](../knowledge/trema.md) |

## 2. Derechos y manejo

| ID | Situación de derechos | Manejo |
|---|---|---|
| M13, M12 | Libros de texto con derechos de editorial | No se copian ni se redistribuyen; se citan por capítulo |
| M01 | Titular de derechos no identificado | No se copia ni se redistribuye; se cita por sección |
| M36 | Editor y licencia no identificados | No se copia ni se redistribuye; se cita por tema |
| M29, M31, M02 | Material de curso para uso del estudiante | Copia privada de consulta fuera del repositorio; no se redistribuye; el método se reexpresa con redacción original |

Ninguna cifra, tabla, fórmula literal o fragmento extenso de estas fuentes se reproduce en el repositorio.

## 3. Referencias excluidas del contexto activo

- Las referencias de econometría y pronóstico identificadas durante el descubrimiento quedan **fuera del alcance**
  de la aplicación aceptada; sus hallazgos se conservan en los registros privados de evaluación.
- Excepción: M14, M17, M18 y M26 se seleccionaron en P008-FORECAST-001 como base del conocimiento de la extensión de
  pronóstico **propuesta** (sección 4). Su selección no activa el pronóstico como requisito.

## 4. Referencias de la extensión de pronóstico propuesta (P008-FORECAST-001)

Citadas por [arima_forecasting.md](../knowledge/arima_forecasting.md) y por el contrato candidato
[forecasting_contract.md](forecasting_contract.md). Selección e identidad verificada:
`.ai/handoffs/P008-FORECAST-001_assessment.md` (sección 2).

| ID | Referencia | Tipo | Rol | Secciones usadas |
|---|---|---|---|---|
| M14 | Brooks, C., *Introductory Econometrics for Finance*, 2.ª ed., Cambridge University Press, 2008 | Libro de texto | Núcleo: estacionariedad, AR, MA, ARMA, Box-Jenkins, criterios de información, ARIMA, Ljung-Box, pronóstico y exactitud, raíces unitarias | Cap. 5, §5.2–5.7 y §5.11 (pp. 207–256); cap. 7, §7.1 (pp. 318–335) |
| M17 | Diapositivas de curso: metodología Box-Jenkins y modelos ARIMA (34 diapositivas) | Material de curso (ejemplos derivados de un libro de texto) | Núcleo: el método como se enseña; convención de signo del MA con menos | Toda la presentación |
| M18 | Diapositivas de curso: modelos de pronóstico | Material de curso | Apoyo: métodos ingenuos, promedios y suavizamiento (métodos de referencia) | Modelos informales; promedios; suavizamiento, Holt y Winters |
| M26 | Libro de trabajo de curso: series de tiempo | Material de curso | Apoyo: medidas de error, modelos ingenuos, autocorrelación a mano | Hojas `Error de Pr.`, `Ventas Sierras`, `Autocorr`, `Estacionalidad.` |

Referencias públicas en línea (no forman parte de la colección privada; se citan y no se copian):

| ID | Referencia | Uso |
|---|---|---|
| W01 | Hyndman, R. J. y Athanasopoulos, G., *Forecasting: Principles and Practice*, 3.ª ed., OTexts, 2021, https://otexts.com/fpp3/ (lectura libre; sin licencia de reutilización) | §3.1, §5.2, §5.6, §5.8, §5.10, §9.5, §9.6, §9.8, §9.9: ARIMA estacional, AICc, intervalos, métodos de referencia, validación cruzada, transformaciones |
| W02 | Documentación de statsmodels (software BSD-3-Clause), https://www.statsmodels.org/stable/tsa.html, consultada el 2026-12-10 (versiones 0.14 y 0.15) | Convenciones del software de referencia: estimación por máxima verosimilitud exacta, tendencia y constante, criterios de información, Ljung-Box |
| W03 | Documentación de R, `stats::arima` (stats 4.6.2), https://search.r-project.org/R/library/stats/html/arima.html, consultada el 2026-12-10 | Media con y sin diferencias, signo del MA, método CSS-ML, validez del AIC |

| ID | Situación de derechos | Manejo |
|---|---|---|
| M14 | Libro de texto con derechos de editorial | No se copia ni se redistribuye; se cita por sección y página; consulta en su ubicación original |
| M17, M18, M26 | Material de curso para uso del estudiante | No se copia al repositorio ni se redistribuye; no se hizo copia privada en esta actividad; el método se reexpresa con redacción original |
| W01 | Obra en línea sin licencia de reutilización identificada | Solo cita y enlace |
| W02, W03 | Documentación de software libre | Solo cita y enlace |

Ninguna cifra, tabla, ejemplo resuelto ni fragmento extenso de estas fuentes se reproduce en el repositorio. Las
ecuaciones usan notación estándar redactada de forma propia.
