# Razones financieras esenciales

| Campo | Valor |
|---|---|
| Ámbito | Ejercicio *Sistema de contabilidad financiera* (nivel 2) |
| Estado | Conjunto adoptado para el taller (Owner, P008-FINANCE-001); convenciones aclaradas en P008-FINANCE-002 sin cambiar fórmulas; aceptado por el Owner (P008-BASELINE-001, 2026-12-10) |
| Autoridad | Fuente única de fórmulas y semántica de periodo de las razones del ejercicio |
| Fuentes | [Índice documental](../docs/documentary_index.md): M29; M13 cap. 3; M12 cap. 22 |

Los renglones de entrada se definen en [financial_statements_and_periods.md](financial_statements_and_periods.md).

## 1. Convenciones comunes

| Convención | Regla |
|---|---|
| Saldo de cierre | Razones saldo/saldo usan el saldo al cierre del mes o del año seleccionado. |
| Saldo promedio | Razones flujo/saldo usan (saldo inicial del periodo + saldo final del periodo) ÷ 2. Mes: cierre del mes anterior y cierre del mes. Año: cierre de diciembre anterior y cierre de diciembre. El saldo inicial de enero de 2022 y del año 2022 es la posición de apertura. |
| Días | Año comercial de **360 días** (convención de M29); **30 días** por mes. |
| Periodo mensual | Flujos del mes. Las razones de rendimiento (ROA, ROE) y de rotación se **anualizan × 12** y se etiquetan "anualizada". Los márgenes, la cobertura de intereses y las razones saldo/saldo no se anualizan. Las razones de días usan el flujo del mes y 30 días, lo que ya las expresa en días sin anualizar el flujo. |
| Periodo anual | Flujos de los 12 meses del ejercicio, saldos de cierre de diciembre y 360 días. Ninguna razón anual se multiplica. |
| Unidades | Veces (×) para liquidez, apalancamiento, cobertura y rotación; porcentaje para márgenes y rendimientos; días para ciclos. |
| Precisión | Se calculan con precisión completa y se presentan con dos decimales. |
| Denominador inválido | Si el denominador es cero, o negativo cuando la razón exige una base positiva, el resultado es **N/A** con un motivo legible. Nunca infinito, nunca un signo engañoso. |

Un numerador negativo con denominador válido (por ejemplo, utilidad de operación negativa en la cobertura de
intereses) produce un valor negativo legítimo: indica que la operación no cubre el concepto. Se presenta como tal.

## 2. Definiciones

| Razón | Fórmula | Tipo | Motivo de N/A |
|---|---|---|---|
| Razón circulante | Activo circulante ÷ pasivo circulante | Saldo/saldo, cierre | Pasivo circulante ≤ 0 |
| Prueba ácida | (Activo circulante − inventario) ÷ pasivo circulante | Saldo/saldo, cierre | Pasivo circulante ≤ 0 |
| Razón de endeudamiento | Pasivo total ÷ activo total | Saldo/saldo, cierre | Activo total ≤ 0 |
| Pasivo total a capital contable | Pasivo total ÷ capital contable | Saldo/saldo, cierre | Capital contable ≤ 0 |
| Cobertura de intereses | Utilidad de operación ÷ gastos financieros | Flujo/flujo | Gastos financieros = 0 |
| Margen bruto | Utilidad bruta ÷ ventas netas | Flujo/flujo | Ventas netas ≤ 0 |
| Margen de operación | Utilidad de operación ÷ ventas netas | Flujo/flujo | Ventas netas ≤ 0 |
| Margen neto | Utilidad neta ÷ ventas netas | Flujo/flujo | Ventas netas ≤ 0 |
| ROA | Utilidad neta (× 12 si es mensual) ÷ activo total promedio | Flujo/saldo promedio | Activo promedio ≤ 0 |
| ROE | Utilidad neta (× 12 si es mensual) ÷ capital contable promedio | Flujo/saldo promedio | Capital promedio ≤ 0 |
| Rotación del activo | Ventas netas (× 12 si es mensual) ÷ activo total promedio | Flujo/saldo promedio | Activo promedio ≤ 0 |
| Rotación de inventario | Costo de ventas (× 12 si es mensual) ÷ inventario promedio | Flujo/saldo promedio | Inventario promedio ≤ 0 |
| Días de inventario | Inventario promedio × días ÷ costo de ventas | Saldo promedio/flujo | Costo de ventas ≤ 0 |
| Días de cobro (aproximación) | Cuentas por cobrar promedio × días ÷ ventas netas totales | Saldo promedio/flujo | Ventas netas ≤ 0 |
| Días de pago (aproximación) | Proveedores promedio × días ÷ costo de ventas | Saldo promedio/flujo | Costo de ventas ≤ 0 |
| Ciclo de conversión del efectivo | Días de inventario + días de cobro − días de pago | Días | Algún componente N/A |

"Días" vale 30 para un mes y 360 para un año. "Capital contable" incluye capital social, resultados acumulados y
resultado del ejercicio. "Pasivo total" incluye proveedores, ISR por pagar, dividendos por pagar y deuda.

## 3. Decisiones y diferencias con las fuentes

- **Pasivo total a capital contable** usa el pasivo total, como M29 (apalancamiento). Se nombra así, y no "deuda a
  capital", para no confundirla con una razón de deuda financiera; esa variante (solo créditos) es válida en otros
  contextos, pero no se adopta. Una variante que usa solo el pasivo a largo plazo **no** se adopta:
  informa cero cuando toda la deuda es de corto plazo.
- **ROA y ROE** usan saldos **promedio** (M12, M13) en lugar del saldo de cierre que usa M29, para que flujo y saldo
  correspondan al mismo periodo.
- **Días de pago** usan el costo de ventas como base, igual que M13, para que el ciclo de conversión del efectivo
  combine tres razones con la misma lógica. Es una **aproximación**: la base estricta serían las compras a crédito
  (`Working_Capital.materials_purchases`), que no se adopta. La etiqueta debe indicar la base.
- **Días de cobro** usan ventas netas totales: el caso no separa ventas a crédito y de contado (igual que M29). Es
  una **aproximación** de las ventas a crédito; la etiqueta debe indicar la base.
- **Anualización ×12** de razones mensuales: hace comparables mes y año, pero amplifica la estacionalidad; la
  etiqueta "anualizada" es obligatoria. Promedios de 13 cierres o flujos de 12 meses móviles quedan como alternativa
  no adoptada.

## 4. Conocimiento diferido: acumulado del ejercicio (YTD)

El alcance actual de la aplicación es mensual y anual; no hay selector YTD. Si se incorpora en el futuro: flujos de
enero al mes seleccionado, saldo promedio (cierre de diciembre anterior + cierre del mes) ÷ 2, días = 30 × meses
transcurridos y anualización × 12 ÷ meses transcurridos para rendimientos y rotaciones. No se implementa ni se
extienden las razones por esta sección.

## 5. Fuentes

- M29, libro de trabajo de razones de curso: liquidez, endeudamiento, actividad con año de 360 días y saldos
  promedio, cobertura y rentabilidad.
- M13, Ross, Westerfield y Jaffe, *Finanzas corporativas*, cap. 3 (análisis de estados financieros) y ciclo
  operativo y de efectivo.
- M12, Peterson y Fabozzi, *Financial Management and Analysis*, cap. 22 (análisis de razones; ciclo operativo).
