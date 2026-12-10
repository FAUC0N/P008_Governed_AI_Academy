# Pronóstico con modelos ARIMA

| Campo | Valor |
|---|---|
| Ámbito | Ejercicio *Sistema de contabilidad financiera* (nivel 2) |
| Estado | Conocimiento econométrico materializado en P008-FORECAST-001; **propuesto, pendiente de aceptación del Owner**. No forma parte del alcance aceptado de la aplicación: la especificación P008-FIN-SPEC-001 (FC-01) excluye el pronóstico |
| Autoridad | Cuando el Owner adopte la extensión de pronóstico, este registro será la fuente única del método econométrico (series de tiempo, ARIMA, validación y pronóstico). El contrato candidato está en [forecasting_contract.md](../docs/forecasting_contract.md) |
| Fuentes | [Índice documental](../docs/documentary_index.md): M14 caps. 5 y 7; M17; M18; M26; W01 (referencia pública); W02 y W03 (documentación de software de referencia) |

Este registro explica el método. **No** contiene pronósticos, parámetros estimados ni resultados del caso sintético:
esos valores se obtienen con la aplicación y se verifican con una referencia independiente que se conserva fuera de
los espacios de implementación.

Clase de cada afirmación (gobernanza §6.4):

| Marca | Significado |
|---|---|
| **[F]** | Respaldada por una fuente del índice documental (se cita) |
| **[P]** | Convención **propuesta** para el proyecto; no rige hasta que el Owner la acepte |

## 1. Alcance

- Pronóstico **univariado** de series mensuales agregadas del caso: cada serie se pronostica solo con su propia
  historia. Sin variables explicativas, sin intervenciones y sin modelos multivariados.
- El resultado es un pronóstico estadístico con su incertidumbre, **no** un estado financiero proyectado. No se
  proyectan balances, flujos de efectivo, razones, TREMA ni WACC, y no se simulan escenarios.
- ARIMA no garantiza un pronóstico mejor que un método sencillo. Por eso los métodos de referencia (sección 5.5)
  son obligatorios y se informan siempre.

## 2. Fundamentos de series de tiempo

### 2.1 Serie, orden y frecuencia

- Una serie de tiempo es una sucesión de observaciones `y_1, …, y_T` ordenadas cronológicamente, una por periodo
  [F: M14 §5.1–5.2]. El orden es parte del dato: nunca se reordena, se baraja ni se agrupa sin respetar el tiempo.
- En el caso, la frecuencia es **mensual** y el periodo se identifica con la llave `AAAA-MM`
  ([financial_statements_and_periods.md](financial_statements_and_periods.md)). La periodicidad estacional es
  `s = 12` [P].
- Cada serie se construye a partir del caso **validado** (las verificaciones de entrada y de integridad aprobadas),
  nunca de un libro rechazado [P].

### 2.2 Observaciones faltantes, inválidas o insuficientes

| Situación | Tratamiento |
|---|---|
| Falta un mes dentro de la ventana | La serie se rechaza para pronóstico. No se interpola ni se rellena con cero [P] |
| Valor cero legítimo | Se conserva como cero; un cero no es un faltante. Impide la transformación logarítmica (2.4) [P] |
| Valor negativo, no finito o no numérico | La serie se rechaza con su motivo [P] |
| Observaciones insuficientes para el orden o la validación | El modelo no se estima; se informa la causa (sección 4.7) [P] |

### 2.3 Componentes: tendencia, estacionalidad, cambios estructurales

- **Tendencia:** movimiento de largo plazo del nivel. **Estacionalidad:** patrón que se repite con periodo fijo (12
  meses). **Irregular:** lo que queda [F: M18; M26 hojas `Estacionalidad.` y `Tendencia`].
- Un **cambio estructural** (salto de nivel, contracción temporal, partida única) no es ruido aleatorio. Un modelo
  ARIMA sin intervenciones no lo representa; se documenta como limitación y se busca en los residuos (sección 4.4)
  [P].

