# Financial Intelligence Studio — aplicación

Aplicación local, sin conexión y de solo lectura que analiza el libro sintético `Financial_Business_Case.xlsx`
(empresa ficticia de muebles metálicos, 2022-01 a 2026-12, MXN). Implementa la especificación
[P008-FIN-SPEC-001](../docs/P008-FIN-SPEC-001_functional_specification.md) con las fórmulas de
[`../knowledge/`](../knowledge/). Todos los datos son sintéticos; ninguna cifra se captura a mano: cada resultado se
deriva del libro cargado.

## 1. Ejecución

1. Abra `index.html` (en esta carpeta) con doble clic (o arrástrelo a la ventana del navegador). No requiere servidor, instalación,
   terminal ni conexión a internet.
2. Pulse **Cargar libro Excel** y seleccione `../data/Financial_Business_Case.xlsx`.
3. Si el libro supera la validación se muestra el dashboard del último ejercicio. Si no, se muestra un informe de
   rechazo con hoja, fila, campo y motivo; si ya había un caso válido cargado, se conserva.

El archivo nunca se modifica: se lee en memoria. Al recargar la página se pierde el estado y hay que volver a
seleccionar el libro (no hay persistencia, por diseño).

**Navegadores.** Requiere `DecompressionStream('deflate-raw')` para leer el XLSX: Edge o Chrome ≥ 113,
Firefox ≥ 113, Safari ≥ 16.4. Verificado con Microsoft Edge 158 (Chromium) abriendo `index.html` por `file://`.
Chrome usa el mismo motor; Firefox y Safari no se probaron (ver §5).

**Dependencias.** Ninguna de terceros: HTML, CSS y JavaScript propios; la descompresión usa la API nativa del
navegador. La política de seguridad de contenido (`index.html`) prohíbe conexiones de red y scripts externos.

## 2. Arquitectura

Scripts clásicos (no módulos ES, para que funcionen bajo `file://`) que publican un espacio de nombres `FIS`. La
dependencia es en un solo sentido: lectura → validación → cálculo → análisis → estado → presentación. Las capas de
lectura, validación, cálculo y análisis no usan el DOM y se ejecutan también en Node (pruebas).

| Capa | Archivo | Responsabilidad |
|---|---|---|
| Utilidades | `js/lib/decimal.js`, `js/lib/periods.js` | Dinero en centavos enteros; tasa × importe con racionales exactos y redondeo half-up; aritmética de periodos `AAAA-MM` |
| Lectura | `js/import/xlsx_reader.js` | ZIP (directorio central) + XML propio. Rechaza archivos que no son XLSX, cifrados/OLE, ZIP64, macros, vínculos externos, `DOCTYPE`, tamaños excesivos; detecta celdas con fórmula. No ejecuta contenido del libro |
| Contrato | `js/import/schema.js` | Copia literal de `../data/business_case_schema.json` (la prueba P01 verifica la igualdad) |
| Validación | `js/import/validator.js` | Contrato de datos DC: paquete, hojas, encabezados, tipos, obligatorios, llaves, referencias, horizonte, completitud, aritmética y reglas de negocio. Produce el caso normalizado e inmutable o un informe de rechazo |
| Cálculo | `js/domain/engine.js` | Modelo mensual de 60 meses, agregación anual, TREMA/WACC e invariantes I-01..I-19 e I-DIV. Única autoridad financiera |
| Análisis | `js/domain/analysis.js` | Selección de periodo, comparación, estados presentados, tablas por producto/categoría/cuenta, 16 razones, linaje de cada cifra |
| Orquestación | `js/app/pipeline.js` | Bytes → validación → cálculo → análisis; resultado aceptado o rechazado (lo usan la interfaz y las pruebas) |
| Estado | `js/app/state.js` | Almacén único: caso vigente, rechazo, vista, ejercicio, mes, categoría, pestaña |
| Presentación | `js/ui/format.js`, `js/ui/components.js`, `js/ui/views_*.js`, `js/app/main.js`, `css/styles.css` | Formato es-MX/MXN, componentes, nueve vistas, navegación, carga de archivo, diálogo de origen, accesibilidad |
| Pruebas | `tests/run_tests.js`, `tests/browser_check.js`, `tests/xlsx_variants.js` | Pruebas de Node y verificación en navegador real (§4) |

Un libro se acepta solo si pasan todos los controles de entrada **y** todos los invariantes financieros; un fallo en
cualquiera rechaza el libro completo. Nada se ajusta ni se rellena para forzar un cuadre.

