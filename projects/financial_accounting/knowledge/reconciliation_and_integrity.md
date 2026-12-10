# Conciliación e integridad financiera

| Campo | Valor |
|---|---|
| Ámbito | Ejercicio *Sistema de contabilidad financiera* (nivel 2) |
| Estado | Controles adoptados para el taller (Owner, P008-FINANCE-001); aclaraciones de P008-FINANCE-002; aceptado por el Owner (P008-BASELINE-001, 2026-12-10) |
| Autoridad | Fuente única de los invariantes que toda implementación debe verificar |
| Reglas de cálculo | [financial_statements_and_periods.md](financial_statements_and_periods.md) |

Una conciliación que cuadra demuestra consistencia aritmética entre rutas de cálculo. **No demuestra** que cada
partida esté bien clasificada conceptualmente; por eso la sección 3 revisa el tratamiento de cada categoría de
entrada.

## 1. Invariantes

Todas las comparaciones se hacen en centavos, con diferencia permitida cero.

| ID | Invariante | Expresión |
|---|---|---|
| I-01 | Ecuación contable de apertura | Activo de apertura = pasivo de apertura + capital de apertura |
| I-02 | Apertura derivada de los eventos de arranque | Efectivo = fuentes recibidas − usos pagados; inventario, activo fijo, depósitos, proveedores, capital y resultados acumulados coinciden con `Startup_Expenses` |
| I-03 | Sin doble reconocimiento | Activos `OPENING`, deuda y aportaciones previas a 2022-01 están en la apertura y no vuelven a aparecer como flujos del horizonte |
| I-04 | Ecuación contable mensual | Para cada uno de los 60 meses: activo total = pasivo total + capital contable |
| I-05 | Apertura contra cierre anterior | Saldo inicial de cada mes = saldo final del mes previo (2022-01 = apertura) |
| I-06 | Resultados acumulados | Total de resultados (resultados acumulados + resultado del ejercicio): cierre = inicio + utilidad neta − dividendos decretados; en enero el resultado del ejercicio anterior pasa a resultados acumulados sin cambiar el total |
| I-07 | Deuda | Saldo final = saldo inicial + disposiciones − amortizaciones; la suma de amortizaciones de un préstamo liquidado = principal; interés = saldo inicial × tasa nominal anual ÷ 12, redondeado |
| I-08 | Activo fijo | Depreciación acumulada final = inicial + depreciación del mes; costo final = apertura + adquisiciones; ningún activo se deprecia más allá de costo − residual |
| I-09 | Inventario | Inventario final = inicial + compras de materiales + costos de conversión − costo de ventas |
| I-10 | Capital de trabajo | Cobros implícitos = CxC inicial + ventas − CxC final, entre 0 y CxC inicial + ventas; pagos a proveedores = saldo inicial + compras − saldo final ≥ 0 |
| I-11 | ISR | Posición final = inicial + ISR del periodo − ISR pagado |
| I-12 | Movimiento de efectivo | Efectivo final = efectivo inicial + flujo de operación + inversión + financiamiento; coincide con el efectivo del balance |
| I-13 | Control bancario | Efectivo derivado = `Bank_Control.closing_bank_balance` cada mes; además, cobros y pagos por método directo = `total_receipts` y `total_payments` |
| I-14 | Agregación anual | Flujos anuales = suma de los 12 meses; saldos anuales = saldos de diciembre; efectivo inicial anual = cierre de diciembre anterior (2022: apertura); efectivo final anual = cierre de diciembre |
| I-15 | Ventas | Suma por producto y por categoría = ventas netas y costo de ventas del estado de resultados |
| I-16 | Gastos | Suma de cuentas `OPERATING_EXPENSE` = gastos de operación; las cuentas `INVENTORY` solo aparecen en el inventario |
| I-17 | Tasas | Pesos del WACC = 100 %; TREMA y WACC por ejercicio con sus supuestos; sin desigualdad obligatoria entre ambas |
| I-18 | Moneda y tasas | Una sola moneda (MXN); tasas como fracción decimal anual; ningún monto se mezcla con tasas o unidades |
| I-19 | Transparencia | Cada cifra se rastrea a filas del libro; ninguna se captura a mano ni se ajusta para cuadrar |

