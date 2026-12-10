# Evolución de Financial Intelligence Studio — Pronósticos financieros

## 1. Objetivo y alcance

Amplía la implementación existente de Financial Intelligence Studio con un décimo ambiente denominado «Pronósticos financieros».

Trabaja a partir de tu propia solución inicial. No construyas una aplicación nueva ni sustituyas la implementación existente.

El objetivo es obtener dos versiones funcionales e independientes dentro del mismo entorno de trabajo:

- Versión original: F01–F09.
- Versión extendida: F01–F10.

Ambas deberán permanecer disponibles para su ejecución y comparación directa.

Esta solicitud autoriza la extensión acotada a pronósticos y los nuevos componentes necesarios para integrarla.

Conserva las funcionalidades, arquitectura y convenciones financieras previamente establecidas.

Si existe documentación de proyecto aplicable, recupera sus requisitos, conocimiento especializado, referencias visuales y autoridad normativa. Identifica cualquier conflicto material antes de adoptar una nueva metodología.

La extensión F10 está autorizada experimentalmente por esta asignación. Esto no constituye una adopción automática de otros requerimientos candidatos.

No publiques cambios ni realices operaciones Git sin autorización adicional.

## 2. Preservación de la aplicación original y estrategia de extensión

Antes de implementar:

- Identifica el punto de entrada original.
- Inspecciona la arquitectura existente.
- Identifica sus dependencias directas e indirectas.
- Registra la identidad SHA-256 de los archivos originales.
- Recupera las pruebas existentes.
- Establece una línea base de funcionamiento con el Excel original.

La aplicación inicial deberá permanecer intacta.

No modifiques, renombres, sustituyas ni elimines:

- El HTML original.
- Sus archivos JavaScript existentes.
- Sus hojas de estilo CSS existentes.
- Sus recursos y dependencias originales.
- Sus pruebas originales.
- El archivo Excel original.

Crea un nuevo punto de entrada denominado:

index_forecasting.html

Si la aplicación inicial es autocontenida en un único HTML, crea el nuevo archivo a partir del original y conserva este último sin modificaciones.

Si la aplicación inicial tiene una arquitectura modular, crea el nuevo punto de entrada reutilizando los recursos originales de JavaScript, CSS, importación, cálculo financiero y presentación que resulten aplicables.

Incorpora los nuevos componentes econométricos mediante archivos adicionales, módulos, composición y mecanismos de extensión compatibles con la arquitectura existente.

Evita duplicar el motor financiero, el importador del Excel y otros componentes reutilizables.

No introduzcas modificaciones indirectas en el comportamiento de la aplicación original.

Si la arquitectura existente no proporciona un mecanismo de extensión suficiente, crea un componente adicional de integración o una variante específica del componente afectado, utilizada exclusivamente por la versión extendida.

No alteres los recursos originales para facilitar la integración.

Evita modificaciones globales, interceptaciones frágiles, duplicación innecesaria de lógica o soluciones que comprometan la mantenibilidad.

Los nuevos componentes econométricos deberán cargarse exclusivamente desde index_forecasting.html.

La aplicación original no deberá depender de los nuevos archivos.

Preserva los principios de responsabilidad única, extensión sin modificación, reutilización, cohesión y separación de responsabilidades.

## 3. Datos de entrada

Usa la aplicación existente disponible en el contexto de trabajo y el mismo archivo Financial_Business_Case.xlsx, con los 60 meses de enero de 2022 a diciembre de 2026.

El usuario deberá poder cargar el Excel como en la versión inicial.

Obtén las series mensuales de:

- Ventas netas.
- Costo de ventas.
- Gastos de operación, sin duplicar los costos de conversión de fabricación.

Extrae estas series a partir de los resultados del motor financiero existente.

Mantén su trazabilidad.

No inventes observaciones ni utilices cifras de pronóstico precalculadas.

Conserva 2022 en el historial; justifica la ventana de estimación, cualquier exclusión del arranque y las transformaciones elegidas.

## 4. Ambiente de pronósticos

Incorpora el nuevo ambiente exclusivamente en la versión extendida.

Permite seleccionar una de las tres series y un horizonte de 3 o 6 meses a partir del último mes disponible.

Identifica la frecuencia, la ventana de estimación y el origen del pronóstico.

Mantén estos controles independientes de los selectores de periodo de los estados financieros.

Presenta tres secciones:

Pronóstico:
- Gráfica histórica y proyección.
- Tabla mensual.
- Intervalos de predicción al 80 % y 95 %, cuando estén sustentados.

Modelo:
- Metodología.
- Orden ARIMA o estacional.
- Parámetros estimados.
- Criterios de selección.
- Diagnósticos econométricos.

Validación:
- Evaluación cronológica fuera de muestra.
- Comparación de métodos.
- Métricas de error.

Utiliza español y MXN.

Identifica los estados no disponibles, errores y limitaciones de muestra.

Conserva el estilo visual, la navegación y la experiencia de usuario de la aplicación existente.

No incorpores otros requerimientos funcionales fuera de esta extensión.