### 2.4 Estacionariedad débil

Una serie es débilmente estacionaria si su media, su varianza y sus autocovarianzas no dependen del tiempo, sino
solo de la distancia entre observaciones [F: M14 §5.2.2, ecs. 5.2–5.4]. Los modelos ARMA suponen una serie
estacionaria; una serie con tendencia o estacionalidad se vuelve estacionaria por diferenciación [F: M14 §5.7.3;
M17].

Dos formas de no estacionariedad [F: M14 §7.1.2]:

```
caminata aleatoria con deriva:  y_t = μ + y_{t−1} + u_t       → se corrige diferenciando
proceso estacionario en tendencia: y_t = α + β·t + u_t          → se corrige quitando la tendencia
```

Las pruebas de raíz unitaria (Dickey-Fuller aumentada, Phillips-Perron) tienen la no estacionariedad como hipótesis
nula; la prueba KPSS tiene la estacionariedad como nula. Todas tienen **baja potencia** con muestras pequeñas, por lo
que conviene usarlas juntas y con cautela [F: M14 §7.1.4–7.1.7, recuadro 7.1].

### 2.5 Operador de rezago y diferenciación

```
L y_t = y_{t−1}            L^k y_t = y_{t−k}
∇ y_t   = (1 − L) y_t      = y_t − y_{t−1}          diferencia regular (d = 1)
∇² y_t  = (1 − L)² y_t     = y_t − 2 y_{t−1} + y_{t−2}
∇₁₂ y_t = (1 − L¹²) y_t    = y_t − y_{t−12}          diferencia estacional (D = 1, s = 12)
∇ ∇₁₂ y_t = y_t − y_{t−1} − y_{t−12} + y_{t−13}
```

[F: M14 §5.3 (operador de rezago); M17 (diferencias y diferencia de diferencias); W01 §9.9 (diferencia estacional)].
Cada diferencia regular consume 1 observación y cada diferencia estacional consume 12. El número efectivo de
observaciones es `n = T − d − 12·D`.

### 2.6 Transformaciones

- **Logaritmo natural** (`x_t = ln y_t`): estabiliza una variación que crece con el nivel y convierte la
  estacionalidad multiplicativa en aditiva; solo es válido si todos los valores de la ventana son estrictamente
  positivos [F: M17 (conversiones logarítmicas); W01 §3.1]. La diferencia de logaritmos aproxima una tasa de crecimiento.
- La transformación se decide por serie y se fija **antes** de seleccionar el modelo, con los datos de
  entrenamiento solamente [P].
- Convención propuesta: logaritmo para las tres series candidatas, porque son montos positivos con estacionalidad
  multiplicativa; ninguna otra transformación (Box-Cox, raíz) [P].

## 3. Metodología ARIMA

### 3.1 Modelos AR, MA y ARMA

Con `u_t` ruido blanco de media cero y varianza `σ²` [F: M14 §5.3–5.6; M17]:

```
AR(p):      y_t = c + φ₁ y_{t−1} + … + φ_p y_{t−p} + u_t
MA(q):      y_t = μ + u_t + θ₁ u_{t−1} + … + θ_q u_{t−q}
ARMA(p,q):  y_t = c + φ₁ y_{t−1} + … + φ_p y_{t−p} + u_t + θ₁ u_{t−1} + … + θ_q u_{t−q}
            φ(L) y_t = c + θ(L) u_t,   φ(L) = 1 − φ₁L − … − φ_pL^p,   θ(L) = 1 + θ₁L + … + θ_qL^q
```

- `p`: número de rezagos de la propia serie (parte autorregresiva).
- `q`: número de rezagos del error (parte de promedio móvil). No es el método de promedios móviles de suavizamiento
  [F: M17].

