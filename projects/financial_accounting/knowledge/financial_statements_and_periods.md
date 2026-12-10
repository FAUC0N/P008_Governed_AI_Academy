# Estados financieros, periodos y reglas de derivación

| Campo | Valor |
|---|---|
| Ámbito | Ejercicio *Sistema de contabilidad financiera* (nivel 2) |
| Estado | Convención adoptada para el taller (Owner, P008-FINANCE-001); aclaraciones de P008-FINANCE-002 sin cambio de cifras; aceptado por el Owner (P008-BASELINE-001, 2026-12-10) |
| Autoridad | Este registro es la fuente única de las reglas de derivación de los estados financieros a partir de `projects/financial_accounting/data/Financial_Business_Case.xlsx` |
| Fuentes | [Índice documental](../docs/documentary_index.md): M13 cap. 2; M12 caps. 6 y 24; M31 |

Las convenciones de este registro valen solo para el caso educativo sintético. No son normas de información
financiera completas ni asesoría contable o fiscal. Las simplificaciones se declaran explícitamente.

## 1. Estructura de los tres estados

### 1.1 Estado de resultados (flujo del periodo)

```
Ventas netas                      = suma de Sales.net_sales del periodo
− Costo de ventas                 = suma de Sales.cost_of_goods_sold del periodo
= Utilidad bruta
− Gastos de operación             = suma de Expenses.amount con cost_destination = OPERATING_EXPENSE
− Depreciación                    = regla de la sección 2.2
= Utilidad de operación (UAII)
− Gastos financieros (intereses)  = regla de la sección 2.3
= Utilidad antes de impuestos
− ISR                             = regla de la sección 2.4
= Utilidad neta
```

Los costos de conversión de planta (`cost_destination = INVENTORY`) **no** son gastos de operación: entran al
inventario y llegan a resultados a través del costo de ventas. Contarlos también como gasto los duplicaría.

### 1.2 Balance general (saldo al cierre del periodo)

| Sección | Renglón | Origen |
|---|---|---|
| Activo circulante | Efectivo | Saldo anterior + flujo neto del periodo (sección 1.4) |
| | Cuentas por cobrar | `Working_Capital.accounts_receivable_closing` |
| | Inventario | `Working_Capital.inventory_closing` |
| | ISR a favor | Posición neta de ISR, solo si es negativa (sección 2.4) |
| Activo no circulante | Propiedades, planta y equipo (costo) | Activos `OPENING` + adquisiciones con `acquisition_period` ≤ periodo |
| | Depreciación acumulada (negativa) | Suma de la depreciación desde el inicio |
| | Depósitos en garantía | `Opening_Balance` línea `OB-DEPOSIT` (constante) |
| Pasivo circulante | Proveedores | `Working_Capital.accounts_payable_closing` |
| | ISR por pagar | Posición neta de ISR, solo si es positiva |
| | Dividendos por pagar | Decretados − pagados, acumulados |
| | Porción circulante de la deuda | Capital programado en los 12 meses siguientes al cierre |
| Pasivo no circulante | Deuda a largo plazo | Saldo de deuda − porción circulante |
| Capital contable | Capital social | Capital de apertura + aportaciones del horizonte |
| | Resultados acumulados | Saldo al inicio del ejercicio − dividendos decretados en el ejercicio |
| | Resultado del ejercicio | Utilidad neta acumulada del ejercicio (enero al periodo) |

### 1.3 Resultados acumulados

```
Resultados acumulados (cierre) = resultados acumulados (inicio) + utilidad neta − dividendos decretados
```

La ecuación vale para el **total** de resultados (resultados acumulados + resultado del ejercicio). Dentro del
ejercicio se presentan en dos renglones: *resultados acumulados* (saldo al 1 de enero menos los
dividendos decretados en el año) y *resultado del ejercicio* (utilidad neta del 1 de enero al cierre del periodo).
En enero del año siguiente el resultado del ejercicio anterior se traspasa a resultados acumulados. El saldo de
apertura incluye la pérdida por gastos preoperativos (`OB-RETAINED`).

### 1.4 Estado de flujos de efectivo — método indirecto (presentación principal)