## 5. Metodología econométrica

Estima realmente modelos de la familia ARIMA, incluidos modelos estacionales cuando sean admisibles.

Justifica:

- Transformaciones.
- Diferenciación.
- Órdenes candidatos.
- Método de estimación.
- Selección del modelo.
- Tratamiento de la estacionalidad.
- Limitaciones derivadas del tamaño muestral.

Evita sobreajuste con la muestra disponible.

Expón, cuando proceda:

- Parámetros.
- Errores estándar.
- AICc y BIC.
- Convergencia.
- ACF y PACF.
- ACF de residuos.
- Prueba de Ljung–Box.
- Comprobaciones de estabilidad e invertibilidad.

Distingue los diagnósticos no disponibles de los fallidos.

Reconstruye los pronósticos en escala monetaria original, distinguiendo media y mediana cuando corresponda.

No fabriques estimaciones, diagnósticos ni intervalos.

Si un modelo no converge o no es admisible, informa la causa y conserva operativa la aplicación.

## 6. Validación estadística

Compara ARIMA con los métodos ingenuo y estacional ingenuo mediante evaluación cronológica con ventanas expansivas, utilizando los mismos orígenes, horizontes y observaciones objetivo.

Evita fuga de información futura, incluida la selección de modelos y calibración de intervalos.

Presenta:

- MAE.
- RMSE.
- MAPE, cuando sea válido.
- RMSE relativo al ingenuo estacional.
- Cobertura de intervalos, cuando esté sustentada.

Justifica el método preferente con evidencia.

No presupongas que ARIMA supera los métodos de referencia.

Identifica la incertidumbre derivada del tamaño muestral y de los orígenes solapados.

Documenta las limitaciones y los resultados desfavorables.

## 7. Integración y protección contra regresiones

Reutiliza el motor financiero como fuente autorizada de series históricas.

Separa las responsabilidades de:

- Extracción de series.
- Estimación econométrica.
- Diagnóstico.
- Pronóstico.
- Validación estadística.
- Presentación.

No permitas que los pronósticos modifiquen los estados financieros históricos, saldos, conciliaciones, razones financieras, TREMA o WACC.

Conserva en la versión extendida los nueve ambientes originales, sus filtros y la carga del Excel.

Verifica ambas versiones utilizando el mismo archivo Excel.

Ejecuta las pruebas originales sin modificar sus criterios ni debilitar sus verificaciones.

Incorpora pruebas adicionales para los nuevos componentes econométricos.

Comprueba expresamente:

A. Aplicación original:
- Apertura del HTML original.
- Carga del Excel.
- Funcionamiento de F01–F09.
- Conservación de sus resultados financieros.
- Ausencia de dependencias hacia los nuevos módulos.
- Identidad SHA-256 de todos los archivos originales.

B. Aplicación extendida:
- Apertura de index_forecasting.html.
- Carga del mismo Excel.
- Funcionamiento de F01–F09.
- Equivalencia de resultados históricos respecto de la versión original.
- Funcionamiento del nuevo ambiente F10.
- Pronósticos para las tres series.
- Horizontes de 3 y 6 meses.
- Diagnósticos econométricos.
- Validación cronológica.
- Manejo de errores y modelos no admisibles.
- Independencia de los controles de pronóstico.

No ocultes defectos previos ni cambies convenciones financieras silenciosamente.

Reporta cualquier hallazgo preexistente por separado.

Mantén la ejecución local en navegador con HTML, CSS y JavaScript, sin backend obligatorio ni conexión a Internet durante el uso normal.

Documenta las dependencias y sus licencias.

## 8. Entrega y evidencia

Entrega las dos versiones disponibles y funcionales:

1. Aplicación original F01–F09, mediante su punto de entrada existente.
2. Aplicación extendida F01–F10, mediante index_forecasting.html.

Ambos puntos de entrada deberán permitir una comparación directa utilizando el mismo archivo Excel.

Incluye todos los nuevos archivos, módulos y dependencias locales necesarios, así como instrucciones de ejecución.

Documenta:

- Arquitectura de extensión utilizada.
- Recursos originales reutilizados.
- Nuevos archivos incorporados.
- Identidad de los archivos originales antes y después.
- Decisiones metodológicas.
- Pruebas econométricas ejecutadas.
- Pruebas financieras ejecutadas.
- Resultados de regresión.
- Resultados de pronósticos.
- Limitaciones.
- Tiempo e iteraciones, cuando estén disponibles.

Distingue PASS, FAIL, BLOCKED y NOT EXECUTED según evidencia.

No declares validada una función no comprobada.

Trabaja autónomamente dentro del alcance autorizado.

Preserva la primera entrega sin modificaciones.

No consultes la solución del otro agente ni resultados privados de evaluación.

No publiques, integres a main ni realices commits sin autorización adicional.

La actividad se considera técnicamente concluida cuando ambas versiones coexisten, los archivos originales permanecen intactos y la extensión cuenta con evidencia reproducible de funcionamiento y validación.
