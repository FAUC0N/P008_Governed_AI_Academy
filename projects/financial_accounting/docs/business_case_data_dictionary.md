# Caso de negocio sintético — diccionario de datos y generación

> **Documento generado** por `projects/financial_accounting/tools/generate_business_case.py` a partir de `projects/financial_accounting/data/business_case_schema.json`. No se edita a mano: se cambia el esquema o el generador y se vuelve a generar.

**Datos ficticios.** La empresa, los productos, los montos y las tasas fueron creados para enseñar. No provienen de ninguna empresa real ni de ningún modelo financiero real, ni fueron calibrados con ellos.

| Dato | Valor |
|---|---|
| Libro | `projects/financial_accounting/data/Financial_Business_Case.xlsx` |
| Versión del conjunto de datos | 1.0.0 (esquema 1.0.0) |
| Empresa | P008 Manufacturing — Educational Case — ficticia, nombre parametrizado en `Company.company_name` |
| Horizonte | 2022-01 a 2026-12 (60 meses, 5 ejercicios); apertura al inicio de 2022-01 |
| Moneda | MXN, dos decimales; IVA excluido |
| Semilla | 20220101 |
| SHA-256 del libro | `046e441ea080fb49d040032fcc82bbf6467b126abd0627fed0654e37b548ea27` |

## 1. Convenciones

| Convención | Regla |
|---|---|
| period | Texto 'AAAA-MM'. El horizonte de reporte es 2022-01 a 2026-12 (60 meses). Los periodos anteriores a 2022-01 solo aparecen en eventos de arranque y describen la posición de apertura. |
| fiscal_year | Año calendario (enero a diciembre). Entero de cuatro dígitos. |
| amount | MXN con dos decimales. Los montos se capturan como valores, nunca como fórmulas. La validación compara centavos enteros. |
| rate | Fracción decimal (0.30 = 30 %). Tasas anuales efectivas salvo que la columna indique otra cosa. |
| sign | Todos los montos de entrada son positivos. La dirección del movimiento la determina el tipo o la clasificación del registro, no el signo. |
| rounding | Redondeo a centavos, mitad hacia arriba (half-up), en cada cálculo mensual que produce un monto. |
| keys | Cada hoja declara su llave primaria. Las llaves foráneas se indican en la descripción de la columna. |

## 2. Hojas

| Hoja | Propósito | Llave primaria | Registros |
|---|---|---|---|
| README | Aviso de datos sintéticos, convenciones y diccionario resumido | — | — |
| Company | Identidad ficticia y parámetros generales del caso. | parameter | 14 |
| Startup_Expenses | Eventos de arranque anteriores a la apertura: inversiones, inventario inicial, gastos preoperativos, depósitos y fuentes de financiamiento. Es la fuente de la posición de apertura. | startup_item_id | 15 |
| Opening_Balance | Posición financiera de apertura al inicio de 2022-01, derivada de Startup_Expenses. Debe cuadrar: activo = pasivo + capital. | line_id | 14 |
| Categories | Categorías ficticias de producto. | category_id | 3 |
| Products | Productos ficticios con su categoría y unidad de medida. | product_id | 7 |
| Sales | Ventas mensuales por producto: unidades, precio neto, ventas netas, costo unitario estándar y costo de ventas. | period, product_id | 405 |
| Expense_Accounts | Catálogo compacto de gastos. El destino indica si el gasto se capitaliza en inventario (costo de conversión de planta) o es gasto de operación del periodo. | account_id | 13 |
| Expenses | Gastos mensuales por cuenta. Se pagan en el mismo mes en que se incurren (sin gastos acumulados por pagar). | period, account_id | 780 |
| Fixed_Assets | Población inicial de activos fijos (origen OPENING) y adquisiciones posteriores (origen ACQUISITION). Depreciación en línea recta. | asset_id | 9 |
| Debt | Préstamos bancarios con pagos mensuales nivelados (método francés). Los intereses se pagan en el mes en que se devengan. | loan_id | 2 |
| Working_Capital | Saldos de cierre mensuales de capital de trabajo (autoritativos) y compras de materiales a crédito (movimiento complementario). | period | 60 |
| Equity_Events | Aportaciones de capital, dividendos decretados y dividendos pagados. | event_id | 15 |
| Tax | Supuestos fiscales simplificados por ejercicio (ISR educativo). No es un modelo de la ley fiscal. | fiscal_year | 5 |
| Market_Assumptions | Supuestos sintéticos para el WACC. No son cotizaciones de mercado ni asesoría. | fiscal_year | 5 |
| TREMA_Assumptions | Supuestos sintéticos para la TREMA, independientes de las utilidades proyectadas de la empresa. | fiscal_year | 5 |
| Bank_Control | Control bancario mensual generado por una ruta independiente de cobros y pagos. Sirve para conciliar el efectivo calculado por la aplicación. | period | 60 |

