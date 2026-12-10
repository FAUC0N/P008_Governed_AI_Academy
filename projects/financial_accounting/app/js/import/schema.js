/*
 * Financial Intelligence Studio — embedded input schema.
 * Derived copy of data/business_case_schema.json (schema 1.0.0), embedded because
 * browsers cannot read local JSON files from a page opened with file://.
 * Do not edit by hand: tests/run_tests.js fails if it diverges from the canonical schema.
 */
(function (root) {
  'use strict';
  const FIS = (root.FIS = root.FIS || {});
  FIS.schema = {
    "schema_version": "1.0.0",
    "workbook": "Financial_Business_Case.xlsx",
    "synthetic": true,
    "description": "Contrato de entrada del caso de negocio sintético. Todos los datos son ficticios y fueron generados para enseñar; no representan a ninguna empresa real.",
    "conventions": {
      "period": "Texto 'AAAA-MM'. El horizonte de reporte es 2022-01 a 2026-12 (60 meses). Los periodos anteriores a 2022-01 solo aparecen en eventos de arranque y describen la posición de apertura.",
      "fiscal_year": "Año calendario (enero a diciembre). Entero de cuatro dígitos.",
      "amount": "MXN con dos decimales. Los montos se capturan como valores, nunca como fórmulas. La validación compara centavos enteros.",
      "rate": "Fracción decimal (0.30 = 30 %). Tasas anuales efectivas salvo que la columna indique otra cosa.",
      "sign": "Todos los montos de entrada son positivos. La dirección del movimiento la determina el tipo o la clasificación del registro, no el signo.",
      "rounding": "Redondeo a centavos, mitad hacia arriba (half-up), en cada cálculo mensual que produce un monto.",
      "keys": "Cada hoja declara su llave primaria. Las llaves foráneas se indican en la descripción de la columna."
    },
    "sheets": [
      {
        "name": "Company",
        "purpose": "Identidad ficticia y parámetros generales del caso.",
        "primary_key": [
          "parameter"
        ],
        "columns": [
          {
            "name": "parameter",
            "type": "text",
            "required": true,
            "description": "Nombre del parámetro."
          },
          {
            "name": "value",
            "type": "text",
            "required": true,
            "description": "Valor del parámetro (texto; los números se leen según el parámetro)."
          },
          {
            "name": "description",
            "type": "text",
            "required": true,
            "description": "Significado del parámetro."
          }
        ]
      },
      {
        "name": "Startup_Expenses",
        "purpose": "Eventos de arranque anteriores a la apertura: inversiones, inventario inicial, gastos preoperativos, depósitos y fuentes de financiamiento. Es la fuente de la posición de apertura.",
        "primary_key": [
          "startup_item_id"
        ],
        "columns": [
          {
            "name": "startup_item_id",
            "type": "text",
            "required": true,
            "description": "Identificador del evento de arranque (SU-###)."
          },
          {
            "name": "period",
            "type": "period",
            "required": true,
            "description": "Mes del evento; siempre anterior a 2022-01."
          },
          {
            "name": "description",
            "type": "text",
            "required": true,
            "description": "Concepto del evento."
          },
          {
            "name": "classification",
            "type": "enum",
            "required": true,
            "values": [
              "FIXED_ASSET",
              "INVENTORY",
              "PREOPERATING_EXPENSE",
              "DEPOSIT",
              "EQUITY_CONTRIBUTION",
              "LOAN_DRAWDOWN"
            ],
            "description": "Tratamiento contable: activo fijo capitalizable, inventario, gasto preoperativo (resultado acumulado), depósito en garantía, aportación de capital o disposición de préstamo."
          },
          {
            "name": "amount",
            "type": "amount",
            "required": true,
            "description": "Monto total del evento (positivo)."
          },
          {
            "name": "paid_amount",
            "type": "amount",
            "required": true,
            "description": "Parte liquidada en efectivo antes de la apertura. Para fuentes de financiamiento es el efectivo recibido."
          },
          {
            "name": "unpaid_amount",
            "type": "amount",
            "required": true,
            "description": "Parte pendiente de pago a la apertura (amount - paid_amount); se convierte en pasivo de apertura."
          },
          {
            "name": "related_id",
            "type": "text",
            "required": false,
            "description": "Llave foránea al registro relacionado: asset_id (Fixed_Assets), loan_id (Debt) o event_id (Equity_Events)."
          }
        ]
      },
      {
        "name": "Opening_Balance",
        "purpose": "Posición financiera de apertura al inicio de 2022-01, derivada de Startup_Expenses. Debe cuadrar: activo = pasivo + capital.",
        "primary_key": [
          "line_id"
        ],
        "columns": [
          {
            "name": "line_id",
            "type": "text",
            "required": true,
            "description": "Identificador del renglón (OB-...)."
          },
          {
            "name": "line_name",
            "type": "text",
            "required": true,
            "description": "Nombre del renglón."
          },
          {
            "name": "section",
            "type": "enum",
            "required": true,
            "values": [
              "ASSET",
              "LIABILITY",
              "EQUITY"
            ],
            "description": "Sección del balance."
          },
          {
            "name": "classification",
            "type": "enum",
            "required": true,
            "values": [
              "CURRENT",
              "NON_CURRENT",
              "EQUITY"
            ],
            "description": "Clasificación circulante / no circulante / capital."
          },
          {
            "name": "amount",
            "type": "amount_signed",
            "required": true,
            "description": "Saldo de apertura. Es el único campo con signo: un resultado acumulado deficitario o una cuenta complementaria se capturan negativos."
          },
          {
            "name": "derivation",
            "type": "text",
            "required": true,
            "description": "Cómo se obtiene el saldo a partir de Startup_Expenses y las demás hojas."
          }
        ]
      },
      {
        "name": "Categories",
        "purpose": "Categorías ficticias de producto.",
        "primary_key": [
          "category_id"
        ],
        "columns": [
          {
            "name": "category_id",
            "type": "text",
            "required": true,
            "description": "Identificador de la categoría (CAT-...)."
          },
          {
            "name": "category_name",
            "type": "text",
            "required": true,
            "description": "Nombre de la categoría."
          },
          {
            "name": "description",
            "type": "text",
            "required": true,
            "description": "Descripción."
          }
        ]
      },
      {
        "name": "Products",
        "purpose": "Productos ficticios con su categoría y unidad de medida.",
        "primary_key": [
          "product_id"
        ],
        "columns": [
          {
            "name": "product_id",
            "type": "text",
            "required": true,
            "description": "Identificador del producto (PRD-###)."
          },
          {
            "name": "category_id",
            "type": "text",
            "required": true,
            "description": "Llave foránea a Categories."
          },
          {
            "name": "product_name",
            "type": "text",
            "required": true,
            "description": "Nombre genérico del producto."
          },
          {
            "name": "unit_of_measure",
            "type": "text",
            "required": true,
            "description": "Unidad de venta."
          },
          {
            "name": "launch_period",
            "type": "period",
            "required": true,
            "description": "Primer mes con ventas. Sales contiene un registro por mes desde este periodo."
          }
        ]
      },
      {
        "name": "Sales",
        "purpose": "Ventas mensuales por producto: unidades, precio neto, ventas netas, costo unitario estándar y costo de ventas.",
        "primary_key": [
          "period",
          "product_id"
        ],
        "columns": [
          {
            "name": "period",
            "type": "period",
            "required": true,
            "description": "Mes de la venta."
          },
          {
            "name": "product_id",
            "type": "text",
            "required": true,
            "description": "Llave foránea a Products."
          },
          {
            "name": "units_sold",
            "type": "integer",
            "required": true,
            "description": "Unidades vendidas (entero, no negativo)."
          },
          {
            "name": "unit_price",
            "type": "amount",
            "required": true,
            "description": "Precio unitario neto de descuentos, sin IVA."
          },
          {
            "name": "net_sales",
            "type": "amount",
            "required": true,
            "description": "units_sold x unit_price. Ingreso del estado de resultados."
          },
          {
            "name": "unit_cost",
            "type": "amount",
            "required": true,
            "description": "Costo unitario estándar de producción (materiales y costos de conversión absorbidos)."
          },
          {
            "name": "cost_of_goods_sold",
            "type": "amount",
            "required": true,
            "description": "units_sold x unit_cost. Costo de ventas del estado de resultados; sale del inventario."
          }
        ]
      },
      {
        "name": "Expense_Accounts",
        "purpose": "Catálogo compacto de gastos. El destino indica si el gasto se capitaliza en inventario (costo de conversión de planta) o es gasto de operación del periodo.",
        "primary_key": [
          "account_id"
        ],
        "columns": [
          {
            "name": "account_id",
            "type": "text",
            "required": true,
            "description": "Identificador de la cuenta (EXP-###)."
          },
          {
            "name": "account_name",
            "type": "text",
            "required": true,
            "description": "Nombre de la cuenta."
          },
          {
            "name": "expense_group",
            "type": "enum",
            "required": true,
            "values": [
              "MANUFACTURING_OVERHEAD",
              "ADMINISTRATIVE",
              "SELLING",
              "OTHER_OPERATING"
            ],
            "description": "Agrupación para reporte."
          },
          {
            "name": "cost_destination",
            "type": "enum",
            "required": true,
            "values": [
              "INVENTORY",
              "OPERATING_EXPENSE"
            ],
            "description": "INVENTORY: costo de conversión que se agrega al inventario y llega a resultados a través del costo de ventas. OPERATING_EXPENSE: gasto de operación del mes."
          },
          {
            "name": "behaviour",
            "type": "enum",
            "required": true,
            "values": [
              "FIXED",
              "VARIABLE",
              "SEMI_VARIABLE"
            ],
            "description": "Comportamiento respecto del volumen de ventas."
          },
          {
            "name": "description",
            "type": "text",
            "required": true,
            "description": "Contenido de la cuenta. Ninguna cuenta incluye depreciación, intereses ni impuestos a la utilidad."
          }
        ]
      },
      {
        "name": "Expenses",
        "purpose": "Gastos mensuales por cuenta. Se pagan en el mismo mes en que se incurren (sin gastos acumulados por pagar).",
        "primary_key": [
          "period",
          "account_id"
        ],
        "columns": [
          {
            "name": "period",
            "type": "period",
            "required": true,
            "description": "Mes del gasto."
          },
          {
            "name": "account_id",
            "type": "text",
            "required": true,
            "description": "Llave foránea a Expense_Accounts."
          },
          {
            "name": "amount",
            "type": "amount",
            "required": true,
            "description": "Monto del gasto (positivo)."
          }
        ]
      },
      {
        "name": "Fixed_Assets",
        "purpose": "Población inicial de activos fijos (origen OPENING) y adquisiciones posteriores (origen ACQUISITION). Depreciación en línea recta.",
        "primary_key": [
          "asset_id"
        ],
        "columns": [
          {
            "name": "asset_id",
            "type": "text",
            "required": true,
            "description": "Identificador del activo (FA-###)."
          },
          {
            "name": "asset_name",
            "type": "text",
            "required": true,
            "description": "Descripción genérica."
          },
          {
            "name": "asset_class",
            "type": "enum",
            "required": true,
            "values": [
              "MACHINERY",
              "VEHICLES",
              "FURNITURE_OFFICE",
              "COMPUTER",
              "LEASEHOLD_IMPROVEMENT"
            ],
            "description": "Clase de activo."
          },
          {
            "name": "origin",
            "type": "enum",
            "required": true,
            "values": [
              "OPENING",
              "ACQUISITION"
            ],
            "description": "OPENING: ya incluido en la apertura (no es inversión del horizonte). ACQUISITION: inversión de capital pagada en acquisition_period."
          },
          {
            "name": "acquisition_period",
            "type": "period",
            "required": true,
            "description": "Mes de adquisición y pago."
          },
          {
            "name": "depreciation_start_period",
            "type": "period",
            "required": true,
            "description": "Primer mes con depreciación (mes de entrada en uso)."
          },
          {
            "name": "cost",
            "type": "amount",
            "required": true,
            "description": "Costo de adquisición capitalizado."
          },
          {
            "name": "residual_value",
            "type": "amount",
            "required": true,
            "description": "Valor residual estimado."
          },
          {
            "name": "useful_life_months",
            "type": "integer",
            "required": true,
            "description": "Vida útil en meses."
          },
          {
            "name": "depreciation_method",
            "type": "enum",
            "required": true,
            "values": [
              "STRAIGHT_LINE"
            ],
            "description": "Método de depreciación."
          }
        ]
      },
      {
        "name": "Debt",
        "purpose": "Préstamos bancarios con pagos mensuales nivelados (método francés). Los intereses se pagan en el mes en que se devengan.",
        "primary_key": [
          "loan_id"
        ],
        "columns": [
          {
            "name": "loan_id",
            "type": "text",
            "required": true,
            "description": "Identificador del préstamo (L-###)."
          },
          {
            "name": "lender_description",
            "type": "text",
            "required": true,
            "description": "Descripción genérica del acreedor (ficticio)."
          },
          {
            "name": "drawdown_period",
            "type": "period",
            "required": true,
            "description": "Mes en que se recibe el principal; el saldo inicia al cierre de ese mes."
          },
          {
            "name": "principal",
            "type": "amount",
            "required": true,
            "description": "Principal dispuesto."
          },
          {
            "name": "annual_interest_rate",
            "type": "rate",
            "required": true,
            "description": "Tasa nominal anual; tasa mensual = tasa anual / 12."
          },
          {
            "name": "term_months",
            "type": "integer",
            "required": true,
            "description": "Número de pagos mensuales."
          },
          {
            "name": "repayment_method",
            "type": "enum",
            "required": true,
            "values": [
              "FRENCH_LEVEL_PAYMENT"
            ],
            "description": "Pago mensual constante de capital más intereses."
          },
          {
            "name": "first_payment_period",
            "type": "period",
            "required": true,
            "description": "Mes del primer pago (mes siguiente a la disposición)."
          },
          {
            "name": "installment_amount",
            "type": "amount",
            "required": true,
            "description": "Pago mensual contractual, redondeado a centavos. El último pago liquida el saldo remanente."
          },
          {
            "name": "balance_at_opening",
            "type": "amount",
            "required": true,
            "description": "Saldo insoluto en la posición de apertura (0 si se dispone después)."
          }
        ]
      },
      {
        "name": "Working_Capital",
        "purpose": "Saldos de cierre mensuales de capital de trabajo (autoritativos) y compras de materiales a crédito (movimiento complementario).",
        "primary_key": [
          "period"
        ],
        "columns": [
          {
            "name": "period",
            "type": "period",
            "required": true,
            "description": "Mes."
          },
          {
            "name": "accounts_receivable_closing",
            "type": "amount",
            "required": true,
            "description": "Saldo de cuentas por cobrar a clientes al cierre del mes (saldo sintético observado)."
          },
          {
            "name": "inventory_closing",
            "type": "amount",
            "required": true,
            "description": "Saldo de inventario al cierre del mes, a costo estándar (saldo sintético observado)."
          },
          {
            "name": "accounts_payable_closing",
            "type": "amount",
            "required": true,
            "description": "Saldo de proveedores de materiales al cierre del mes (saldo sintético observado)."
          },
          {
            "name": "materials_purchases",
            "type": "amount",
            "required": true,
            "description": "Compras de materiales a crédito del mes. Complementario: permite derivar pagos a proveedores y conciliar el inventario."
          }
        ]
      },
      {
        "name": "Equity_Events",
        "purpose": "Aportaciones de capital, dividendos decretados y dividendos pagados.",
        "primary_key": [
          "event_id"
        ],
        "columns": [
          {
            "name": "event_id",
            "type": "text",
            "required": true,
            "description": "Identificador del evento (EQ-###)."
          },
          {
            "name": "period",
            "type": "period",
            "required": true,
            "description": "Mes del evento."
          },
          {
            "name": "event_type",
            "type": "enum",
            "required": true,
            "values": [
              "CAPITAL_CONTRIBUTION",
              "DIVIDEND_DECLARED",
              "DIVIDEND_PAYMENT"
            ],
            "description": "Tipo de evento. El decreto reduce el capital y crea un dividendo por pagar; el pago lo liquida."
          },
          {
            "name": "amount",
            "type": "amount",
            "required": true,
            "description": "Monto (positivo)."
          },
          {
            "name": "related_event_id",
            "type": "text",
            "required": false,
            "description": "Para DIVIDEND_PAYMENT: event_id del decreto que liquida."
          },
          {
            "name": "description",
            "type": "text",
            "required": true,
            "description": "Descripción del evento."
          }
        ]
      },
      {
        "name": "Tax",
        "purpose": "Supuestos fiscales simplificados por ejercicio (ISR educativo). No es un modelo de la ley fiscal.",
        "primary_key": [
          "fiscal_year"
        ],
        "columns": [
          {
            "name": "fiscal_year",
            "type": "fiscal_year",
            "required": true,
            "description": "Ejercicio."
          },
          {
            "name": "income_tax_rate",
            "type": "rate",
            "required": true,
            "description": "Tasa de ISR aplicada a la utilidad antes de impuestos (base fiscal = base contable, simplificación)."
          },
          {
            "name": "payment_lag_months",
            "type": "integer",
            "required": true,
            "description": "Meses entre el devengo y el pago del saldo por pagar."
          },
          {
            "name": "tax_loss_carryforward_at_opening",
            "type": "amount",
            "required": false,
            "description": "Solo en el primer ejercicio: pérdida fiscal acumulada disponible a la apertura (gastos preoperativos)."
          }
        ]
      },
      {
        "name": "Market_Assumptions",
        "purpose": "Supuestos sintéticos para el WACC. No son cotizaciones de mercado ni asesoría.",
        "primary_key": [
          "fiscal_year"
        ],
        "columns": [
          {
            "name": "fiscal_year",
            "type": "fiscal_year",
            "required": true,
            "description": "Ejercicio al que aplican los supuestos."
          },
          {
            "name": "risk_free_rate",
            "type": "rate",
            "required": true,
            "description": "Tasa libre de riesgo anual (sintética)."
          },
          {
            "name": "equity_beta",
            "type": "decimal",
            "required": true,
            "description": "Beta apalancada del capital (sintética)."
          },
          {
            "name": "market_risk_premium",
            "type": "rate",
            "required": true,
            "description": "Prima de riesgo de mercado anual (sintética)."
          },
          {
            "name": "pre_tax_cost_of_debt",
            "type": "rate",
            "required": true,
            "description": "Costo de la deuda antes de impuestos (sintético)."
          },
          {
            "name": "tax_shield_rate",
            "type": "rate",
            "required": true,
            "description": "Tasa de ISR usada solo para el escudo fiscal de la deuda."
          },
          {
            "name": "target_debt_weight",
            "type": "rate",
            "required": true,
            "description": "Peso objetivo de la deuda en la estructura de capital."
          },
          {
            "name": "target_equity_weight",
            "type": "rate",
            "required": true,
            "description": "Peso objetivo del capital; deuda + capital = 100 %."
          }
        ]
      },
      {
        "name": "TREMA_Assumptions",
        "purpose": "Supuestos sintéticos para la TREMA, independientes de las utilidades proyectadas de la empresa.",
        "primary_key": [
          "fiscal_year"
        ],
        "columns": [
          {
            "name": "fiscal_year",
            "type": "fiscal_year",
            "required": true,
            "description": "Ejercicio."
          },
          {
            "name": "real_required_return",
            "type": "rate",
            "required": true,
            "description": "Rendimiento real mínimo exigido por los inversionistas (anual, sintético)."
          },
          {
            "name": "expected_inflation",
            "type": "rate",
            "required": true,
            "description": "Inflación anual esperada (sintética)."
          }
        ]
      },
      {
        "name": "Bank_Control",
        "purpose": "Control bancario mensual generado por una ruta independiente de cobros y pagos. Sirve para conciliar el efectivo calculado por la aplicación.",
        "primary_key": [
          "period"
        ],
        "columns": [
          {
            "name": "period",
            "type": "period",
            "required": true,
            "description": "Mes."
          },
          {
            "name": "opening_bank_balance",
            "type": "amount",
            "required": true,
            "description": "Saldo bancario inicial del mes."
          },
          {
            "name": "total_receipts",
            "type": "amount",
            "required": true,
            "description": "Total de depósitos del mes."
          },
          {
            "name": "total_payments",
            "type": "amount",
            "required": true,
            "description": "Total de retiros del mes."
          },
          {
            "name": "closing_bank_balance",
            "type": "amount",
            "required": true,
            "description": "Saldo bancario final del mes. No hay partidas en tránsito: debe igualar el efectivo del balance."
          }
        ]
      }
    ]
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
