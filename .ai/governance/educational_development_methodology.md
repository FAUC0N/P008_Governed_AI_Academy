# Metodología educativa de desarrollo gobernado asistido por IA

| Campo | Valor |
|---|---|
| Estado | Versión introductoria establecida por P008-FOUNDATION-001 — pendiente de aceptación del Owner |
| Audiencia | Participantes, instructores y agentes que preparan material educativo |
| Relación con otras autoridades | Las reglas operativas del repositorio están en `.ai/governance/project_architecture_governance.md`; este documento no las repite |

## Cómo leer este documento

Cada concepto tiene dos partes:

- **Explicación** — texto introductorio para aprender el concepto. Es interpretación educativa, no una regla.
- **En este repositorio** — dónde se aplica el concepto en P008 y cuál es la autoridad normativa que lo rige.

La única declaración de dirección del Owner incluida en esta metodología es la filosofía rectora, documentada en
`docs/philosophy/governing_philosophy.md`. Todo lo demás es explicación o propuesta metodológica.

---

## Visión general

La metodología recorre un ciclo: una persona **conceptualiza** el rumbo, **materializa** ese rumbo en contexto
persistente, la **metodología** estructura el camino y la **gobernanza** conduce la ejecución hacia el objetivo.
El agente de IA trabaja dentro de ese marco: aporta iniciativa técnica, pero no sustituye la dirección humana.

```text
Dirección humana → Conceptualización → Materialización (contexto)
        → Arquitectura y contratos → Implementación con agentes
        → Validación con evidencia → Conocimiento y continuidad → Iteración controlada
```

## 1. Dirección y autoridad humana

**Explicación.** Una persona define el objetivo, acepta los resultados y decide lo que no es técnico: alcance,
publicación, licencias, riesgos. La IA amplía la capacidad de ejecución; no transfiere la responsabilidad.

**En este repositorio.** Decisiones reservadas al Owner y criterios de escalamiento:
`project_architecture_governance.md` §6.

## 2. Conceptualización

**Explicación.** Antes de pedir código, se piensa el problema: propósito, usuarios, límites, criterios de éxito.
Un buen concepto responde *qué* y *para qué* antes de *cómo*.

**En este repositorio.** El propósito y las fases del proyecto están en `.ai/governance/P008_MASTER_PLAN.md`.

## 3. Materialización

**Explicación.** Lo que solo existe en una conversación se pierde. Materializar es escribir el concepto en archivos
del proyecto —planes, contratos, reglas— para que cualquier sesión futura, humana o de IA, pueda recuperarlo.

**En este repositorio.** La estructura `.ai/` contiene la memoria gobernada del proyecto
(`project_architecture_governance.md` §4).

## 4. Contexto

**Explicación.** Un agente de IA solo sabe lo que tiene en su contexto. Dar contexto no es escribir un prompt más
largo, sino organizar el proyecto para que el agente encuentre, en orden, lo que necesita: identidad, reglas,
estado actual y archivos reales.

**En este repositorio.** Orden de recuperación de contexto: `project_architecture_governance.md` §5; skill
`session-context-recovery`.

## 5. Gobernanza

**Explicación.** La gobernanza define quién decide qué, qué fuente manda cuando dos documentos discrepan y cómo se
demuestra que algo está terminado. Debe ser proporcional: suficiente para dirigir, no tanta que paralice.

**En este repositorio.** Jerarquía de autoridad y niveles de gobernanza: `project_architecture_governance.md` §2–§3.

## 6. Arquitectura

**Explicación.** Decidir responsabilidades y ubicaciones antes de escribir evita que el código o la documentación
crezcan por acumulación. Cada parte tiene una razón para cambiar y una sola fuente de verdad.

**En este repositorio.** Principios y reglas de ubicación: `project_architecture_governance.md` §4 y §7.

## 7. Contratos

**Explicación.** Un contrato describe de forma verificable lo que un componente debe hacer: entradas, salidas,
invariantes y criterios de aceptación. Permite al agente implementar sin adivinar y a la persona validar sin leer
cada línea.

**En este repositorio.** Los contratos de cada ejercicio pertenecen a su gobernanza de nivel 2
(`project_architecture_governance.md` §3.2), que se establecerá en la Fase 2.

## 8. Agentes

**Explicación.** Un agente de IA ejecuta tareas de varios pasos: lee archivos, propone cambios, ejecuta comandos y
reporta. Las instrucciones persistentes del proyecto (por ejemplo, un archivo CLAUDE.md) le indican dónde está la gobernanza;
no deben copiarla.

**En este repositorio.** Configuración nativa del agente: `project_architecture_governance.md` §14.

## 9. Herramientas y MCP

**Explicación.** Las herramientas amplían lo que el agente puede hacer; el *Model Context Protocol* (MCP) es una
forma estándar de conectarle herramientas y fuentes de datos externas. Cada herramienta añadida es también una
responsabilidad: permisos, datos expuestos y verificación.

**En este repositorio.** No se configura ningún servidor MCP en la Fase 0. Su configuración se planifica en la
Fase 1 (`P008_MASTER_PLAN.md` §5).

## 10. Implementación

**Explicación.** El agente implementa dentro de una asignación autorizada, con la solución coherente más pequeña
que cumple el objetivo, sin ampliar el alcance por su cuenta.

**En este repositorio.** Iniciativa técnica y límites: `project_architecture_governance.md` §6 y §8.

## 11. Validación

**Explicación.** «Funciona» no es una evidencia. Validar es ejecutar comprobaciones reproducibles y reportar el
resultado real, incluidos los fallos. Que un archivo exista no demuestra que se comporte como se espera.

**En este repositorio.** Vocabulario de resultados y estados: `project_architecture_governance.md` §9; comprobaciones
en `scripts/validation/`.

## 12. Evidencia

**Explicación.** Cada afirmación importante debe poder rastrearse a algo verificable: un comando y su salida, un
archivo, una observación registrada. La evidencia permite que otra persona confíe en el resultado sin repetir todo
el trabajo.

**En este repositorio.** Cierre basado en evidencia: `CLOSEOUT_CHECKLIST.md`.

## 13. Preservación del conocimiento

**Explicación.** Lo aprendido y verificado en una sesión se convierte en conocimiento reutilizable, separado de las
reglas, los procedimientos y la narrativa histórica.

**En este repositorio.** Registro y criterios de admisión: `.ai/governance/knowledge_registry.md`.

## 14. Continuidad de sesión

**Explicación.** Las sesiones terminan; el proyecto continúa. Un traspaso (*handoff*) deja escrito qué se hizo, qué
falta y cuál es el siguiente paso, para que la próxima sesión empiece desde hechos y no desde la memoria.

**En este repositorio.** Traspasos en `.ai/handoffs/`; estado actual en `PROJECT_MANIFEST.md`
(`project_architecture_governance.md` §11).

## 15. Iteración controlada

**Explicación.** Se avanza en incrementos pequeños, cada uno validado y documentado. Las ideas nuevas se registran
como propuestas y se incorporan por decisión, no por inercia.

**En este repositorio.** Evolución controlada: `project_architecture_governance.md` §8.

---

## Propuestas metodológicas futuras

Pendientes de decisión del Owner; no están en vigor:

- Plantillas para participantes (asignación integrada, contrato, traspaso), previstas en la Fase 3.
- Una guía de ejercicios progresivos que recorra el ciclo completo con cada proyecto educativo.