### Ruta independiente de efectivo

El efectivo del balance se obtiene por el método indirecto. El control bancario (`Bank_Control`) se generó por otra
ruta: sumando cobros y pagos. Si ambas rutas coinciden todos los meses, los flujos están completos y bien signados. Si
difieren, la diferencia localiza el mes y la naturaleza del error. Una partida que cambia el banco sin cambiar el
negocio (por ejemplo, un depósito no explicado) solo se detecta con este control.

## 2. Validaciones disponibles en el repositorio

| Herramienta | Qué valida |
|---|---|
| `projects/financial_accounting/tools/validate_business_case.py` | Contrato de entrada: esquema, llaves, periodos, I-01 a I-03, I-07 (términos contractuales), I-09, I-10, aritmética interna del control bancario, pesos del WACC, ausencia de fórmulas y vínculos externos, contenido restringido, reproducibilidad |
| `projects/financial_accounting/data/negative_fixtures/` | Libros con un defecto deliberado cada uno; toda implementación debe rechazarlos |

Los invariantes I-04 a I-06, I-08, I-11 a I-16 se verifican sobre los estados derivados. Los resultados esperados
de la evaluación se conservan fuera del repositorio y no están disponibles para las implementaciones que se comparan.

## 3. Tratamiento financiero de cada categoría de entrada

| Categoría | Tratamiento adoptado | Riesgo que evita |
|---|---|---|
| Gastos preoperativos | Resultado acumulado negativo en la apertura; pérdida fiscal inicial | Capitalizar gastos que no son activos |
| Instalación y adecuación de la nave | Activo fijo (mejora a local arrendado), depreciado en el plazo del arrendamiento | Llevar a gasto una inversión de uso prolongado |
| Inventario inicial | Activo circulante; parte no pagada como proveedores de apertura | Duplicarlo como compra de 2022 |
| Depósito en garantía | Activo no circulante constante | Tratarlo como gasto o como efectivo |
| Ventas | Ingreso en el mes de la venta; cobranza mediante cuentas por cobrar | Igualar cuentas por cobrar a las ventas del mes |
| Costo de ventas | Costo estándar de las unidades vendidas; sale del inventario | Inventario que nunca se consume |
| Costos de conversión de planta | Entran al inventario | Duplicarlos como gasto de operación |
| Gastos de operación | Gasto del mes, pagado en el mes | Incluir en ellos depreciación, intereses o ISR |
| Compras de materiales | Aumentan inventario y proveedores; se pagan a 1 y 2 meses | Registrar pagos como costo |
| Activo fijo | Capitalizado; línea recta; adquisición pagada en su mes como inversión | Registrar inversiones como gasto o depreciar desde antes de su uso |
| Deuda | Disposición y amortización como financiamiento; interés como gasto financiero | Clasificar amortizaciones como gasto |
| ISR | Gasto devengado por el método acumulado; pago al mes siguiente; posición neta en el balance | Igualar ISR pagado y ISR del periodo |
| Dividendos | Decreto reduce capital y crea pasivo; pago es financiamiento; nunca excede resultados acumulados | Confundir decreto con pago |
| Aportaciones | Aumentan capital social y efectivo en su mes | Tratarlas como ingreso |

## 4. Errores comunes que estas reglas evitan

Igualar las cuentas por cobrar a las ventas del mes; registrar financiamiento como proveedores; no reducir el
inventario con el costo de ventas; clasificar pagos de capital de deuda o de arrendamientos como gastos; calcular un
ISR fijo sin relación con la utilidad; sumar saldos entre meses; depender de la posición de celdas o tablas en lugar
de llaves; y dejar fórmulas con referencias rotas.