```
Actividades de operación
  Utilidad neta
  + Depreciación
  − Aumento (+ disminución) de cuentas por cobrar
  − Aumento (+ disminución) de inventario
  + Aumento (− disminución) de proveedores
  + Aumento (− disminución) de la posición neta de ISR por pagar
  = Flujo de operación
Actividades de inversión
  − Adquisiciones de activo fijo (Fixed_Assets con origin = ACQUISITION, en acquisition_period)
  = Flujo de inversión
Actividades de financiamiento
  + Disposiciones de préstamos      − Amortizaciones de capital
  + Aportaciones de capital         − Dividendos pagados
  = Flujo de financiamiento
Flujo neto = operación + inversión + financiamiento
Efectivo final = efectivo inicial + flujo neto
```

Clasificaciones adoptadas (ver M31 y M13 cap. 2):

- Los **intereses pagados** quedan dentro de operación, porque ya están restados en la utilidad neta. Es una de las
  presentaciones aceptadas; se informan además como dato complementario.
- El **ISR pagado** queda en operación por medio del cambio en la posición de ISR.
- Los **dividendos pagados** son financiamiento; el decreto no mueve efectivo.
- Las aportaciones y créditos previos a la apertura **no** forman parte del flujo del horizonte: ya están en la
  posición de apertura.

No se exige un estado por método directo para el usuario. El método directo se usa como **control** (registro
[conciliación e integridad](reconciliation_and_integrity.md)).

## 2. Reglas de derivación

### 2.1 Montos, signos y redondeo

- Moneda única MXN. Los montos de entrada son positivos; el tipo de registro define la dirección.
- Toda cifra mensual derivada se redondea a centavos, mitad hacia arriba, en el momento en que se calcula. Las sumas
  de montos ya redondeados no se vuelven a redondear.
- Las comparaciones de conciliación se hacen en centavos enteros: la diferencia permitida es cero.
- Las tasas se expresan como fracción decimal (0.14 = 14 %).

### 2.2 Depreciación en línea recta

```
base depreciable   = cost − residual_value
cuota mensual      = redondeo(base depreciable ÷ useful_life_months)
meses depreciados  = desde depreciation_start_period, durante useful_life_months meses
último mes de vida = base depreciable − cuota mensual × (useful_life_months − 1)
```

No hay depreciación antes del mes de inicio ni después de agotada la vida útil. Un activo totalmente depreciado
permanece a costo con su depreciación acumulada; el caso no tiene bajas. Simplificación declarada: la depreciación
de la maquinaria se presenta como renglón de operación y no se absorbe en el costo del inventario.

### 2.3 Deuda con pagos nivelados

```
tasa mensual          = annual_interest_rate ÷ 12
interés del mes       = redondeo(saldo al inicio del mes × tasa mensual)
amortización del mes  = installment_amount − interés del mes
último pago           = saldo remanente + interés del mes   (liquida el préstamo)
```

`annual_interest_rate` es una **tasa nominal anual contractual** que se convierte a mensual dividiendo entre 12
(convención del contrato y del esquema). No es una tasa anual efectiva: no se le aplica `(1 + tasa) ^ (1/12) − 1`, y
esa conversión efectiva de TREMA y WACC ([trema.md](trema.md), [wacc.md](wacc.md)) no se usa para la deuda.

El saldo nace al cierre de `drawdown_period`; el primer pago ocurre en `first_payment_period`. Los intereses se pagan en
el mes en que se devengan, por lo que no hay intereses por pagar. La porción circulante al cierre de un periodo es la
suma del capital programado en los 12 meses siguientes, aunque esos pagos caigan después de 2026-12 (L-002 termina
en 2027-06). `installment_amount` es el dato contractual (pago nivelado redondeado a centavos).

### 2.4 ISR educativo

```
UAI acumulada(m)       = utilidad antes de impuestos de enero al mes m
ISR acumulado(m)       = redondeo(tasa × máximo(0, UAI acumulada(m) − pérdida pendiente al inicio del ejercicio))
ISR del mes(m)         = ISR acumulado(m) − ISR acumulado(m − 1)        (enero: ISR acumulado de enero)
Pago del mes(m)        = posición neta de ISR al cierre de m − 1, si es positiva; si no, 0
Posición neta(m)       = posición neta(m − 1) + ISR del mes(m) − pago del mes(m)
Pérdida pendiente      = al cierre de cada ejercicio: si la UAI anual ≥ 0, máximo(0, pérdida − UAI anual);
                         si es negativa, pérdida + |UAI anual|
```

