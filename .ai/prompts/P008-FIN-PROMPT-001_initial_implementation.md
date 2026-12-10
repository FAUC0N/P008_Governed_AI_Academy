# Desarrollo de Financial Intelligence Studio

## 1. Objetivo

Desarrolla una aplicación web denominada Financial Intelligence Studio que permita analizar la información financiera de una empresa manufacturera ficticia dedicada a la fabricación de mobiliario metálico.

La aplicación deberá proporcionar un entorno profesional, intuitivo e interactivo para consultar, analizar y comprender la situación financiera de la empresa, su evolución comercial, su rentabilidad y su estructura de capital.

El producto estará orientado al análisis financiero y a la toma de decisiones empresariales.

## 2. Fuente de información

Utiliza como fuente de datos el archivo:

Financial_Business_Case.xlsx

El archivo contiene un caso empresarial completamente sintético, con información financiera correspondiente a cinco ejercicios fiscales, de enero de 2022 a diciembre de 2026.

Analiza la estructura completa del archivo, identifica las relaciones entre sus hojas, interpreta los datos y determina cómo deben procesarse para generar los resultados financieros solicitados.

Considera la información relativa a:

- Identificación de la empresa.
- Gastos e inversiones de arranque.
- Balance de apertura.
- Categorías y productos.
- Ventas.
- Costos de ventas.
- Gastos y costos de operación.
- Activos fijos.
- Depreciaciones.
- Financiamiento.
- Capital de trabajo.
- Movimientos de capital.
- Impuestos.
- Supuestos financieros y económicos.
- Información de control bancario.

La aplicación deberá calcular sus resultados a partir de la información del archivo Excel.

No inventes cifras, no sustituyas datos faltantes por resultados arbitrarios y no utilices valores financieros precalculados como sustituto de los cálculos requeridos.

## 3. Entorno tecnológico

Desarrolla la aplicación utilizando:

- HTML.
- CSS.
- JavaScript.

La aplicación deberá ejecutarse localmente en un navegador web, sin requerir un servidor backend obligatorio.

Deberá funcionar sin conexión a Internet durante su utilización normal.

Si necesitas bibliotecas adicionales para leer archivos Excel, generar gráficas o proporcionar otras capacidades, utiliza dependencias compatibles con la ejecución local, documenta su procedencia y asegúrate de que estén disponibles como parte de la entrega.

La aplicación deberá disponer de un punto de entrada HTML claramente identificado.

La utilización normal de la aplicación no deberá requerir que el usuario ejecute comandos en una terminal.

## 4. Importación y procesamiento de información

Implementa un mecanismo que permita al usuario seleccionar y cargar el archivo Excel.

La aplicación deberá:

- Identificar la estructura del archivo.
- Interpretar correctamente sus hojas y registros.
- Validar la información recibida.
- Procesar las relaciones entre los datos.
- Generar los resultados financieros correspondientes.
- Informar al usuario cuando existan errores o inconsistencias.
- Permitir cargar nuevamente un archivo válido.

No modifiques el archivo Excel original.

Los resultados deberán actualizarse a partir de la información efectivamente cargada.

## 5. Navegación y ambientes funcionales

Organiza la aplicación en los siguientes nueve ambientes:

### 5.1 Dashboard ejecutivo

Diseña un dashboard que proporcione una visión general de la situación financiera y comercial de la empresa.

Incluye:

- Ventas netas.
- Costo de ventas.
- Utilidad bruta.
- Margen bruto.
- Gastos de operación.
- Utilidad neta.
- Saldo de efectivo.
- Evolución de ventas y rentabilidad.
- Participación de las categorías de productos.
- Análisis de ventas y utilidad por producto.
- Composición de gastos operativos.
- TREMA.
- WACC.

Utiliza gráficas, indicadores, tablas y representaciones visuales que faciliten la interpretación de los resultados.

El dashboard deberá permitir navegar hacia las secciones especializadas de análisis.

### 5.2 Ventas y rentabilidad

Implementa un ambiente especializado para analizar el comportamiento comercial de la empresa.

Incluye:

- Unidades vendidas.
- Ventas netas.
- Costo de ventas.
- Utilidad bruta.
- Margen bruto.
- Participación porcentual en las ventas.
- Análisis por producto.
- Análisis por categoría de productos.
- Comportamiento de ventas a través del tiempo.
- Filtros por categoría.

Los resultados deberán corresponder al periodo seleccionado.

### 5.3 Costos y gastos

Implementa un ambiente para analizar la estructura de costos y gastos de la empresa.

Incluye:

- Gastos de operación.
- Gastos por cuenta.
- Gastos por clasificación o grupo.
- Costos de fabricación.
- Participación porcentual de los gastos respecto a las ventas netas.
- Comparaciones entre periodos.
- Representaciones gráficas de la composición de gastos.

Distingue correctamente los costos de producción de los gastos de operación, evitando duplicidades en su reconocimiento financiero.

