# Scripts

Scripts deterministas para mantener y verificar el repositorio. Solo usan herramientas ya presentes en el entorno
de los participantes (Windows PowerShell 5.1 o PowerShell 7, y Git); no instalan dependencias ni modifican archivos.

## Responsabilidades

| Responsabilidad | Ubicación | Estado |
|---|---|---|
| Validación estructural del repositorio | `scripts/validation/check_repository_structure.ps1` | Implementado (Fase 0) |
| Validación automatizada de contenido público | `scripts/validation/check_public_content.ps1` | Implementado (Fase 0) |
| Preparación del entorno del participante | `scripts/setup/` | Diferido — P008-INFRASTRUCTURE-001 |
| Verificación de dependencias (Git, Claude Code) | `scripts/setup/` | Diferido — P008-INFRASTRUCTURE-001 |
| Configuración futura de MCP | por definir en la Fase 1 | Diferido — sin servidores MCP en la Fase 0 |
| Verificación de preparación para el taller | por definir en la Fase 1 | Diferido |

## Uso

Desde la raíz del repositorio:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validation/check_repository_structure.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validation/check_public_content.ps1
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/validation/check_public_content.ps1 -SelfTest
```

`-ExecutionPolicy Bypass` se aplica solo a ese proceso; no cambia la configuración del sistema.

Códigos de salida: `0` sin fallos, `1` fallos encontrados, `2` el script no pudo ejecutarse.

## Limitaciones

- La validación estructural comprueba archivos, referencias y configuración; no demuestra que un agente descubra
  o cumpla las instrucciones.
- La validación de contenido público busca patrones (credenciales, rutas absolutas, configuración insegura y,
  opcionalmente, una lista privada de términos restringidos que se mantiene fuera del repositorio). No reconoce
  información confidencial por su significado: un resultado limpio **no** prueba que no haya contenido restringido.
  La revisión humana descrita en `.ai/governance/public_content_policy.md` §10 sigue siendo obligatoria.
- Los resultados `REVIEW` son un inventario para revisión humana (correos, URL, archivos binarios) y no hacen fallar
  el script.
