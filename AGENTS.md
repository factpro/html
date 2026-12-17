# Orden HTML — instrucciones de continuidad

Proyecto: Orden HTML (`orden-html`).
Repositorio único: `factpro/html`. Rama principal: `main`.
URL habitual del prototipo: https://orden-html.vercel.app/

No confundir este repositorio con `orden-web`, PartnerPro ni otros proyectos.

## Antes de cualquier actualización

1. Consultar el último commit real de `main`, sincronizar el estado vigente y respetar cambios existentes.
2. Leer `CONTEXTO.md` (memoria oficial), `CHANGELOG.md` (historial) y la documentación del módulo afectado en `docs/`. Revisar el código actual de la funcionalidad antes de modificarla.
3. Continuar desde esa versión, nunca desde un HTML descargado antiguo ni reconstruyendo el proyecto desde cero. Mantener las rutas, funcionalidades, integraciones, diseño y módulos no solicitados.

## Cada actualización

- Aplicar únicamente el alcance pedido; reutilizar controles, estilos, modales y lógica existentes. No duplicar movimientos ni inventar cuentas, fórmulas, reglas legales o funcionalidades.
- Conservar la interfaz integrada y responsive; revisar escritorio, laptop, tablet y móvil cuando el cambio afecte visualmente la interfaz.
- Ejecutar `node pos-build.cjs` y las pruebas pertinentes cuando cambie el código; inspeccionar el diff y registrar pruebas realmente efectuadas y limitaciones.
- En cambios funcionales o visuales, incrementar y sincronizar la versión global según CONTEXTO.md. No incrementar la versión del HTML por cambios exclusivamente documentales.
- **Actualizar CONTEXTO.md y CHANGELOG.md en la misma actualización que cualquier cambio del proyecto**: fecha, versión/estado vigente, alcance, decisiones, archivos o módulos afectados, validaciones y pendientes relevantes. Mantener documentación específica de `docs/` si cambian sus reglas. No perder historial ni duplicar memoria.
- Subir código y documentación juntos al repositorio en la rama autorizada, sin sobrescribir cambios ajenos ni hacer push forzado. Verificar el commit y, cuando corresponda, el despliegue. Mantener la URL habitual del proyecto.
- Si una comprobación o publicación no se puede realizar, indicar qué queda pendiente, sin afirmar resultados no verificados.

El código versionado, el historial de Git y las decisiones documentadas prevalecen sobre la memoria de chats. El repositorio es público: no guardar credenciales, datos de clientes ni información personal. Este es un prototipo, no un motor certificado ni una integración de producción.

Estas reglas son comunes para ChatGPT/Codex, Claude, Gemini y otros asistentes o entornos de desarrollo. CONTEXTO.md es la memoria única y no debe sustituirse por un archivo de memoria paralelo.