**Convención de signo del MA (conflicto entre fuentes).** M14 y el software de referencia (W02, W03) escriben el MA
con signo **más** (`+ θ_j u_{t−j}`). M17, siguiendo la tradición Box-Jenkins de su libro base, lo escribe con signo
**menos** (`− ω_j ε_{t−j}`). Son la misma familia con `θ_j = −ω_j`. Convención propuesta: signo **más**, porque es la
del software de referencia independiente; todo coeficiente MA se informa con esta convención [P].

### 3.2 ARIMA(p, d, q) y su variante estacional

Un ARIMA(p, d, q) es un ARMA(p, q) sobre la serie diferenciada `d` veces [F: M14 §5.7.3; M17]:

```
φ(L) (1 − L)^d x_t = c + θ(L) u_t
```

La forma estacional multiplicativa ARIMA(p, d, q)(P, D, Q)₁₂ agrega polinomios en `L¹²` y `D` diferencias
estacionales [F: W01 §9.9]:

```
φ(L) Φ(L¹²) (1 − L)^d (1 − L¹²)^D x_t = c + θ(L) Θ(L¹²) u_t
Φ(L¹²) = 1 − Φ₁L¹² − … − Φ_P L^{12P}      Θ(L¹²) = 1 + Θ₁L¹² + … + Θ_Q L^{12Q}
```

Las fuentes del curso no desarrollan el modelo estacional: M14 trata la estacionalidad con variables dicotómicas y
M17 solo señala autocorrelaciones residuales en rezagos estacionales. La forma estacional se apoya en W01 §9.9.

Caso particular propuesto para el ejercicio (contrato, sección 5): `P = Q = 0` y `D = 1`, es decir, un ARMA(p, q)
sobre `∇^d ∇₁₂ ln y_t` [P].

### 3.3 Constante, media y deriva

La constante cambia de significado según `d + D` [F: M14 §5.4 (constante del AR); W01 §9.5; W03]:

| `d + D` | Constante | Efecto sobre el pronóstico de `x_t` |
|---|---|---|
| 0 | Media `μ` de la serie; `c = μ (1 − φ₁ − … − φ_p)` | Converge a la media |
| 1 | **Deriva** (media de la serie diferenciada) | Tendencia lineal; con `D = 1`, crecimiento anual constante |
| 2 o más | No se incluye | Una constante generaría una tendencia cuadrática o mayor |

Conflicto de nomenclatura: M14 llama `μ` a la intersección `c` del AR; M17 usa `φ₀`; R informa como *intercept* la
**media** cuando `d = 0` e ignora la media si hay diferencias (W03); en statsmodels el `ARIMA` incluye constante por omisión solo sin diferencias, y la deriva debe pedirse de forma explícita (W02). Convención propuesta: parametrizar por la media (`d + D = 0`) o por la deriva
(`d + D = 1`), informar cuál se usó y no incluir constante con `d + D ≥ 2` [P].

### 3.4 Identificación con ACF y PACF

Autocorrelación muestral en el rezago `k` [F: M14 ecs. 5.5–5.6; M26 hoja `Autocorr`]:

```
r_k = Σ_{t=k+1..n} (x_t − x̄)(x_{t−k} − x̄)  /  Σ_{t=1..n} (x_t − x̄)²
```

La autocorrelación parcial (PACF) en el rezago `k` es la correlación entre `x_t` y `x_{t−k}` una vez descontados
los rezagos intermedios [F: M14 §5.5]; se calcula con la recursión de Durbin-Levinson sobre `r_k` [P]. Bandas
aproximadas al 95 %: `±1.96 / √n` [F: M14 ej. 5.1].

| Patrón teórico | ACF | PACF |
|---|---|---|
| AR(p) | Decae gradualmente | Se corta después del rezago `p` |
| MA(q) | Se corta después del rezago `q` | Decae gradualmente |
| ARMA(p, q) | Decae gradualmente | Decae gradualmente |

[F: M14 §5.4–5.6; M17]. Con datos reales y muestras cortas los patrones rara vez son nítidos; por eso la
identificación gráfica orienta y los criterios de información deciden (3.8) [F: M14 §5.7.1]. En la práctica `p` y
`q` rara vez exceden 2 [F: M17].

