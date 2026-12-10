# Governed AI Academy

**Formación en desarrollo de proyectos gobernados y asistidos por inteligencia artificial.**

Proyecto educativo P008 de INVENTSE CORPORATION.

> **Estado actual.** El repositorio contiene la gobernanza, la metodología introductoria, la presentación del
> taller y el contexto gobernado del ejercicio práctico financiero (Financial Intelligence Studio): especificación,
> conocimiento financiero y econométrico, caso de negocio sintético y referencias conceptuales. La aplicación del
> ejercicio (vistas F01–F09) está registrada como **línea base del producto** en
> `projects/financial_accounting/app/`; el pronóstico F10 no está implementado. La preparación del entorno no se
> distribuye todavía desde el repositorio. Consulta `PROJECT_MANIFEST.md` para el estado verificado.

## Misión

La Academia enseña a conceptualizar, contextualizar, estructurar, gobernar, desarrollar, validar y mantener
proyectos con asistencia de inteligencia artificial. Proporciona materiales, metodología, ejercicios prácticos y la
infraestructura que los soporta. Su metodología se basa en experiencia profesional de ingeniería y se presenta aquí
de forma original y general.

## Filosofía rectora

> «El pensamiento conceptualiza el rumbo, la materialización crea el contexto, la metodología estructura el camino y
> la gobernanza conduce al objetivo».
>
> — Jorge Varela, diciembre de 2026

Interpretación y contexto: `docs/philosophy/governing_philosophy.md`.

## Taller: *Más allá del prompt*

*Inteligencia artificial con gobernanza: contexto, contratos, agentes, validación y continuidad del conocimiento.*

10 de diciembre de 2026 · cuatro horas · IA Center, Ciudad Juárez, México.

Detalles: `workshops/beyond_the_prompt/README.md`.

## Ejercicio práctico

| Ejercicio | Propósito educativo | Ubicación | Estado |
|---|---|---|---|
| Financial Intelligence Studio (contabilidad financiera) | Desarrollo gobernado de un dominio de negocio: estados financieros, razones, TREMA y WACC a partir de un caso sintético (especificación 0.2, vistas F01–F09, aceptada) | `projects/financial_accounting/` | Contexto gobernado materializado; aplicación F01–F09 aceptada como línea base del producto (`projects/financial_accounting/app/index.html`); F10 no implementado |

Los recursos de pronóstico econométrico (conocimiento ARIMA, contrato de pronóstico y mockup Dashboard/F10 v0.2) son
**candidatos no normativos**: documentan una evolución futura del producto, diferida a una actividad posterior, y no
forman parte del alcance aceptado. La extensión F10 está autorizada como ejercicio experimental posterior mediante el
prompt registrado `P008-FIN-PROMPT-002` revisión 1.1 (`.ai/prompts/README.md`); todavía no hay pronósticos
implementados ni validados.

Los ejercicios son vehículos para aprender desarrollo gobernado; no son el objetivo principal de la Academia. Los
principios de ingeniería de la Academia (contratos, arquitectura, validación con evidencia, continuidad) son
generales y se aplican al ejercicio financiero.

## Organización del repositorio

| Ubicación | Contenido |
|---|---|
| `docs/` | Filosofía y guías para participantes |
| `workshops/` | Material de cada taller |
| `projects/` | Ejercicios educativos, cada uno autocontenido |
| `scripts/` | Comprobaciones deterministas del repositorio |
| `.ai/` | Gobernanza, conocimiento verificado y traspasos entre sesiones |
| `.claude/`, `AGENTS.md` | Instrucciones persistentes para agentes de IA |
| `PROJECT_MANIFEST.md` | Estado actual verificado |
| `CHANGELOG.md` | Historial de actividades |

La arquitectura completa está en `.ai/governance/project_architecture_governance.md`.

## Requisitos para participantes

- Computadora portátil.
- Windows 10 o Windows 11, preferentemente de 64 bits.
- Mínimo 8 GB de RAM; se recomiendan 16 GB.
- Aproximadamente 10 GB de almacenamiento disponible.
- Conexión a internet.
- Claude Desktop con acceso funcional a Claude Code.
- Git para Windows.
- Los permisos necesarios para las operaciones de configuración autorizadas.

No se necesita una cuenta de GitHub para clonar el repositorio público. Una cuenta de ChatGPT no es obligatoria.
Por ahora solo se contempla Windows; otros sistemas operativos no están validados.

## Cómo empezar (estado actual)

1. Clona el repositorio con Git para Windows:

   ```powershell
   git clone https://github.com/FAUC0N/P008_Governed_AI_Academy.git
   ```

2. Lee este README, `docs/philosophy/governing_philosophy.md`, la guía
   `docs/guides/opening_an_exercise_in_claude_code.md` y el README del ejercicio
   `projects/financial_accounting/README.md`.
3. Si quieres comprobar la estructura del repositorio, ejecuta desde su raíz:

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validation/check_repository_structure.ps1
   ```

La preparación del entorno para el taller se publicará en una fase posterior.

## Licencia

- Software, scripts, herramientas, esquemas JSON, configuración, código fuente HTML de los mockups y código de la
  aplicación del ejercicio (`projects/financial_accounting/app/`): licencia MIT ([LICENSE](LICENSE)).
- Documentación educativa, especificaciones, gobernanza, registros de conocimiento, contenido educativo de la
  presentación y del estudio comparativo, diseño visual de los mockups y libros sintéticos (caso de negocio y libros
  negativos): Creative Commons Atribución 4.0 Internacional.
- Excluidos de ambas licencias: la fotografía del expositor, las marcas y logotipos, y las capturas de producto
  incluidas en la presentación (se distribuyen solo como parte de ella).

El alcance exacto por ruta está en [LICENSE-DOCS.md](LICENSE-DOCS.md). Las obras de terceros citadas, las marcas y
los logotipos no quedan cubiertos.

## Gobernanza del contenido

Todo el contenido se escribe como contenido público desde su origen y utiliza solo datos sintéticos. Política:
`.ai/governance/public_content_policy.md`.
