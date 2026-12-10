# Libros de prueba negativos

**Datos ficticios.** Cada libro es una copia del caso sintético `projects/financial_accounting/data/Financial_Business_Case.xlsx`
con **un defecto deliberado**. Una implementación correcta debe rechazar cada uno con un mensaje que identifique el
problema. No se usan como datos válidos.

Se regeneran con `python tools/make_negative_fixtures.py` (desde `projects/financial_accounting/`) después de
regenerar el caso válido.

| Libro | Defecto | Invariante afectado | Detección esperada |
|---|---|---|---|
| `NF-01_invalid_period.xlsx` | Un registro de ventas con periodo `2023-13` | Periodos válidos y consecutivos | Validador de entrada (V01, V03, V05) |
| `NF-02_missing_period.xlsx` | Falta el mes 2024-03 en `Working_Capital` | 60 meses y cinco ejercicios completos | Validador de entrada (V01, V02) |
| `NF-03_unknown_product.xlsx` | Ventas con un producto inexistente `PRD-999` | Llaves foráneas | Validador de entrada (V04) |
| `NF-04_unbalanced_opening.xlsx` | Efectivo de apertura aumentado 50,000.00 sin contrapartida | I-01, I-02 | Validador de entrada (V06); además, la ecuación contable falla en todos los meses |
| `NF-05_bank_control_break.xlsx` | Un saldo bancario final alterado en 2023-06 | Aritmética del control bancario | Validador de entrada (V15a) y conciliación de efectivo |
| `NF-06_bank_reconciliation_mismatch.xlsx` | Depósito no explicado de 125,000.00 en 2025-02, arrastrado de forma consistente en el banco | I-13 | **Solo** la conciliación entre el efectivo derivado y el control bancario; el validador de entrada lo acepta |
| `NF-07_wacc_weights.xlsx` | Pesos del WACC 2024 que suman 95 % | I-17 | Validador de entrada (V20) |
| `NF-08_formula_cell.xlsx` | Una celda de gastos con fórmula | Datos de entrada sin fórmulas | Validador de entrada (V03, V23) |

`NF-06` es intencional: muestra que un control de entrada no sustituye la conciliación de los estados derivados.