## 3. Metodologías financieras

La autoridad de cada fórmula es su registro en `../knowledge/`; aquí solo se resume cómo se aplicó.

- **Moneda y redondeo.** Importes en centavos enteros. Tasa × importe con aritmética racional exacta y redondeo
  half-up a centavo. Las tasas se presentan con dos decimales y se calculan con precisión completa.
- **Periodos.** Flujos: suma de los meses del periodo. Saldos: cierre del último mes (anual = diciembre), nunca suma de
  meses. Comparación: ejercicio contra ejercicio anterior; mes contra el mismo mes del año anterior (desde 2023-01);
  en 2022 anual los saldos se comparan con la apertura y los flujos no tienen comparable (N/A).
- **Apertura.** `Opening_Balance` debe cuadrar y coincidir con los eventos de arranque (`Startup_Expenses`, deuda,
  aportaciones); la pérdida fiscal inicial = gastos preoperativos.
- **Estado de resultados.** Ventas y costo de ventas desde `Sales` (costo estándar); gastos de operación desde
  `Expenses` con destino `OPERATING_EXPENSE`; los costos de conversión (`INVENTORY`) se capitalizan en inventario y no
  son gasto del periodo. Depreciación en línea recta mensual sobre costo − valor residual (el último mes absorbe el
  redondeo). Intereses = saldo inicial × tasa anual ÷ 12.
- **Deuda.** Pago nivelado (método francés) con la cuota contractual de `Debt` y tasa mensual = tasa anual ÷ 12; el
  último pago liquida el saldo. Porción
  circulante = amortizaciones programadas de los 12 meses siguientes.
- **ISR educativo.** Tasa sobre la utilidad antes de impuestos acumulada del ejercicio menos la pérdida pendiente; el
  gasto del mes es la diferencia del impuesto acumulado; se paga el saldo positivo del mes anterior; un saldo negativo
  es ISR a favor.
- **Capital.** Aportaciones y dividendos desde `Equity_Events`; el decreto reduce resultados acumulados y crea
  dividendos por pagar; el pago los liquida. Traspaso anual del resultado del ejercicio en enero.
- **Capital de trabajo.** Cuentas por cobrar, inventario y proveedores de cierre provienen de `Working_Capital`
  (autoritativos); cobros y pagos se derivan de sus variaciones.
- **Flujo de efectivo.** Método indirecto. El efectivo del balance es el derivado; `Bank_Control` es solo un control
  independiente: cada mes se concilian saldo final, cobros y pagos por el método directo (I-13).
- **Razones (16).** Liquidez, endeudamiento y cobertura, rentabilidad, actividad y capital de trabajo, con año comercial
  de 360 días (30 por mes) y promedios (inicial + final) ÷ 2. En vista mensual las razones flujo/saldo se anualizan ×12
  y así se rotula. Denominador cero o no positivo cuando la razón exige base positiva → N/A con su motivo.
- **TREMA** = (1 + r)(1 + f) − 1 con los supuestos de `TREMA_Assumptions`.
- **WACC** = wE·Ke + wD·Kd·(1 − T), con Ke = Rf + β·PRM y pesos objetivo de `Market_Assumptions` (deben sumar 100 %).
  TREMA y WACC se calculan por separado y no se comparan con el ROE.
- **Trazabilidad.** El botón ⓘ junto a una cifra abre su regla, su autoridad en `../knowledge/`, sus componentes y los
  registros del libro que la originan (hoja y fila).

## 4. Validación

Ejecutada sobre el libro del caso (`../data/Financial_Business_Case.xlsx`, sin modificar; la prueba N18 compara su
SHA-256 antes y después).

```text
node app/tests/run_tests.js
node app/tests/browser_check.js --browser "<ruta del ejecutable de Edge o Chrome>"
```

Ambos usan solo Node (≥ 22 para el segundo) y no instalan nada. Los libros negativos se construyen en memoria (o en
un directorio temporal que se elimina) a partir del libro del caso.

**Resultado de la última ejecución:** `run_tests.js` 32/32 PASS; `browser_check.js` 16/16 PASS (Edge 158, `file://`).

