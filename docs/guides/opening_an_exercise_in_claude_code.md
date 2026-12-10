# Cómo abrir un ejercicio en Claude Code

> **Estado:** guía preliminar. La aplicación del ejercicio (vistas F01–F09) está registrada como línea base en
> `projects/financial_accounting/app/`; se abre con `index.html`, sin servidor. El
> descubrimiento de instrucciones en `projects/financial_accounting/` se observó en una sesión real; el resto se basa
> en la documentación de Claude Code (`.ai/knowledge/environment/claude_code_instruction_discovery.md`).

## Idea principal

Cada ejercicio vive en su propia carpeta dentro de `projects/` y tendrá su propia gobernanza. Para trabajar en un
ejercicio, abre Claude Code **en la carpeta del ejercicio**, no en la raíz del repositorio.

| Si abres Claude Code en… | Trabajas en… |
|---|---|
| la raíz del repositorio | la Academia: documentación, gobernanza y material del taller |
| `projects/financial_accounting/` | el ejercicio de contabilidad financiera |

## Pasos (Claude Desktop, pestaña Code)

1. Clona el repositorio (ver `README.md`).
2. En Claude Desktop, abre la pestaña **Code** e inicia una sesión nueva.
3. Como carpeta de trabajo, selecciona la carpeta del ejercicio, por ejemplo
   `P008_Governed_AI_Academy\projects\financial_accounting`.
4. Pídele al agente que recupere el contexto antes de empezar, por ejemplo: «Recupera el contexto de este ejercicio
   y dime qué instrucciones aplican».

## Qué instrucciones recibe el agente

Al abrir una carpeta de ejercicio, Claude Code también lee las instrucciones de la Academia que están en las carpetas
superiores. Por eso las instrucciones de la Academia declaran su propio alcance: dentro de un ejercicio solo aportan
tres obligaciones —la política de contenido público, la disciplina de Git y publicación, y el límite del
repositorio—; todo lo demás lo decide la gobernanza del ejercicio.

La configuración de permisos (`.claude/settings.json`) **no** se hereda de la raíz: cada ejercicio tiene la suya.
El ejercicio financiero ya tiene su punto de entrada (`projects/financial_accounting/CLAUDE.md`) y sus permisos; en
una sesión abierta en esa carpeta se observó que se cargan sus instrucciones y las de la Academia, y que la lectura de
`projects/financial_accounting/tools/` queda bloqueada (`.ai/knowledge/environment/claude_code_instruction_discovery.md`).

## Qué no hacer

- No abras la raíz del repositorio para trabajar en un ejercicio: el agente aplicaría la gobernanza de la Academia
  en lugar de la del ejercicio.
- No mezcles dos ejercicios en la misma sesión.
- No uses datos reales: los ejercicios trabajan solo con datos sintéticos.