La regla de pago corresponde a `Tax.payment_lag_months` = 1, valor de todos los ejercicios del caso; otro rezago
no está cubierto por esta convención. El ISR del mes puede ser negativo (reversión de impuesto acumulado) y se
presenta con su signo. La posición neta positiva se presenta como *ISR por pagar*; la negativa, como *ISR a favor*. La pérdida inicial es
`Tax.tax_loss_carryforward_at_opening` (gastos preoperativos). Simplificaciones declaradas: base fiscal igual a la
contable, sin PTU, sin IVA, sin actualización de pérdidas por inflación ni declaración anual separada. **No es un
modelo de la ley fiscal.**

### 2.5 Capital y dividendos

- `CAPITAL_CONTRIBUTION` dentro del horizonte aumenta el capital social y el efectivo en su periodo.
- `DIVIDEND_DECLARED` reduce resultados acumulados y crea dividendos por pagar en su periodo.
- `DIVIDEND_PAYMENT` reduce dividendos por pagar y efectivo en su periodo.

### 2.6 Simplificaciones educativas declaradas

Se presentan a los participantes como límites del caso, no como errores:

- sin IVA, sin PTU y sin reserva legal;
- base fiscal igual a la contable; ISR educativo, no un modelo de la ley fiscal;
- gastos de operación e intereses pagados en el mes en que se incurren;
- sin cuentas incobrables y sin bajas de activo fijo;
- depreciación de planta presentada como renglón de operación, no absorbida en el inventario;
- costos de conversión de planta capitalizados en el inventario; el costo de ventas es el costo estándar de las
  unidades vendidas (`Sales.unit_cost`), sin variaciones de costeo.

## 3. Periodos

### 3.1 Horizonte

60 meses consecutivos (2022-01 a 2026-12) y cinco ejercicios completos (2022 a 2026). La posición de apertura es el
saldo al inicio de 2022-01 y funciona como cierre del "periodo cero".

### 3.2 Flujos y saldos

| Naturaleza | Ejemplos | Mes | Año | Acumulado del ejercicio (YTD) |
|---|---|---|---|---|
| **Flujo** | Ventas, costos, gastos, intereses, ISR, partidas de flujo de efectivo | Movimiento del mes | Suma de los 12 meses | Suma de enero al mes seleccionado |
| **Saldo** | Renglones del balance | Saldo al cierre del mes | Saldo al cierre de diciembre | Saldo al cierre del mes seleccionado |

Nunca se suman saldos entre meses. El efectivo inicial de un año es el efectivo final de diciembre anterior (o el de
apertura en 2022) y el efectivo final del año es el de diciembre: en el estado de flujos anual son extremos del
periodo, no sumas de saldos mensuales. Las partidas de flujo del estado de flujos anual sí son sumas de los 12 meses.

La columna YTD documenta la semántica para un uso futuro; el alcance actual de la aplicación es mensual y anual.

### 3.3 Comparación con el periodo anterior

- **Mes contra mes anterior**: flujos del mes contra los del mes previo; saldos contra el cierre del mes previo. Para
  2022-01 los saldos se comparan con la posición de apertura y los flujos no tienen comparación (N/A).
- **Mes contra el mismo mes del año anterior**: disponible desde 2023-01.
- **Año contra año anterior**: disponible desde 2023; para 2022 los saldos se comparan con la apertura y los flujos
  no tienen comparación.
- Variación absoluta = actual − anterior. Variación relativa = (actual − anterior) ÷ |anterior|; N/A si el anterior es
  cero.

## 4. Trazabilidad a los datos fuente

Cada cifra presentada debe poder rastrearse hasta las filas del libro que la originan: ventas y costo de ventas a
`Sales` (periodo, producto); gastos a `Expenses` (periodo, cuenta); saldos de capital de trabajo a `Working_Capital`;
depreciación a `Fixed_Assets`; intereses y amortizaciones a `Debt`; ISR a `Tax`; capital y dividendos a
`Equity_Events`; apertura a `Opening_Balance` y `Startup_Expenses`. Ninguna cifra se captura a mano en la aplicación.

## 5. Fuentes

- M13, Ross, Westerfield y Jaffe, *Finanzas corporativas*, cap. 2 (estados financieros y flujo de efectivo).
- M12, Peterson y Fabozzi, *Financial Management and Analysis*, cap. 6 (estados financieros) y cap. 24 (análisis
  del flujo de efectivo).
- M31, ejercicio de clasificación de transacciones en operación, inversión y financiamiento; métodos directo e
  indirecto.

Las reglas de las secciones 2.2 a 2.5 son convenciones del caso educativo, redactadas para este ejercicio.