### 3.5 Estacionariedad e invertibilidad

- **Estacionariedad** de la parte AR: todas las raíces de `φ(z) = 0` (y de `Φ(z¹²) = 0`) están fuera del círculo
  unitario, `|z| > 1` [F: M14 §5.4].
- **Invertibilidad** de la parte MA: todas las raíces de `θ(z) = 0` (y de `Θ(z¹²) = 0`) están fuera del círculo
  unitario; un MA invertible puede escribirse como un AR(∞) [F: M14 §5.6, recuadro 5.2].
- Una raíz casi unitaria, o raíces AR y MA casi iguales (factor común), indican un modelo mal especificado o
  sobreparametrizado [F: M14 §5.7]. Umbral propuesto: un modelo con alguna raíz de módulo `≤ 1.01` se declara no
  apto (sección 4.7) [P].

### 3.6 Estimación de parámetros

| Método | Descripción | Fuente |
|---|---|---|
| Suma de cuadrados condicional (CSS) | Minimiza la suma de cuadrados de los errores de ajuste tomando los valores iniciales como dados | M17 (mínimos cuadrados en Minitab); M14 §5.7 |
| Máxima verosimilitud gaussiana exacta | Maximiza la verosimilitud completa (filtro de Kalman o algoritmo de innovaciones) | M14 §5.7 (menciona máxima verosimilitud); W02; W03 |

Convención propuesta [P]:

- Método principal: **máxima verosimilitud exacta**, porque es el método por omisión del software de referencia y
  produce `σ²`, la log-verosimilitud y los criterios de información en una base común. CSS solo para valores
  iniciales.
- Restringir los parámetros a la región estacionaria e invertible (por reparametrización o rechazo).
- Valores iniciales deterministas y tolerancias fijas: la misma entrada produce la misma salida.
- Errores estándar a partir del hessiano numérico de la log-verosimilitud; se informan como aproximados.

Con muestras pequeñas CSS y máxima verosimilitud dan estimaciones distintas; una verificación independiente debe
usar el mismo método (sección 6).

### 3.7 Convergencia

Una estimación **converge** cuando el optimizador cumple su criterio de parada antes del límite de iteraciones, la
log-verosimilitud es finita y los parámetros están dentro de la región admisible. Si no converge, el candidato se
descarta para la selección y se registra el motivo; nunca se informa un resultado parcial como estimado [P].

### 3.8 Parsimonia y criterios de información

Box-Jenkins procede en tres pasos: identificación, estimación y verificación de diagnóstico; el modelo adecuado se usa
para pronosticar [F: M14 §5.7; M17]. Se prefiere el modelo **parsimonioso**: el que describe la estructura con
menos parámetros; los modelos sobreparametrizados ajustan bien la muestra y pronostican mal [F: M14 §5.7; M17].

Los criterios de información equilibran ajuste y número de parámetros; se elige el mínimo dentro de un conjunto
acotado de órdenes [F: M14 §5.7.1]. Hay **dos formulaciones** en las fuentes:

```
Forma de M14 (ecs. 5.125–5.126), k = p + q + 1:
  AIC  = ln(σ̂²) + 2k / T
  SBIC = ln(σ̂²) + k·ln(T) / T

Forma por verosimilitud (W01 §9.6, W02, W03), con L la verosimilitud máxima y k los parámetros estimados, σ² incluida:
  AIC  = −2 ln L + 2k
  AICc = AIC + 2k(k + 1) / (n − k − 1)
  BIC  = −2 ln L + k·ln(n)
```

Las dos formas no son numéricamente comparables. Convención propuesta: la forma por verosimilitud, con el conteo
de `k` que incluye `σ²` (como W01 §9.6 y W02), porque permite verificar los valores con él; **AICc** como
criterio de selección (corrige el sesgo del AIC en muestras pequeñas) y BIC como dato informativo [P]. Con
`d > 0` el software puede contar `n` y `k` de forma distinta (estados difusos en W02); la verificación independiente
fija y declara ese conteo.

