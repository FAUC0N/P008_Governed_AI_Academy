# Governed AI Academy

**Formación en desarrollo de proyectos gobernados y asistidos por inteligencia artificial.**

Proyecto educativo P008 de INVENTSE CORPORATION.

> **Estado actual: Fase 0 — Fundación del proyecto.** El repositorio contiene la gobernanza, la metodología
> introductoria y la identidad del taller y de los ejercicios. Los ejercicios **todavía no están implementados** y
> no existe aún un script de preparación del entorno. Consulta `PROJECT_MANIFEST.md` para el estado verificado.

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

## Ejercicios educativos previstos

| Ejercicio | Propósito educativo | Estado |
|---|---|---|
| Sistema de control térmico | Desarrollo de ingeniería gobernado con una simulación de control de temperatura PID | No implementado |
| Sistema de contabilidad financiera | Desarrollo gobernado de un dominio de negocio: estados financieros a partir de transacciones sintéticas | No implementado |

Los ejercicios son vehículos para aprender desarrollo gobernado; no son el objetivo principal de la Academia.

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

2. Lee este README, `docs/philosophy/governing_philosophy.md` y la guía
   `docs/guides/opening_an_exercise_in_claude_code.md`.
3. Si quieres comprobar la estructura del repositorio, ejecuta desde su raíz:

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validation/check_repository_structure.ps1
   ```

La preparación del entorno para el taller se publicará en una fase posterior.

## Licencia

- Software y código originales: licencia MIT ([LICENSE](LICENSE)).
- Documentación educativa original: Creative Commons Atribución 4.0 Internacional ([LICENSE-DOCS.md](LICENSE-DOCS.md)).
- El caso de negocio sintético y los artefactos de diseño conceptual **aún no tienen licencia**: su visibilidad
  pública no concede derechos de uso, modificación ni redistribución más allá de lo que permita la ley.

El alcance exacto por ruta está en [LICENSE-DOCS.md](LICENSE-DOCS.md). Las obras de terceros citadas y las marcas no
quedan cubiertas.

## Gobernanza del contenido

Todo el contenido se escribe como contenido público desde su origen y utiliza solo datos sintéticos. Política:
`.ai/governance/public_content_policy.md`.