| Obligación | Estado | Evidencia |
|---|---|---|
| V01 Arranque real sin conexión | PASS | `index.html` abierto por `file://` en Edge sin servidor; libro elegido con el `<input type="file">` real; 0 excepciones, 0 errores/advertencias de consola, 0 solicitudes fuera de `file://` (B01, B15, B16). Sin dependencias de terceros |
| V02 Carga, contrato y rechazo | PASS (parcial) | 11 controles DC en PASS con el libro del caso (P02). 17 variantes negativas propias rechazadas en el control y la etapa esperados: archivo no XLSX, ZIP truncado, extensión, fórmula, hoja y columna ausentes, llave duplicada, llave foránea, periodo inválido, tres decimales, vacío obligatorio, mes faltante, pesos WACC, horizonte, aritmética de ventas, apertura descuadrada, control bancario alterado (N01–N17). En navegador: rechazo sin caso previo, rechazo con caso previo que lo conserva junto con el periodo, y reemplazo válido (B02–B03, B08–B10). **NOT EXECUTED:** los 8 libros negativos oficiales del ejercicio (reservados para la evaluación) |
| V03 Estados contra referencia | PASS (parcial) | 20 invariantes en PASS; recomputación independiente en los 60 meses: A = P + C, encadenamiento y movimiento de efectivo, ventas/costo/gastos = Σ filas, capital de trabajo, conciliación bancaria al centavo (P03, P06); agregación anual (P07); determinismo (P04). **NOT EXECUTED:** comparación renglón por renglón con la referencia congelada independiente (la conserva el evaluador) |
| V04 Periodos y razones | PASS (parcial) | Matriz de 65 periodos (60 meses + 5 ejercicios): 16 razones finitas o N/A con motivo (P10); reglas de comparación (P09); casos límite de denominador sobre un modelo alterado en memoria: 12 razones en N/A con motivo (P14); totales por producto/categoría/cuenta = estado de resultados (P06, I-15, I-16). **NOT EXECUTED:** contraste con valores de referencia independientes |
| V05 TREMA y WACC | PASS | Recalculados para los cinco ejercicios desde los supuestos con las fórmulas de `../knowledge/` (P08); sin valores fijos en el código |
| V06 Ejercicio en navegador | PASS (parcial) | Nueve vistas × cinco periodos con los selectores reales sin FAIL, tokens inválidos ni desbordes (B05); persistencia del periodo (B06); filtro local de categoría (B07); teclado, foco y diálogo de origen (B11–B12); pestañas F09 (B13); 390 px sin desborde de página (B14); vistas × 65 periodos generadas sin `NaN`/`undefined` (P11). Capturas revisadas a 1280 px y 390 px. **NOT EXECUTED:** zoom 125 %, lector de pantalla, Firefox y Safari |
| V07 Revisión de fuente | PASS (autorrevisión) | Separación de capas verificable: análisis y cálculo se ejecutan en Node sin DOM; una sola autoridad financiera (`engine.js`); determinismo (P04); no se usaron cifras del mockup ni resultados esperados (no se abrió el mockup original). **NOT EXECUTED:** revisión independiente |
| V08 Aceptación del Owner | NOT EXECUTED | Pendiente de decisión del Owner |

## 5. Supuestos, limitaciones y hallazgos

- **Alcance.** Sin pronósticos, ARIMA, VPN/TIR, escenarios, edición de supuestos, multiempresa, autenticación ni nube.
- **Horizonte fijo.** Se exige 2022-01..2026-12 (DC-HORIZON), según el contrato del caso.
- **Tolerancia de cuota.** `installment_amount` se acepta si difiere en ±1 centavo del pago nivelado recalculado
  (redondeo). El calendario aplica la cuota contractual del libro; el último pago liquida el saldo y se verifica que la
  suma de amortizaciones sea exactamente el principal (I-07).
- **Columnas adicionales** en una hoja generan advertencia, no rechazo. La hoja `README` del libro es opcional.
- **Periodos** capturados como fecha de Excel se normalizan a `AAAA-MM`.
- **Días de cobro y de pago** son aproximaciones (base: ventas netas totales y costo de ventas), rotuladas como tales.
- **Navegadores no verificados:** Firefox, Safari y versiones anteriores a las indicadas en §1.
- **Hallazgo para el Owner (datos, no código).** El diccionario de datos describe el decreto de dividendos como el
  30 % de la utilidad neta del año anterior; los decretos del libro corresponden aproximadamente al 50 %, limitados
  por los resultados acumulados. No afecta los cálculos (los dividendos son insumos del libro) y no se modificó el
  diccionario generado.