Reglas de uso [F: W01 §9.6; M14 §5.7.2]:

- Los criterios solo comparan modelos estimados sobre **la misma serie transformada y diferenciada** (mismos `d`,
  `D`, transformación y ventana). No sirven para elegir `d` ni `D`.
- BIC penaliza más que AIC; ninguno es superior en todos los casos.

**Conflicto entre fuentes (escalado al Owner).** M17 selecciona el modelo por el menor error cuadrático medio
residual y elimina parámetros no significativos con pruebas *t*; M14 y W01 seleccionan con criterios de información.
El error cuadrático residual siempre favorece modelos más grandes. Recomendación: AICc dentro del conjunto acotado;
el error residual y las pruebas *t* solo como información [P].

### 3.9 Elección de `d` y `D`

- `D`: con estacionalidad mensual marcada (sección 7) se propone `D = 1` fijo [P].
- `d`: la gráfica y la ACF de `∇₁₂ x_t` orientan [F: M17]; una prueba KPSS sobre `∇₁₂ x_t` puede decidir entre `d = 0`
  y `d = 1` [F: M14 recuadro 7.1; W01 §9.5], con la advertencia de su baja potencia. La regla exacta es una decisión
  pendiente del Owner (contrato, sección 5) [P].

## 4. Validación del modelo

### 4.1 Separación cronológica y fuga de información

- Las observaciones se dividen en el tiempo: **entrenamiento** (estimación) y **validación** (*holdout*), siempre
  con la validación después del entrenamiento [F: M14 §5.11.2].
- Ninguna decisión usa datos de validación: transformación, `d`, órdenes, parámetros y métodos de referencia se
  determinan solo con el entrenamiento. Usar observaciones futuras en cualquiera de esos pasos es **fuga de
  información** e invalida la evaluación [F: M14 §5.11.2; W01 §5.10] [P en su formulación].

### 4.2 Origen móvil (*rolling origin*)

Una sola partición da pocos errores por horizonte. Con **ventana recursiva** (expansiva) el entrenamiento crece un
periodo en cada origen y se repite todo el procedimiento; con **ventana móvil** conserva su longitud [F: M14
§5.11.3]. Para cada origen `T₀` y horizonte `h` se registra el error `e_{T₀,h} = y_{T₀+h} − ŷ_{T₀+h|T₀}` [F: W01
§5.10]. Convención propuesta: ventana expansiva, re-selección completa del modelo
en cada origen [P].

### 4.3 Medidas de exactitud

Sobre `N` errores de un mismo horizonte [F: M14 ecs. 5.181–5.184; M26 hoja `Error de Pr.`]:

```
MAE  = (1/N) Σ |e|                              (M26 la llama MAD)
RMSE = √[(1/N) Σ e²]                            (M26 calcula MSE; RMSE es su raíz)
MAPE = (100/N) Σ |e / y|
MPE  = (100/N) Σ (e / y)                         sesgo (M26)
```

- MAE y RMSE se expresan en las unidades de la serie (MXN) y son las medidas principales [P].
- **MAPE** no está definido si algún valor real es cero, es inestable cuando hay valores cercanos a cero y es
  asimétrico; tampoco sirve si la serie puede cambiar de signo [F: M14 §5.11.8]. Solo se informa cuando todos los
  valores reales del cálculo son positivos y alejados de cero, y siempre como medida secundaria [P].
- Exactitud relativa: cociente del RMSE del modelo entre el RMSE del método de referencia estacional; menor que 1
  significa mejor que la referencia. Es la idea de la U de Theil [F: M14 ec. 5.187], expresada en errores absolutos
  [P].

### 4.4 Análisis de residuos

Un modelo adecuado deja residuos que se comportan como ruido blanco [F: M14 §5.7; M17]:

- gráfica de residuos en el tiempo; histograma o gráfica de probabilidad normal como información [F: M17];
- ACF de residuos con bandas `±1.96/√n`; autocorrelaciones significativas en rezagos cortos o estacionales indican
  un modelo inadecuado [F: M17; M14 §5.7];