### 5.4 Estado de resultados

Genera el estado de resultados de la empresa a partir de la información del caso de negocio.

Incluye, según corresponda:

- Ventas netas.
- Costo de ventas.
- Utilidad bruta.
- Gastos de operación.
- Depreciación.
- Utilidad de operación.
- Gastos financieros.
- Utilidad antes de impuestos.
- Impuestos.
- Utilidad neta.

Presenta una estructura financiera clara, con subtotales, totales y jerarquías visuales apropiadas.

Incluye análisis comparativo y participación porcentual respecto a las ventas netas cuando resulte financieramente aplicable.

### 5.5 Balance general

Genera el balance general de la empresa.

Incluye:

- Activo circulante.
- Activo no circulante.
- Total de activos.
- Pasivo circulante.
- Pasivo no circulante.
- Total de pasivos.
- Capital contable.
- Resultados acumulados.
- Resultado del ejercicio.
- Total de pasivos y capital contable.

Considera las inversiones iniciales, los movimientos financieros, los activos fijos, las depreciaciones, el financiamiento y el capital de trabajo.

Verifica la consistencia de la ecuación contable:

Activo = Pasivo + Capital contable.

Presenta claramente el resultado de la verificación.

### 5.6 Estado de flujo de efectivo

Genera el estado de flujo de efectivo mediante el método indirecto.

Incluye:

- Actividades de operación.
- Actividades de inversión.
- Actividades de financiamiento.
- Variación neta de efectivo.
- Efectivo inicial.
- Efectivo final.

Considera correctamente los movimientos que afectan la situación de efectivo de la empresa.

Verifica que los resultados sean consistentes con la información financiera y los controles bancarios disponibles en el archivo.

Presenta la conciliación correspondiente e informa cualquier diferencia.

### 5.7 Razones financieras

Implementa un ambiente especializado para evaluar la situación financiera de la empresa mediante los siguientes indicadores:

Liquidez:

- Razón circulante.
- Prueba ácida.

Endeudamiento y cobertura:

- Razón de endeudamiento.
- Pasivo total a capital contable.
- Cobertura de intereses.

Rentabilidad:

- Margen bruto.
- Margen de operación.
- Margen neto.
- ROA.
- ROE.

Actividad y capital de trabajo:

- Rotación del activo.
- Rotación de inventario.
- Días de inventario.
- Días de cobro.
- Días de pago.
- Ciclo de conversión del efectivo.

Presenta los resultados organizados por clasificación financiera.

Para cada indicador, proporciona:

- Nombre.
- Resultado.
- Unidad.
- Fórmula utilizada.
- Datos considerados en el cálculo.
- Interpretación financiera.

Identifica los casos en que un indicador no pueda calcularse o interpretarse válidamente.

### 5.8 TREMA y WACC

Implementa un ambiente que permita calcular y analizar:

- TREMA: Tasa de Rendimiento Mínima Aceptable.
- WACC: Weighted Average Cost of Capital o costo de capital promedio ponderado.

Utiliza los supuestos financieros y económicos disponibles en el archivo Excel.

Identifica y aplica metodologías financieramente justificadas para calcular ambos indicadores.

Presenta:

- Resultado de la TREMA.
- Resultado del WACC.
- Componentes utilizados.
- Supuestos económicos.
- Costo del capital propio.
- Costo de la deuda.
- Efecto fiscal del financiamiento, cuando corresponda.
- Estructura de capital.
- Fórmulas y metodología empleadas.
- Evolución de ambos indicadores durante los cinco ejercicios fiscales.

Distingue claramente el significado y la finalidad financiera de la TREMA y del WACC.

### 5.9 Caso de negocio

Implementa un ambiente que permita al usuario comprender el origen de la información utilizada por la aplicación.

Incluye:

- Información general de la empresa.
- Naturaleza sintética del caso.
- Periodo de análisis.
- Gastos e inversiones de arranque.
- Fuentes de financiamiento inicial.
- Balance de apertura.
- Categorías y productos.
- Descripción de la estructura de información del archivo Excel.

Este ambiente deberá facilitar la comprensión del caso empresarial y proporcionar transparencia respecto al origen de los datos.

## 6. Selección de periodos financieros

Implementa mecanismos de selección por ejercicio fiscal y mes.

La aplicación deberá permitir:

- Consultar cualquiera de los cinco ejercicios fiscales.
- Consultar información anual.
- Consultar cualquiera de los doce meses de un ejercicio.
- Comparar resultados con el mismo periodo del ejercicio anterior cuando exista información disponible.
- Conservar el periodo seleccionado al navegar entre ambientes.

Los resultados financieros deberán respetar la naturaleza de cada variable y su periodicidad.

Identifica las diferencias entre movimientos financieros del periodo, saldos al cierre e indicadores expresados como tasas anuales.

Evita agregaciones financieramente incorrectas.

Presenta los periodos de forma explícita para evitar interpretaciones ambiguas.

