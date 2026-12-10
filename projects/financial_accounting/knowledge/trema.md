# TREMA — Tasa de Rendimiento Mínima Aceptable

| Campo | Valor |
|---|---|
| Ámbito | Ejercicio *Sistema de contabilidad financiera* (nivel 2) |
| Estado | Método adoptado para el taller (Owner, P008-FINANCE-001); clasificación de tasas y ejemplo corregidos en P008-FINANCE-002 sin cambio de método; aceptado por el Owner (P008-BASELINE-001, 2026-12-10) |
| Autoridad | Fuente única de la fórmula de TREMA del ejercicio |
| Fuentes | [Índice documental](../docs/documentary_index.md): M01 cap. IV §4.1.1–4.1.2; M02 (contraste, no adoptado) |

## 1. Significado

La TREMA (también TMAR) es el **rendimiento mínimo que los inversionistas exigen** para aceptar invertir en un
proyecto o en la empresa. Es una **tasa de corte** (*hurdle rate*) fijada antes de evaluar: compensa el valor del
dinero, la inflación esperada y el riesgo que asumen los inversionistas.

La TREMA **no** es:

- una medida de rentabilidad contable histórica (no es ROE, ROA ni margen);
- una cifra calculada con las utilidades proyectadas de la propia empresa;
- el costo promedio de financiamiento (eso es el WACC, registro [wacc.md](wacc.md)).

## 2. Fórmula adoptada

```
TREMA = (1 + rendimiento_real_exigido) × (1 + inflación_esperada) − 1
      = rendimiento_real_exigido + inflación_esperada + rendimiento_real_exigido × inflación_esperada
```

| Entrada | Columna en `TREMA_Assumptions` | Naturaleza |
|---|---|---|
| Rendimiento real exigido | `real_required_return` | Supuesto sintético anual: premio real por riesgo que exigen los inversionistas |
| Inflación esperada | `expected_inflation` | Supuesto sintético anual |

La composición multiplicativa (efecto Fisher) es la forma que usa M01, donde el premio se denota *i* y la inflación
*f*: TMAR = i + f + i·f. El término cruzado evita subestimar la tasa nominal cuando la inflación es relevante.

## 3. Convenciones de tasa

| Tasa | Clasificación |
|---|---|
| `real_required_return` | Tasa **real** anual efectiva: rendimiento exigido por encima de la inflación |
| `expected_inflation` | Supuesto de **inflación** anual esperada (tasa anual de variación de precios) |
| TREMA resultante | Tasa **nominal** anual efectiva, en pesos corrientes (incluye la inflación) |

- La fórmula de la sección 2 convierte una tasa real en una nominal; por eso las entradas no se suman sin el término
  cruzado.
- Equivalente mensual por capitalización efectiva, cuando se necesite: `(1 + TREMA) ^ (1/12) − 1`. Dividir entre 12
  no es equivalente.
- Esta conversión efectiva no es la convención de los contratos de deuda: la tasa de `Debt.annual_interest_rate` es
  nominal anual con tasa mensual = tasa anual ÷ 12 ([financial_statements_and_periods.md](financial_statements_and_periods.md),
  sección 2.3). No se mezclan ambas convenciones.
- Una TREMA por ejercicio, según su fila de `TREMA_Assumptions`. No se promedian años. En una vista mensual se
  presenta la tasa anual del ejercicio, etiquetada como anual.
- Se informa en porcentaje con dos decimales; internamente se conserva la precisión completa.

Ejemplo ilustrativo: rendimiento real 12 % e inflación 5.5 % dan 1.12 × 1.055 − 1 = 0.1816 = 18.16 % nominal anual
efectiva. Su equivalente mensual es 1.1816 ^ (1/12) − 1 = 0.0140029… ≈ 1.40 % mensual efectiva (no 18.16 % ÷ 12 =
1.513 %).

## 4. Aplicabilidad

- Sirve para comparar el rendimiento esperado de una inversión contra la exigencia de los inversionistas y para
  presentarla junto al WACC en el tablero.
- La evaluación de proyectos (VPN, TIR, sensibilidad) queda **fuera del alcance** del taller.
- Debe usarse con flujos del mismo tipo: tasa nominal con flujos nominales.

## 5. TREMA y WACC

Son conceptos distintos y se presentan por separado:

| | TREMA | WACC |
|---|---|---|
| Pregunta | ¿Cuánto exigen como mínimo los inversionistas? | ¿Cuánto cuesta en promedio financiar la empresa? |
| Base | Rendimiento real exigido e inflación esperada | Costo del capital, costo de la deuda después de impuestos y pesos objetivo |
| Uso habitual | Tasa de corte para aceptar inversiones | Costo de oportunidad del financiamiento |

No existe una desigualdad obligatoria entre TREMA y WACC. Cualquier relación que se observe entre ambas en el caso
sintético es consecuencia de sus supuestos anuales, no una regla financiera general. La aplicación calcula cada tasa
con sus propias entradas, no valida ni fuerza una relación entre ellas y no las deriva una de otra.

## 6. Alternativa no adoptada: construcción aditiva

Existe una forma aditiva de construir la tasa: sumar un costo de capital, una inflación promedio y un componente de
riesgo. **No se adopta** en el taller porque es fácil que caiga en estos errores:

- derivar el costo de capital de los flujos proyectados del propio proyecto, lo que vuelve circular la tasa con la
  que esos flujos se evalúan;
- sumar la inflación a tasas que ya la contienen, contándola dos veces;
- hacer depender el componente de riesgo de magnitudes arbitrarias;
- omitir el efecto fiscal de la deuda.

## 7. Fuentes

- M01, capítulo IV de una tesis sobre evaluación de un proyecto de inversión, §4.1.1 (TMAR sin financiamiento) y
  §4.1.2 (TMAR mixta); conversión mensual por capitalización efectiva.
- M02, libro de trabajo de curso: construcción aditiva, citada solo como contraste metodológico.