- media de los residuos cercana a cero y sesgo persistente como señal de reestimación [F: M17].

### 4.5 Prueba de Ljung-Box

```
Q = n (n + 2) Σ_{k=1..m} r_k² / (n − k)       con r_k la ACF de los residuos
Bajo H₀ (sin autocorrelación hasta el rezago m): Q ~ χ² con m − (p + q + P + Q) grados de libertad
```

[F: M14 ec. 5.11 y ej. 5.1; grados de libertad ajustados por los parámetros del modelo, W02 (`model_df`)]. Convención propuesta:
`m = mín(24, ⌊n/5⌋)`, nivel 5 %; un valor *p* menor que 0.05 declara residuos autocorrelacionados [P]. Con muestras
pequeñas la prueba tiene poca potencia: un resultado no significativo no prueba que el modelo sea correcto
[F: M14 ej. 5.1].

### 4.6 Métodos de referencia (*benchmarks*)

[F: M14 recuadro 5.3; M18; M26 hoja `Ventas Sierras`; W01 §5.2]

```
Ingenuo (sin cambio):  ŷ_{T+h|T} = y_T
Ingenuo estacional:    ŷ_{T+h|T} = y_{T+h−12·k},   k = ⌈h/12⌉   (el mismo mes del último año observado)
```

- Se calculan sobre la serie original, con las mismas ventanas, orígenes y horizontes que el modelo [P].
- La aplicación no puede afirmar que ARIMA es mejor sin esta comparación [P]. Si el modelo no supera al ingenuo
  estacional, se informa así y se muestra el método de referencia como pronóstico preferente [P].

### 4.7 Condiciones de modelo no apto o fallido [P]

Un modelo se declara **no apto** y no se presenta como pronóstico preferente si ocurre cualquiera de estas
condiciones:

| Condición | Motivo informado |
|---|---|
| No convergió | Estimación fallida |
| Alguna raíz AR o MA de módulo `≤ 1.01` | Casi no estacionario o no invertible |
| Ljung-Box con *p* < 0.05 | Residuos autocorrelacionados |
| `n` efectivo menor que 20, o más coeficientes estimados (sin contar `σ²`) que `⌊n/5⌋` | Muestra insuficiente para el orden |
| Ningún candidato del conjunto acotado es admisible | Sin modelo |
| RMSE de validación mayor que el del ingenuo estacional | No supera la referencia (se muestra la referencia) |
| Horizonte solicitado mayor que el horizonte validado | Horizonte no validado |

## 5. Pronóstico

### 5.1 Pronósticos puntuales de varios pasos

El pronóstico óptimo bajo pérdida cuadrática es la esperanza condicional: se itera la ecuación del modelo
sustituyendo los valores futuros de `y` por sus pronósticos y los errores futuros por cero; los errores pasados son
los residuos [F: M14 §5.11.5–5.11.7; M17]. Un MA(q) no aporta información más allá de `q` pasos [F: M14 §5.11.6].

### 5.2 Reversión de diferencias y transformación

- Las diferencias se revierten con la identidad del operador; con `d = 1` y `D = 1`:
  `x̂_{T+h} = ŵ_{T+h} + x̂_{T+h−1} + x̂_{T+h−12} − x̂_{T+h−13}`, donde `ŵ` es el pronóstico de `∇∇₁₂ x` y los términos
  con índice `≤ T` son observados [P; verificado algebraicamente].
- Con logaritmo, `exp(x̂_{T+h})` es la **mediana** del pronóstico en la escala original; la media requiere un ajuste
  de sesgo, `exp(x̂ + σ_h²/2)` bajo normalidad [F: W01 §5.6]. Convención propuesta: informar la mediana y declararlo [P].

### 5.3 Intervalos de predicción

Con los pesos `ψ_j` de la representación MA(∞) del modelo completo (incluidas las diferencias):