## 7. Diseño UI/UX

Diseña una interfaz gráfica de alta calidad, con una apariencia profesional, corporativa y moderna, orientada al análisis financiero.

La interfaz deberá proporcionar:

- Navegación clara entre ambientes.
- Jerarquía visual de la información.
- Indicadores financieros fácilmente identificables.
- Tablas financieras legibles.
- Gráficas relevantes e interactivas.
- Selectores de periodo accesibles.
- Consistencia visual entre secciones.
- Uso apropiado de colores, tipografía y espacios.
- Identificación clara del ambiente activo.
- Estados de carga, información no disponible y errores.
- Diseño adaptable a diferentes dimensiones de pantalla.

Prioriza la claridad, la facilidad de uso y la interpretación de la información.

Utiliza el español como idioma de la interfaz.

Presenta las cifras monetarias en pesos mexicanos, las tasas en porcentaje y las razones financieras con sus unidades correspondientes.

No utilices controles decorativos que aparenten ofrecer funcionalidades que no están implementadas.

## 8. Arquitectura y calidad del software

Desarrolla una solución mantenible, organizada y profesional.

Establece una arquitectura apropiada que permita separar las responsabilidades relacionadas con:

- Lectura de información.
- Validación de datos.
- Procesamiento financiero.
- Cálculos.
- Agregación y análisis.
- Estado de la aplicación.
- Presentación e interacción con el usuario.

Evita duplicar cálculos financieros entre diferentes ambientes.

Garantiza que un mismo concepto financiero presente resultados consistentes en toda la aplicación.

Considera la reutilización de componentes visuales y funciones.

Evita introducir complejidad arquitectónica que no esté justificada por el alcance del producto.

## 9. Integridad y transparencia financiera

La aplicación deberá permitir identificar las metodologías, fórmulas y datos utilizados para generar sus resultados.

Verifica, como mínimo:

- Consistencia del balance de apertura.
- Ecuación contable.
- Conciliación del efectivo.
- Consistencia de los movimientos de financiamiento.
- Consistencia de los activos y depreciaciones.
- Tratamiento apropiado del capital de trabajo.
- Agregación de ventas y costos.
- Agregación de gastos.
- Consistencia entre resultados mensuales y anuales.
- Cálculo de las razones financieras.
- Cálculo de TREMA y WACC.

No ajustes artificialmente los resultados para forzar una conciliación financiera.

Cuando exista una inconsistencia, identifícala e informa al usuario de manera comprensible.

## 10. Alcance y restricciones

La aplicación es exclusivamente un entorno de consulta, análisis y visualización financiera.

No implementes:

- ARIMA.
- Pronósticos financieros.
- Modelos econométricos.
- Edición de escenarios financieros.
- Evaluación de proyectos mediante VAN o TIR.
- Captura de pólizas contables.
- Un sistema ERP.
- Administración de múltiples empresas.
- Autenticación de usuarios.
- Servicios financieros en tiempo real.
- Infraestructura en la nube.

Mantén el desarrollo limitado a las funcionalidades solicitadas.

## 11. Validación

Antes de entregar el producto, verifica su funcionamiento utilizando el archivo Excel proporcionado.

Comprueba:

- Carga y procesamiento del archivo.
- Generación de los estados financieros.
- Exactitud y consistencia de los cálculos.
- Funcionamiento de los nueve ambientes.
- Selección mensual y anual.
- Comparaciones entre periodos.
- Navegación.
- Filtros.
- Gráficas.
- Manejo de errores.
- Consistencia visual.
- Ejecución local.
- Funcionamiento sin conexión a Internet.

Corrige los defectos identificados dentro del alcance solicitado.

Distingue las comprobaciones efectivamente ejecutadas de aquellas que no hayan podido realizarse.

No declares una funcionalidad como validada si no dispones de evidencia suficiente.

## 12. Entregables

Entrega una aplicación funcional y ejecutable, no solamente un diseño conceptual o una descripción de cómo desarrollarla.

Incluye:

1. Archivo HTML de entrada.
2. Código fuente y dependencias locales necesarias.
3. Instrucciones breves de ejecución.
4. Descripción de la arquitectura utilizada.
5. Descripción de las metodologías financieras aplicadas.
6. Resultados de las validaciones realizadas.
7. Supuestos y limitaciones identificados.

La entrega deberá permitir que el usuario abra la aplicación, seleccione el archivo Financial_Business_Case.xlsx y utilice las funcionalidades solicitadas.

Trabaja de manera autónoma, tomando decisiones técnicas razonables dentro del alcance definido.

Documenta cualquier supuesto relevante y no incorpores funcionalidades adicionales que no sean necesarias para cumplir el objetivo.

No publiques, distribuyas ni modifiques repositorios remotos como parte de esta solicitud.

El objetivo final es obtener una aplicación profesional de inteligencia financiera que transforme la información del caso de negocio en estados financieros, indicadores y herramientas visuales de análisis.