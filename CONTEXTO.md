# Orden — continuidad del prototipo HTML

Actualizado: 2026-12-16
Versión de partida verificada: V62
Versión actual publicada por build: V72.10
Repositorio: factpro/html
Rama principal: main
Archivo maestro: index.html (base); pos-build.cjs integra los módulos y genera dist/index.html. Análisis de ventas: analisis-ventas.html.
Referencia previa a V72.10: 52f66ec357fcbda689ab80909c336a9147d30767 (V72.09). Consultar main para el último commit.

## Objetivo

Mantener un único prototipo HTML integrado de Orden, accesible por navegador y publicado para revisión de los desarrolladores. Este archivo es un prototipo de interfaz; no asumir que sus datos de ejemplo, cálculos o interacciones equivalen a servicios de producción.

## Cómo continuar desde cualquier chat

1. Consultar la rama main y su último commit real antes de editar.
2. Leer este archivo y CHANGELOG.md; inspeccionar el index.html existente y la sección concreta solicitada.
3. Modificar únicamente el alcance solicitado, preservando el resto de los módulos, navegación, rutas compartibles y comportamiento.
4. No reconstruir el sistema ni sustituir módulos aprobados por ejemplos nuevos. No usar una copia antigua del HTML si GitHub tiene una más reciente.
5. Verificar el diff y probar las rutas, botones, formularios y tamaños de pantalla afectados; comprobar que no haya regresiones en el encabezado compartido.
6. En un cambio funcional o visual, incrementar la versión global y sincronizar el título, navegación y referencia de descarga; actualizar las versiones de los módulos afectados cuando existan. Cambios exclusivamente documentales no incrementan la versión del HTML.
7. Actualizar CHANGELOG.md con fecha, versión y cambios reales. Actualizar este documento si se aprueba una regla nueva o cambia la referencia del HTML.
8. Publicar los cambios autorizados en GitHub. Cuando corresponda, comprobar la publicación de Vercel y comunicar la URL real y el estado; no afirmar que se publicó sin verificarlo.

## Diseño y reglas de continuidad

- Un solo HTML integrado; mantener encabezado y navegación compartidos.
- Mantener fondo general #f8fafc, interfaz compacta y legible, alineación consistente, espacios proporcionados y botones sin márgenes innecesarios.
- Conservar el encabezado compacto (V60: 48 px) y la barra lateral compacta; evitar espacio vacío lateral y divisiones visuales innecesarias.
- Botón Crear (V63): estilo compacto, base clara, icono azul degradado, hover suave; conservar el menú desplegable y su lógica.
- Mantener el menú con descarga del HTML actual y las rutas compartibles.
- No restaurar el asistente flotante retirado en V54 ni los botones independientes de filtros retirados en V62 sin solicitud explícita.
- Encabezados de tablas: tipografía compartida de 13 px (12 px en espacios estrechos), peso 600 y color #374151; mantener compactos los listados.
- En listados, integrar acciones relacionadas con la tabla sin crear barras adicionales innecesarias.
- Priorizar escritorio, tablet y móvil; reutilizar los mismos componentes y acciones; adaptar la distribución sin duplicar lógica. Mantener áreas táctiles y evitar desbordamiento horizontal de los controles.
- Cobrar/Pagar deben invocar el mismo modal de Ingresos y egresos con documentos seleccionados, no construir formularios paralelos. Mantener un solo movimiento de dinero y actualizar saldos por asignación.
- No inventar reglas tributarias, contables o de negocio ni presentar simulaciones como integraciones reales. Distinguir funciones implementadas, prototipos y pendientes.

## Fuente de verdad

El contenido de index.html y los commits del repositorio prevalecen sobre recuerdos de conversaciones o versiones anteriores. Si un requisito no está reflejado en el código o en documentación aprobada, identificarlo como pendiente de confirmar, no como funcionalidad existente.

Este repositorio es público. No registrar credenciales, datos de clientes, información personal ni conversaciones privadas en estos archivos.

## Instrucción breve para un chat nuevo

Continúa el prototipo HTML de Orden desde factpro/html, rama main. Lee CONTEXTO.md y CHANGELOG.md, revisa la última versión de index.html y aplica solo el cambio que solicite. Mantén las funciones y el diseño existentes; actualiza la versión y el historial cuando corresponda.