```
φ(L) Φ(L¹²) (1 − L)^d (1 − L¹²)^D · ψ(L) = θ(L) Θ(L¹²),     ψ₀ = 1
Var(e_{T+h|T}) = σ² Σ_{j=0..h−1} ψ_j²
Intervalo (1 − α):  x̂_{T+h|T} ± z_{1−α/2} · √Var(e_{T+h|T})
```

[F: W01 §9.8; M14 no los desarrolla y M17 no los presenta]. W01 §9.8 advierte que suponen residuos no
correlacionados y normales, que crecen sin límite con `d ≥ 1` y que tienden a ser demasiado estrechos. Con logaritmo, los
límites se transforman con `exp` (el intervalo resulta asimétrico en MXN). Convención propuesta: niveles de 80 % y
95 % [P].

Limitaciones: los intervalos suponen errores gaussianos, no incluyen la incertidumbre de los parámetros ni de la
selección del modelo, y se ensanchan con el horizonte. Solo se presentan si el modelo no fue declarado no apto
(4.7) [P]. Ninguna curva de pronóstico se presenta sin su intervalo [P].

### 5.4 Presentación

- Los valores observados y los pronosticados se distinguen siempre (etiqueta, estilo y tabla separada); un
  pronóstico nunca se mezcla con datos del libro ni con resultados contables [P].
- Cada pronóstico indica serie, unidad (MXN), periodo `AAAA-MM`, horizonte, origen (último mes observado), modelo y
  nivel de los intervalos [P].
- Un pronóstico no es una cifra contable: no se redondea por la regla de centavos de los estados financieros hasta la
  presentación [P].
- Se declara que el modelo no garantiza exactitud y que un método sencillo puede ser mejor [P].

## 6. Requisitos para una verificación independiente

Para que un cálculo independiente (W02 o W03) sea comparable con la aplicación deben coincidir: serie y definición,
ventana de entrenamiento, transformación, `d`, `D`, órdenes candidatos, constante o deriva, método de estimación
(máxima verosimilitud exacta), convención de signo del MA, conteo de `k` en los criterios, orígenes, horizontes,
métodos de referencia y fórmulas de las medidas. Las tolerancias numéricas propuestas están en el contrato candidato
(sección 12). Los resultados de esa verificación son del evaluador y no se incluyen en este registro.

## 7. Características de las series del caso

Descripción cualitativa obtenida de la estructura del libro, del diccionario de datos y de una inspección de solo
lectura de los agregados mensuales (P008-FORECAST-001). No se publican valores ni estadísticos del caso.

| Rasgo | Ventas netas | Costo de ventas | Gastos de operación |
|---|---|---|---|
| Definición | Σ `Sales.net_sales` del mes | Σ `Sales.cost_of_goods_sold` del mes | Σ `Expenses.amount` con `cost_destination = OPERATING_EXPENSE` del mes |
| Valores | Todos positivos | Todos positivos | Todos positivos |
| Rampa de arranque 2022 | Fuerte (el diccionario la describe del 30 % en enero al 100 % en noviembre) | Igual que ventas | Moderada |
| Estacionalidad anual | Marcada; domina la variación dentro del año | Igual que ventas | Marcada; partidas de calendario (aguinaldo de diciembre, mantenimiento de julio, cierre de marzo, feria de septiembre) |
| Tendencia | Crecimiento que se desacelera; saltos de precio cada enero | Sigue a ventas con índices de costo propios | Incrementos anuales y componentes variables |
| Cambios estructurales | Capacidad +15 % desde 2024-07; contracción 2025-05 a 2025-07; caída de demanda de un producto en 2026; lanzamiento de un producto en 2023-04 | Los mismos | Campaña de lanzamiento única 2023-03 a 2023-05 |
| Relación con otras series | — | Casi proporcional a ventas: pronosticarlo por separado puede implicar márgenes brutos inverosímiles | Parcialmente variable con ventas |

