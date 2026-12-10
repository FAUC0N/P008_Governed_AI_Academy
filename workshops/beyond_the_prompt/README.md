# Taller: Más allá del prompt

**Inteligencia artificial con gobernanza: contexto, contratos, agentes, validación y continuidad del conocimiento.**

| Dato | Valor |
|---|---|
| Fecha | 10 de diciembre de 2026 |
| Duración | Cuatro horas |
| Sede | IA Center, Ciudad Juárez, México |
| Presentación vigente | [P008_Governed_AI_Academy_Presentation_v1.16.html](P008_Governed_AI_Academy_Presentation_v1.16.html) (v1.16; sustituye a v1.14, que se conserva en el historial de Git) |
| Estado del material | Ver `PROJECT_MANIFEST.md` |

## Propósito

Mostrar que trabajar con un agente de IA va más allá de escribir buenos prompts: un proyecto asistido por IA
funciona mejor cuando tiene dirección humana clara, contexto persistente, contratos verificables, validación con
evidencia y continuidad del conocimiento entre sesiones.

## Ejercicio del taller

El ejercicio es un vehículo para practicar el desarrollo gobernado; no es el objetivo principal del taller.

| Ejercicio | Qué enseña | Ubicación |
|---|---|---|
| Financial Intelligence Studio | Desarrollo gobernado de un dominio de negocio: estados financieros, razones, TREMA y WACC a partir de un caso sintético; extensión de pronóstico ARIMA propuesta | `projects/financial_accounting/` |

La aplicación del ejercicio (vistas F01–F09) está registrada en el repositorio como línea base del producto
(`projects/financial_accounting/app/`); el pronóstico F10 no está implementado. La extensión F10 es el siguiente
ejercicio experimental; su asignación registrada es el prompt `P008-FIN-PROMPT-002` revisión 1.1
([`.ai/prompts/`](../../.ai/prompts/README.md)).

## Presentación y evidencia

| Archivo | Contenido |
|---|---|
| [P008_Governed_AI_Academy_Presentation_v1.16.html](P008_Governed_AI_Academy_Presentation_v1.16.html) | Presentación del taller, autocontenida: se abre en un navegador sin servidor ni conexión. Incluye el caso de negocio, las dos implementaciones originales del primer experimento comparativo, el prompt común, el prompt de la extensión de pronósticos (P008-FIN-PROMPT-002 r1.1, para consultar y copiar), el estudio comparativo y los códigos QR del repositorio y de contacto del expositor |
| [evidence/P008_Financial_Intelligence_Studio_Comparative_Study_v1.0.html](evidence/P008_Financial_Intelligence_Studio_Comparative_Study_v1.0.html) | Estudio comparativo v1.0 del primer experimento (implementación aislada frente a gobernada), evidencia histórica |

Las implementaciones incrustadas son la evidencia original de la primera entrega y no se modifican. Ningún archivo de
esta carpeta se copia a los espacios de implementación de una comparación. Licencias por componente, incluidas las
exclusiones (fotografía del expositor, logotipos y capturas de producto): [LICENSE-DOCS.md](../../LICENSE-DOCS.md).

## Requisitos para participantes

Los requisitos vigentes están en la sección *Requisitos para participantes* del `README.md` principal.

## Pendiente

La agenda detallada, la guía del instructor y el material de cada bloque se definirán en las fases 1 a 3 del plan
(`.ai/governance/P008_MASTER_PLAN.md`).