## 3. Columnas

### Company

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `parameter` | text | sí | Nombre del parámetro. |
| `value` | text | sí | Valor del parámetro (texto; los números se leen según el parámetro). |
| `description` | text | sí | Significado del parámetro. |

### Startup_Expenses

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `startup_item_id` | text | sí | Identificador del evento de arranque (SU-###). |
| `period` | period | sí | Mes del evento; siempre anterior a 2022-01. |
| `description` | text | sí | Concepto del evento. |
| `classification` | enum | sí | Tratamiento contable: activo fijo capitalizable, inventario, gasto preoperativo (resultado acumulado), depósito en garantía, aportación de capital o disposición de préstamo. Valores: `FIXED_ASSET`, `INVENTORY`, `PREOPERATING_EXPENSE`, `DEPOSIT`, `EQUITY_CONTRIBUTION`, `LOAN_DRAWDOWN`. |
| `amount` | amount | sí | Monto total del evento (positivo). |
| `paid_amount` | amount | sí | Parte liquidada en efectivo antes de la apertura. Para fuentes de financiamiento es el efectivo recibido. |
| `unpaid_amount` | amount | sí | Parte pendiente de pago a la apertura (amount - paid_amount); se convierte en pasivo de apertura. |
| `related_id` | text | no | Llave foránea al registro relacionado: asset_id (Fixed_Assets), loan_id (Debt) o event_id (Equity_Events). |

### Opening_Balance

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `line_id` | text | sí | Identificador del renglón (OB-...). |
| `line_name` | text | sí | Nombre del renglón. |
| `section` | enum | sí | Sección del balance. Valores: `ASSET`, `LIABILITY`, `EQUITY`. |
| `classification` | enum | sí | Clasificación circulante / no circulante / capital. Valores: `CURRENT`, `NON_CURRENT`, `EQUITY`. |
| `amount` | amount_signed | sí | Saldo de apertura. Es el único campo con signo: un resultado acumulado deficitario o una cuenta complementaria se capturan negativos. |
| `derivation` | text | sí | Cómo se obtiene el saldo a partir de Startup_Expenses y las demás hojas. |

### Categories

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `category_id` | text | sí | Identificador de la categoría (CAT-...). |
| `category_name` | text | sí | Nombre de la categoría. |
| `description` | text | sí | Descripción. |

### Products

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `product_id` | text | sí | Identificador del producto (PRD-###). |
| `category_id` | text | sí | Llave foránea a Categories. |
| `product_name` | text | sí | Nombre genérico del producto. |
| `unit_of_measure` | text | sí | Unidad de venta. |
| `launch_period` | period | sí | Primer mes con ventas. Sales contiene un registro por mes desde este periodo. |

### Sales

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `period` | period | sí | Mes de la venta. |
| `product_id` | text | sí | Llave foránea a Products. |
| `units_sold` | integer | sí | Unidades vendidas (entero, no negativo). |
| `unit_price` | amount | sí | Precio unitario neto de descuentos, sin IVA. |
| `net_sales` | amount | sí | units_sold x unit_price. Ingreso del estado de resultados. |
| `unit_cost` | amount | sí | Costo unitario estándar de producción (materiales y costos de conversión absorbidos). |
| `cost_of_goods_sold` | amount | sí | units_sold x unit_cost. Costo de ventas del estado de resultados; sale del inventario. |

### Expense_Accounts

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `account_id` | text | sí | Identificador de la cuenta (EXP-###). |
| `account_name` | text | sí | Nombre de la cuenta. |
| `expense_group` | enum | sí | Agrupación para reporte. Valores: `MANUFACTURING_OVERHEAD`, `ADMINISTRATIVE`, `SELLING`, `OTHER_OPERATING`. |
| `cost_destination` | enum | sí | INVENTORY: costo de conversión que se agrega al inventario y llega a resultados a través del costo de ventas. OPERATING_EXPENSE: gasto de operación del mes. Valores: `INVENTORY`, `OPERATING_EXPENSE`. |
| `behaviour` | enum | sí | Comportamiento respecto del volumen de ventas. Valores: `FIXED`, `VARIABLE`, `SEMI_VARIABLE`. |
| `description` | text | sí | Contenido de la cuenta. Ninguna cuenta incluye depreciación, intereses ni impuestos a la utilidad. |

### Expenses

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `period` | period | sí | Mes del gasto. |
| `account_id` | text | sí | Llave foránea a Expense_Accounts. |
| `amount` | amount | sí | Monto del gasto (positivo). |

### Fixed_Assets

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `asset_id` | text | sí | Identificador del activo (FA-###). |
| `asset_name` | text | sí | Descripción genérica. |
| `asset_class` | enum | sí | Clase de activo. Valores: `MACHINERY`, `VEHICLES`, `FURNITURE_OFFICE`, `COMPUTER`, `LEASEHOLD_IMPROVEMENT`. |
| `origin` | enum | sí | OPENING: ya incluido en la apertura (no es inversión del horizonte). ACQUISITION: inversión de capital pagada en acquisition_period. Valores: `OPENING`, `ACQUISITION`. |
| `acquisition_period` | period | sí | Mes de adquisición y pago. |
| `depreciation_start_period` | period | sí | Primer mes con depreciación (mes de entrada en uso). |
| `cost` | amount | sí | Costo de adquisición capitalizado. |
| `residual_value` | amount | sí | Valor residual estimado. |
| `useful_life_months` | integer | sí | Vida útil en meses. |
| `depreciation_method` | enum | sí | Método de depreciación. Valores: `STRAIGHT_LINE`. |

### Debt

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `loan_id` | text | sí | Identificador del préstamo (L-###). |
| `lender_description` | text | sí | Descripción genérica del acreedor (ficticio). |
| `drawdown_period` | period | sí | Mes en que se recibe el principal; el saldo inicia al cierre de ese mes. |
| `principal` | amount | sí | Principal dispuesto. |
| `annual_interest_rate` | rate | sí | Tasa nominal anual; tasa mensual = tasa anual / 12. |
| `term_months` | integer | sí | Número de pagos mensuales. |
| `repayment_method` | enum | sí | Pago mensual constante de capital más intereses. Valores: `FRENCH_LEVEL_PAYMENT`. |
| `first_payment_period` | period | sí | Mes del primer pago (mes siguiente a la disposición). |
| `installment_amount` | amount | sí | Pago mensual contractual, redondeado a centavos. El último pago liquida el saldo remanente. |
| `balance_at_opening` | amount | sí | Saldo insoluto en la posición de apertura (0 si se dispone después). |

### Working_Capital

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `period` | period | sí | Mes. |
| `accounts_receivable_closing` | amount | sí | Saldo de cuentas por cobrar a clientes al cierre del mes (saldo sintético observado). |
| `inventory_closing` | amount | sí | Saldo de inventario al cierre del mes, a costo estándar (saldo sintético observado). |
| `accounts_payable_closing` | amount | sí | Saldo de proveedores de materiales al cierre del mes (saldo sintético observado). |
| `materials_purchases` | amount | sí | Compras de materiales a crédito del mes. Complementario: permite derivar pagos a proveedores y conciliar el inventario. |

### Equity_Events

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `event_id` | text | sí | Identificador del evento (EQ-###). |
| `period` | period | sí | Mes del evento. |
| `event_type` | enum | sí | Tipo de evento. El decreto reduce el capital y crea un dividendo por pagar; el pago lo liquida. Valores: `CAPITAL_CONTRIBUTION`, `DIVIDEND_DECLARED`, `DIVIDEND_PAYMENT`. |
| `amount` | amount | sí | Monto (positivo). |
| `related_event_id` | text | no | Para DIVIDEND_PAYMENT: event_id del decreto que liquida. |
| `description` | text | sí | Descripción del evento. |

### Tax

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `fiscal_year` | fiscal_year | sí | Ejercicio. |
| `income_tax_rate` | rate | sí | Tasa de ISR aplicada a la utilidad antes de impuestos (base fiscal = base contable, simplificación). |
| `payment_lag_months` | integer | sí | Meses entre el devengo y el pago del saldo por pagar. |
| `tax_loss_carryforward_at_opening` | amount | no | Solo en el primer ejercicio: pérdida fiscal acumulada disponible a la apertura (gastos preoperativos). |

### Market_Assumptions

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `fiscal_year` | fiscal_year | sí | Ejercicio al que aplican los supuestos. |
| `risk_free_rate` | rate | sí | Tasa libre de riesgo anual (sintética). |
| `equity_beta` | decimal | sí | Beta apalancada del capital (sintética). |
| `market_risk_premium` | rate | sí | Prima de riesgo de mercado anual (sintética). |
| `pre_tax_cost_of_debt` | rate | sí | Costo de la deuda antes de impuestos (sintético). |
| `tax_shield_rate` | rate | sí | Tasa de ISR usada solo para el escudo fiscal de la deuda. |
| `target_debt_weight` | rate | sí | Peso objetivo de la deuda en la estructura de capital. |
| `target_equity_weight` | rate | sí | Peso objetivo del capital; deuda + capital = 100 %. |

### TREMA_Assumptions

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `fiscal_year` | fiscal_year | sí | Ejercicio. |
| `real_required_return` | rate | sí | Rendimiento real mínimo exigido por los inversionistas (anual, sintético). |
| `expected_inflation` | rate | sí | Inflación anual esperada (sintética). |

### Bank_Control

| Columna | Tipo | Requerida | Descripción |
|---|---|---|---|
| `period` | period | sí | Mes. |
| `opening_bank_balance` | amount | sí | Saldo bancario inicial del mes. |
| `total_receipts` | amount | sí | Total de depósitos del mes. |
| `total_payments` | amount | sí | Total de retiros del mes. |
| `closing_bank_balance` | amount | sí | Saldo bancario final del mes. No hay partidas en tránsito: debe igualar el efectivo del balance. |

## 4. Representación autoritativa de cada hecho

| Hecho | Fuente autoritativa | Controles cruzados |
|---|---|---|
| Eventos previos a la apertura | `Startup_Expenses` | `Opening_Balance`, `Fixed_Assets` (origen OPENING), `Debt`, `Equity_Events` deben coincidir |
| Posición de apertura | `Opening_Balance` (derivada de `Startup_Expenses`) | Activo = pasivo + capital |
| Ingresos y costo de ventas | `Sales` | Sumas por producto y categoría = renglones del estado de resultados |
| Costos de conversión de planta | `Expenses` con destino INVENTORY | Entran al inventario; no son gasto de operación |
| Gastos de operación | `Expenses` con destino OPERATING_EXPENSE | No incluyen depreciación, intereses ni ISR |
| Saldos de cuentas por cobrar, inventario y proveedores | `Working_Capital` (saldos de cierre) | Roll-forward del inventario con compras, conversión y costo de ventas |
| Activos fijos y depreciación | `Fixed_Assets` | Costo de los activos OPENING = apertura |
| Deuda, intereses y amortizaciones | `Debt` (términos contractuales) | Saldo de apertura y porción circulante |
| Aportaciones y dividendos | `Equity_Events` | Pagos referidos a su decreto |
| Supuestos fiscales | `Tax` | — |
| Supuestos de WACC y TREMA | `Market_Assumptions`, `TREMA_Assumptions` | Pesos = 100 % |
| Efectivo observado | `Bank_Control` | Debe igualar el efectivo derivado por los estados financieros |

## 5. Cómo se generaron los datos

Las cifras salen de una simulación mensual con semilla fija. Los parámetros autoritativos son las constantes del generador; esta sección los resume.

- **Empresa.** Fabricante ficticio de muebles metálicos que arranca operaciones en 2022-01 tras un periodo preoperativo (2021-10 a 2021-12) financiado con aportaciones de 4,000,000.00 y un crédito de 3,000,000.00.
- **Productos.** 3 categorías y 7 productos. `PRD-302` se lanza en 2023-04 con una rampa de 3 meses.
- **Demanda.** Unidades = nivel base x crecimiento anual de la categoría x estacionalidad mensual x ruido log-normal (sigma 0.08). 2022 aplica una rampa de arranque (30% en enero hasta 100 % en noviembre). Eventos: la segunda línea aumenta 15 % la capacidad de Almacenamiento desde 2024-07; Mobiliario de oficina cae 10 % de 2025-05 a 2025-07; la Mesa de juntas pierde 15 % de demanda en 2026.
- **Precios y costos.** Precio y costo estándar fijos dentro de cada año y actualizados cada enero con índices propios (precio [1.0, 1.065, 1.115, 1.16, 1.2], costo [1.0, 1.095, 1.13, 1.165, 1.225]); en 2023 los costos suben más que los precios. Almacenamiento obtiene una eficiencia de costo de 3 % desde 2025.
- **Gastos.** Fijos con incremento anual, variables como porcentaje de ventas, aguinaldo en diciembre en las tres nóminas, servicio mayor de mantenimiento en julio, cierre contable en marzo, campaña de lanzamiento (2023-03 a 2023-05) y feria comercial cada septiembre. Todos se pagan en el mes.
- **Cobranza.** Proporción cobrada en el mes de la venta, al mes siguiente y a los dos meses: 35/55/10 % hasta 2024-06 y 30/52/18 % desde 2024-07 (plazos más largos). Sin cuentas incobrables.
- **Inventario.** Objetivo de cierre = 48 días del costo de ventas del mes siguiente (± 5%). Las compras de materiales son el movimiento que lleva el inventario a su objetivo: compras = objetivo − inventario inicial + costo de ventas − costos de conversión, con un mínimo de 25% del costo de ventas. El inventario de cierre cumple siempre: inicial + compras + conversión − costo de ventas.
- **Proveedores.** Las compras se pagan 35 % al mes siguiente y 65 % a los dos meses; el saldo de apertura se paga en 2022-01.
- **Activos fijos.** Línea recta mensual desde `depreciation_start_period`; el último mes absorbe el redondeo. Adquisiciones: vehículo de reparto (2023-03), segunda línea (2024-06), renovación de cómputo (2025-01). Sin bajas.
- **Deuda.** Pagos nivelados; interés mensual = saldo inicial del mes x tasa anual / 12, redondeado a centavos; el último pago liquida el saldo. L-001 vence en 2026-12; L-002 (2024-06) termina en 2027-06.
- **Capital.** Aportación adicional de 450,000.00 en 2024-06. Dividendos: en abril se decreta el 30 % de la utilidad neta del año anterior, sin exceder los resultados acumulados al cierre de ese año (primero se absorben las pérdidas), redondeado hacia abajo a 10,000; se paga 50 % en mayo y 50 % en septiembre. Sin reserva legal (simplificación).
- **ISR educativo.** Tasa 30 % sobre la utilidad antes de impuestos acumulada del ejercicio, menos la pérdida fiscal pendiente al inicio del ejercicio (360,000.00 de gastos preoperativos en 2022); el gasto mensual es la diferencia del impuesto acumulado. Cada mes se paga el saldo por pagar del mes anterior, si es positivo; un saldo negativo se presenta como ISR a favor y se compensa con el impuesto siguiente. Sin PTU, sin IVA, sin diferencias entre base fiscal y contable ni actualización por inflación.
- **Banco.** `Bank_Control` se construye sumando cobros (cobranza, créditos, aportaciones) y pagos (proveedores, gastos, intereses, amortizaciones, ISR, inversiones, dividendos). No hay partidas en tránsito.
- **Supuestos de WACC y TREMA.** Valores sintéticos por ejercicio, elegidos para ser plausibles en un escenario ficticio en pesos; no son cotizaciones ni pronósticos.

No hubo ajustes manuales de saldos: todas las cifras salen de las reglas anteriores.

## 6. Reproducción

Requisitos de mantenimiento (no de los participantes): Python 3.10 o posterior y `openpyxl`.

Desde `projects/financial_accounting/`:

```
python tools/generate_business_case.py
python tools/validate_business_case.py --check-reproducibility
python tools/make_negative_fixtures.py
```

Con los mismos parámetros el libro resultante es idéntico byte por byte (fechas de metadatos y del paquete fijas).