Los costos de conversión de planta (`cost_destination = INVENTORY`) **no** forman parte de los gastos de operación:
llegan a resultados por el costo de ventas ([financial_statements_and_periods.md](financial_statements_and_periods.md),
sección 1.1). Ninguna serie candidata los suma dos veces.

Consecuencias para el método [P]:

- 2022 no es representativo (rampa de arranque); la ventana de estimación candidata empieza en 2023-01: 48
  observaciones; con `D = 1`, 36 efectivas; con `d = 1` y `D = 1`, 35.
- La estacionalidad exige `D = 1` (o términos estacionales); un ARIMA no estacional sobre estas series queda mal
  especificado.
- Con 48 observaciones solo hay cuatro ciclos anuales: los términos estacionales `P` o `Q` se estiman con muy poca
  información, y un horizonte de 12 meses solo admite un origen de validación.
- Los cambios estructurales no se modelan; aparecen en los residuos y se informan como limitación.

## 8. Verificación de este registro

| Verificación | Resultado |
|---|---|
| La fórmula de Ljung-Box (4.5) y la de Box-Pierce reproducen el ejemplo 5.1 de M14 con la precisión publicada | Verificado (P008-FORECAST-001) |
| Pesos `ψ` (5.3): AR(1) da `φ^j`; ARIMA(0,1,1) da `1 + θ`; la caminata estacional da 1 en múltiplos de 12; la varianza por simulación de un ARIMA(1,1,1) coincide con `σ² Σ ψ²` | Verificado |
| Reversión de `∇∇₁₂` (5.2) reconstruye la serie original | Verificado |
| Condición de raíces (3.5) en AR(2) estacionario y no estacionario | Verificado |
| Índices del ingenuo estacional (4.6) para `h = 1..24` | Verificado |

Las verificaciones usan álgebra genérica y el ejemplo publicado de M14; no usan datos del caso.

## 9. Fuentes

- M14, Brooks, C., *Introductory Econometrics for Finance*, 2.ª ed., Cambridge University Press, 2008: cap. 5 (§5.2
  conceptos y Ljung-Box, pp. 207–211; §5.3 MA, p. 211; §5.4 AR, p. 215; §5.5 PACF, p. 222; §5.6 ARMA, pp. 223–224;
  §5.7 Box-Jenkins, parsimonia y criterios de información, pp. 230–233; §5.11 pronóstico, ventanas, métodos ingenuos
  y medidas de exactitud, pp. 243–256); cap. 7 (§7.1 estacionariedad y raíces unitarias, KPSS, pp. 318–335).
- M17, diapositivas de curso sobre la metodología Box-Jenkins y modelos ARIMA (34 diapositivas): AR, MA, ARMA,
  diferenciación, parsimonia, estimación por mínimos cuadrados, diagnóstico de residuos y pronóstico.
- M18, diapositivas de curso sobre modelos de pronóstico: modelos ingenuos, promedios, suavizamiento exponencial,
  Holt y Winters.
- M26, libro de trabajo de curso de series de tiempo: medidas de error (MAD, MSE, MAPE, MPE), modelos ingenuos,
  autocorrelación calculada a mano y estacionalidad.
- W01, Hyndman, R. J. y Athanasopoulos, G., *Forecasting: Principles and Practice*, 3.ª ed., OTexts, 2021 (lectura
  libre en línea, sin licencia de reutilización; se cita y no se copia): §3.1 transformaciones; §5.2 métodos sencillos;
  §5.6 pronóstico con transformaciones; §5.8 exactitud; §5.10 validación cruzada de series de tiempo; §9.5 ARIMA no
  estacional; §9.6 estimación y selección de orden (AICc); §9.8 pronóstico e intervalos; §9.9 ARIMA estacional.
- W02, documentación de statsmodels (`tsa.arima.model.ARIMA`, `SARIMAX`, `acorr_ljungbox`); W03, documentación de
  R `stats::arima`. Consultadas el 2026-12-10; versiones en el [índice documental](../docs/documentary_index.md).
