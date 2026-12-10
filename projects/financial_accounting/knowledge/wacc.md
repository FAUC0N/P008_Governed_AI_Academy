# WACC — Costo de capital promedio ponderado

| Campo | Valor |
|---|---|
| Ámbito | Ejercicio *Sistema de contabilidad financiera* (nivel 2) |
| Estado | Método adoptado para el taller (Owner, P008-FINANCE-001); verificado contra el esquema en P008-FINANCE-002 sin cambios de método ni de supuestos; aceptado por el Owner (P008-BASELINE-001, 2026-12-10) |
| Autoridad | Fuente única de la fórmula de WACC y costo del capital del ejercicio |
| Fuentes | [Índice documental](../docs/documentary_index.md): M13 (CAPM y costo de capital; empresa apalancada); M12 cap. 11; M36 |

## 1. Fórmulas adoptadas

```
Costo del capital (CAPM):     Ke   = Rf + beta × prima_de_riesgo_de_mercado
Costo de la deuda neto:       Kd_n = Kd × (1 − tasa_de_escudo_fiscal)
WACC:                         WACC = peso_capital × Ke + peso_deuda × Kd_n
Restricción:                  peso_capital + peso_deuda = 1
```

| Entrada | Columna en `Market_Assumptions` |
|---|---|
| Tasa libre de riesgo, Rf | `risk_free_rate` |
| Beta del capital (apalancada) | `equity_beta` |
| Prima de riesgo de mercado | `market_risk_premium` |
| Costo de la deuda antes de impuestos, Kd | `pre_tax_cost_of_debt` |
| Tasa del escudo fiscal (ISR) | `tax_shield_rate` |
| Pesos objetivo | `target_debt_weight`, `target_equity_weight` |

Ejemplo sintético (2022): Ke = 8.5 % + 1.25 × 6.5 % = 16.625 %; Kd neto = 14 % × (1 − 0.30) = 9.8 %;
WACC = 0.60 × 16.625 % + 0.40 × 9.8 % = 13.895 %.

## 2. Componentes

- **Costo del capital.** Rendimiento que exigen los accionistas por el riesgo sistemático, estimado con CAPM. La
  prima de mercado ya es una diferencia (rendimiento de mercado − Rf); no se resta Rf otra vez.
- **Costo de la deuda.** Tasa que la empresa pagaría hoy por nueva deuda, no el promedio contable de sus intereses.
- **Escudo fiscal.** Los intereses son deducibles; por eso se multiplica Kd por (1 − t). La tasa del ISR se usa
  **solo** aquí; no es un modelo fiscal.
- **Estructura de capital.** Se usan **pesos objetivo** explícitos (a valor de mercado conceptual), no saldos
  contables del balance. M36 contrasta pesos contables y de mercado; el caso adopta pesos objetivo para que el WACC no
  dependa de las cifras calculadas por la aplicación.

## 3. Convenciones de tasa

- Todas las tasas son **anuales efectivas**, nominales en pesos.
- Un WACC por ejercicio, con su fila de `Market_Assumptions`. Si se necesita un equivalente mensual:
  `(1 + WACC) ^ (1/12) − 1`. En una vista mensual se presenta la tasa anual del ejercicio, etiquetada como anual.
- `pre_tax_cost_of_debt` es un supuesto de mercado anual efectivo para nueva deuda; no es la tasa contractual de
  `Debt.annual_interest_rate` (nominal anual, convertida ÷ 12) ni se deriva de ella.
- Se informan Ke, Kd neto y WACC en porcentaje con dos decimales; los pesos deben sumar 100 % exactamente.

## 4. Supuestos y limitaciones

- Todos los valores son **supuestos sintéticos educativos**: no son cotizaciones de mercado, pronósticos ni asesoría
  financiera o fiscal.
- La beta es un supuesto dado; el caso no la estima con datos de mercado.
- No se modela el ajuste de la beta por apalancamiento ni el cambio de pesos por emisión o pago de deuda.
- El WACC no se calcula con las utilidades proyectadas de la empresa.

## 5. Distinción con la TREMA

Ver [trema.md](trema.md), sección 5. Se presentan juntas pero se calculan con entradas distintas y sin una
desigualdad obligatoria entre ellas.

## 6. Errores comunes que el método evita

- Omitir el escudo fiscal de la deuda.
- Despejar la beta a partir de un costo de capital supuesto, lo que vuelve circular el CAPM.
- Mezclar pesos calculados con distintas bases (contables y objetivo) o que no suman 100 %.
- Usar el gasto por intereses contable como costo de la deuda.

## 7. Fuentes

- M13, Ross, Westerfield y Jaffe, *Finanzas corporativas*: rendimiento y riesgo con CAPM; costo de capital y su uso
  en la empresa apalancada.
- M12, Peterson y Fabozzi, *Financial Management and Analysis*, cap. 11 (costo de capital).
- M36, diapositivas de curso sobre costo de capital: CAPM y pesos contables frente a pesos de mercado.
