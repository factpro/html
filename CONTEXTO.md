# Orden — continuidad del prototipo HTML

Actualizado: 2026-12-24
Versión de partida verificada: V62
Versión actual del build: V72.70
Repositorio: factpro/html
Rama principal: main
Archivo maestro: index.html (base); pos-build.cjs integra los módulos y genera dist/index.html. Análisis de ventas: analisis-ventas.html.
Base verificada para V72.70: 7d0edea7b30702a79ded21b11d3a5800b351f6ec (V72.69). Consultar main para el último commit.

## Objetivo

Mantener un único prototipo HTML integrado de Orden, accesible por navegador y publicado para revisión de los desarrolladores. Este archivo es un prototipo de interfaz; no asumir que sus datos de ejemplo, cálculos o interacciones equivalen a servicios de producción.

## Cómo continuar desde cualquier chat

1. Consultar la rama main y su último commit real antes de editar.
2. Leer AGENTS.md, este archivo y CHANGELOG.md, así como la documentación del módulo pertinente en docs/; inspeccionar el index.html existente y la sección concreta solicitada.
3. Modificar únicamente el alcance solicitado, preservando el resto de los módulos, navegación, rutas compartibles y comportamiento.
4. No reconstruir el sistema ni sustituir módulos aprobados por ejemplos nuevos. No usar una copia antigua del HTML si GitHub tiene una más reciente.
5. Verificar el diff y probar las rutas, botones, formularios y tamaños de pantalla afectados; comprobar que no haya regresiones en el encabezado compartido.
6. En un cambio funcional o visual, incrementar la versión global y sincronizar el título, navegación y referencia de descarga; actualizar las versiones de los módulos afectados cuando existan. Cambios exclusivamente documentales no incrementan la versión del HTML.
7. Actualizar este archivo (CONTEXTO.md, memoria oficial) y CHANGELOG.md en cada actualización, incluidos cambios pequeños: fecha, versión, alcance, estado vigente, nuevas decisiones, pruebas realizadas y pendientes relevantes. Mantener los detalles de docs/ si cambian sus reglas; guardar código y memoria juntos en Git.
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

Continúa el prototipo Orden HTML (https://orden-html.vercel.app/) desde factpro/html, rama main; no confundir con otros repositorios. Lee AGENTS.md, CONTEXTO.md y CHANGELOG.md, revisa la última versión de index.html y aplica solo el cambio solicitado. Mantén las funciones y el diseño existentes; actualiza la versión cuando corresponda, la memoria y el historial en cada cambio. Los archivos CLAUDE.md y GEMINI.md remiten a estas mismas instrucciones para otros asistentes.


## Personal — navegación (V72.25)

- App > Personal abre Trabajadores directamente; se retira Resumen del menú lateral y de los accesos rápidos móviles. Los enlaces anteriores a /personal y /#/personal continúan funcionando y llevan a /#/personal/trabajadores.
- El acceso de salida conserva su posición, diseño y acción, con el texto «Volver». Se mantienen las demás vistas y el diseño existente.
- Build y siete pruebas existentes (incluida la regresión de navegación de Personal) ejecutados correctamente. No se pudo ejecutar el navegador local por falta del binario de Chromium; queda pendiente una revisión visual en dispositivos reales.

## PersonalPRO — tres experiencias

- Administración: `/#/personal/asistencia` — tablero, filtros, horarios, incidencias, mensual, revisión y configuración por empresa.
- Trabajador: `/personalpro/` — interfaz web responsive independiente apta para envolver en WebView; solo marcaciones, horario, historial y QR individual.
- Tablet/mostrador: `/personalpro/kiosko/` — identificación por código o QR, captura de foto según configuración y reinicio de sesión de marcación después de confirmar.
- Las tres usan el mismo estado demo por empresa (`orden.hr.demo.v1.<id>`) en el navegador. Los códigos iniciales son 1001, 1002 y 1003. Las marcas nuevas no se aprueban automáticamente; la foto es evidencia y no reconocimiento facial. Para producción se requiere backend con autorización por rol/empresa, vinculación de dispositivo, hora de servidor, QR firmado y de un solo uso, almacenamiento privado de fotos, consentimiento/retención y WebView con permisos de cámara. No usar esta demo para registrar personas reales.

## Régimen laboral por empresa

- Personal > Configuración > Régimen laboral de empresa: vigencias por empresa, referencia REMYPE cuando corresponda y sustento. No es el régimen tributario.
- Alta del trabajador y nuevo contrato muestran el régimen aplicable sin selector. Las incorporaciones heredan la vigencia por fecha; las renovaciones conservan el régimen registrado y las regularizaciones documentadas. Remuneraciones no crea contratos.
- Mantener contratos y planillas aprobadas como históricos; las excepciones se registran por separado, con sustento y vigencia mensual. La configuración inicial microempresa es únicamente demostrativa. No se valida el REMYPE real ni se resuelve automáticamente la elegibilidad legal.

## Integración Personal / Movimientos

- La especificación de negocio y fórmulas está en docs/personal-peru.md, accesible en /#/personal/formulas. No sobrescribir tasas o reglas históricas; distinguir prototipo de producción.
- personal-rules.js centraliza cálculos referenciales y validación de asignaciones en centavos; personal-integracion.js amplía ciclos de vida en Personal; personal-finance.cjs conecta al modal compartido de Movimientos. No crear segundo libro financiero.
- Los egresos individuales/masivos de planilla y de beneficios y desembolsos, e ingresos de devolución, usan hrCompany + hrLinks para asignaciones y saldo. Anular movimiento reabre obligaciones; anular planillas sin pagos revierte deducciones. Históricos no se vuelven a pagar sin conciliación.
- Probar con node pos-build.cjs y node personal-integration.test.cjs, personal-regime.test.cjs, personalpro.test.cjs, sunat.test.cjs. Sigue siendo demo local, no ejecución de banca ni motor laboral certificado.

## Préstamos empresariales

- Finanzas > Préstamos: contratos nuevos, saldos vigentes y refinanciación directa. Cronograma estimado o datos reales del banco; diferencia de capital debe ser cero. Fórmulas visibles y especificación en docs/prestamos.md.
- Reutilizar Movimientos para desembolsos y pagos, con loanCompany y loanLink. Cuentas por pagar, Bancos y cajas, flujo y balance usan registros compartidos, sin duplicar movimientos. Simulación local; no contabilidad ni integración bancaria certificadas. Ejecutar node pos-build.cjs y node prestamos.test.cjs.

- V72.18: cronograma oficial por defecto; cuadrícula editable y pegable, cuota/saldo declarados independientes, conciliación de céntimos con confirmación explícita y original conservado. No cargar información bancaria real en el repositorio público.

- V72.19: generación de cuotas estimadas editables, cronograma completo de vigentes con pagos previos por componente, saldo al corte sin duplicación de caja, PDF local en IndexedDB por compañía/préstamo.

- V72.20: pago desde cuota/Cuentas por pagar o desde el mismo Nuevo egreso, con conceptos de financiación y montos editables; cronograma confirmado visible con cuotas con abonos bloqueadas y correcciones auditadas de cuotas sin pagos. No se crean códigos contables ficticios.

## Almacenamiento

- Aplicaciones > Almacenamiento permite activar, abrir y desactivar por empresa. Su acceso va en el menú desplazable antes de Ajustes, no en el pie fijo. Desactivar oculta el acceso del menú sin borrar archivos, descargas ni afectar Descarga masiva de Reportes.

## Análisis de ventas

- Aplicaciones > Análisis de ventas permite activar, abrir y desactivar por empresa; desactivado inicialmente. Solo las empresas habilitadas ven el acceso bajo Reportes; la desactivación no modifica ventas ni reportes guardados.


## Personal — motor V72.26
- Usar personal-payroll-engine.js como motor matemático común y personal-payroll-ui.js como integración; casos y fuentes en docs/personal-peru.md, pruebas en personal-payroll.test.cjs. Mantener datos por empresa y vigencia. RMV 1,230 desde 01/10/2026, UIT 2026 5,500; no inventar parámetros 2027, exigir fuente oficial y vigencia para aprobar.
- Ficha: código, motivo de cese, horario, familia acreditada, remunerativos fijos, AFP/CUSPP, salud, SIS/EPS/Vida Ley/SCTR, CTS, saldos iniciales y cortes previos. Novedades del período separadas de marcaciones y de caja. Sueldo segmentado por vigencia; revisión de casos especiales. Cuarta por honorarios en simulador separado; primera/tercera no son impuestos de planilla. Ocultar PLAME de navegación y redirigir antiguo acceso a Configuración.
- Beneficios: sugerencias desde meses aprobados, promedios y saldos; liquidación propuesta por cese con confirmación y descuento de pagos previos; no automatizar causal de indemnización. No confundir demo con certificación laboral.
- Finanzas: retenciones y aportes tienen obligaciones por concepto/trabajador, pagan con Egreso compartido (hrLinks authority), pagos de netos separados, anulación protege obligaciones pagadas. Paneles de datos reales en Flujo/Por pagar/Balance operativo, separados de los datos de simulación para no duplicar. Pendiente unificar reportes globales y validar liquidaciones especiales. Revisar docs antes de modificar.

## Personal — aprobación del ejemplo V72.27
- En Planillas, las alertas del motor aparecen también dentro del borrador con acceso a ficha, asistencia del trabajador/período y tablas legales. Recalcular borrador está disponible explícitamente tras corregir datos.
- Preparar ejemplo, previa confirmación, completa únicamente datos faltantes de trabajadores identificados como demo (AFP Habitat/Flujo si faltan y existe tabla del período; ONP si sistema indefinido) y revisa marcas completas precargadas con origen demo inequívoco, sin autorizar extras ni tocar marcas editadas/reales. Recalcula la línea afectada del borrador, sin aprobarlo ni mover dinero. No modifica meses con aprobados posteriores. El tercer trabajador inicial usa ONP de ejemplo. No se relajan validaciones reales ni se fabrican tasas futuras.
- En planilla aprobada: Pagar por trabajador o Pago masivo con selección; ambos conservan Egreso compartido. Pruebas automatizadas de recuperación del ejemplo y regresión; pendiente revisión visual en navegador local.

## Personal — editor de conceptos automático V72.28
- Un único editor de borrador: base del período editable (excepción mensual, no cambia el contrato), comisiones/bonos, novedades, AFP/sistema/modalidad, salud y otros datos por período. Los porcentajes y los conceptos derivados son resultados, no inputs; el cálculo es inmediato. Las horas se obtienen de asistencia aprobada o totales por tramo autorizados cuando se usa Manual. Los descuentos de adelantos/préstamos se calculan por sus saldos/cuotas, no se duplican.
- payInputs por trabajador/período guarda solamente diferencias de la ficha y ajustes de base/horas; payNovelties sigue siendo la única fuente de novedades. Los cambios en ficha, remuneración, asistencia, tablas, préstamos y novedades refrescan borradores al guardar y al abrir Planillas. Se conservan aprobados, sus tasas y pagos.
- Tabla AFP central por devengo: fondo, prima con tope, flujo sobre remuneración; saldo anual informativo sin descuento al sueldo. SBS dic 2026: saldo Habitat 1.25%, Integra 0.78%, Prima 1.25%, Profuturo 0.68%. Los datos legales futuros necesitan fuente vigente; el HTML no tiene sincronizador SBS en servidor. Contrato de ingestión, fórmulas y pruebas en docs/personal-peru.md.

- V72.29: prueba real del editor web V72.28 con Andrea, base 5,000, flujo 4,358 neto, saldo 4,431.50 neto y guardado comprobados. Eliminada revisión manual duplicada de la capa histórica: líneas con motor completo y sin alertas se validan por cálculo; incidencias pendientes conservan bloqueo/revisión explícita. Contador muestra validados. Prueba de la cadena real de aprobación y preservación de aprobados.

## Aplicaciones — V72.30

- El acceso de navegación y la cabecera de Herramientas pasan a Aplicaciones. Se conserva la ruta `/#/marketplace`, los estados por empresa y el enlace de Ajustes > Aplicaciones.
- V72.30 incorporó Restaurante al catálogo como tarjeta estática. V72.31 sustituye ese comportamiento: desactivado de inicio, permite activar, abrir y desactivar por empresa. Aparece en Mis aplicaciones, Ajustes > Aplicaciones y el menú desplazable solo si está activo. Ruta `/#/restaurante` vacía, sin funciones, registros ni operaciones de negocio; sin acceso cuando está desactivado. Resto de tarjetas intactas.
- Build y ocho suites automatizadas correctas; regresión de etiquetas, catálogo, búsqueda y filtro Mis aplicaciones en sales-report.test.cjs. Revisión visual local pendiente: ejecutable Chromium no disponible.

- V72.31: build y ocho suites automatizadas correctas, incluyendo ciclo Restaurante, persistencia, aislamiento por empresa, ruta protegida, vista vacía y filtros. Pendiente revisión visual en tablet y móvil.

## Restaurante — espacio independiente V72.32

- Activar Restaurante conserva su estado por empresa. Entrar desde el catálogo o menú abre Salas y mesas (ruta `/#/restaurante/salas-y-mesas`); `/#/restaurante` continúa como acceso compatible. Menú propio con Volver, Punto de venta, Caja, Salas y mesas, Comandas, Modificadores, Zonas de producción e Impresoras. Todas las subrutas quedan protegidas por el estado de activación.
- Punto de venta y Caja reutilizan exactamente los marcos existentes venta y caja; no duplicar el catálogo, ventas, pagos, estado de caja ni operaciones. El POS mantiene su modo de menú ocultable y se accede desde Restaurante sin habilitar el acceso independiente POS por defecto. Las cinco vistas específicas permanecen vacías, sin implementar mesas, comandas ni flujos de restaurante.
- Accesos rápidos móviles: POS, Mesas, Caja y Más (abre menú propio). Volver retorna al inicio de Orden. Build y ocho suites automatizadas correctas: rutas, filtros, estado por empresa, navegación Personal preservada y reutilización de marcos. Pendiente revisión visual tablet/móvil.

## Restaurante — POS compartido V72.33

- Al activar Restaurante aparecen tres pestañas POS, Mesas y Pedidos en el único POS existente (incluido acceso retail activo); si se desactiva, vuelve al POS retail. Entrada Restaurante ahora abre el POS; Salas y mesas abre la misma vista con la pestaña Mesas. No se duplica venta ni caja.
- Mesas por establecimiento/salón de ejemplo, apertura con mesero/comentario, conservación de carritos por mesa, confirmación y precuenta imprimible local. Pedidos de delivery o recojo con tablero Pendiente, En preparación, Listo, Entregado. Confirmación y modificaciones de orden no generan movimientos; solo el cobro compartido registra venta y vincula restaurantOrderId. Estado del pedido separado de cobro; mesa se libera al cancelar o registrar la venta. Otros espacios de Restaurante permanecen vacíos.
- restaurant-pos.cjs contiene el estado y controlador, integrado al cierre de pos() de pos-build.cjs; restaurant-pos.css adapta el layout. Datos de ejemplo persistidos por empresa; no integración real de cocina/impresión, multiusuario, reparto ni configuración de plano. Especificación y limitaciones en docs/restaurante-pos.md. Build y nueve suites correctas, incluyendo mesas únicas, confirmación/revisión, cobro único, entrega, cancelación, almacenamiento e aislamiento. Verificación visual de responsive pendiente.

## Restaurante — navegación compacta V72.34

- El modo Restaurante solo muestra Mesas y Pedidos. La entrada abre Mesas; el catálogo y cobro compartidos solo aparecen desde una orden. Se ocultan las pestañas retail y el alta de venta rápida mientras Restaurante está activo, sin eliminar borradores; al desactivar, retail vuelve a su estado normal.
- Selector integrado dentro de la fila de filtros del tablero (persistente al desplazar), y reutilización del espacio de pestañas del catálogo al editar; la cabecera existente del carrito en móvil también permite volver a Mesas/Pedidos. Sin banda fija en blanco ni reserva de 55 px. Botones táctiles y filtros adaptables, con selector a ancho completo en móvil. Dock del espacio Restaurante: Mesas, Pedidos, Caja, Más; acceso directo `/#/restaurante/pedidos` al mismo marco de venta. Ruta POS anterior compatible; no se modifica la lógica de cobro, confirmación ni persistencia.
- Build y nueve suites correctos, con regresiones de navegación, rutas y estado. Prueba visual en tablet y móvil físicos pendiente; binario Chromium local no disponible.


## Restaurante — Panel de cocina V72.35

- Panel de cocina independiente, disponible con Restaurante activo: menú Restaurante > Panel de cocina o menú de usuario > Simular usuario de cocina. La sesión demo Cocinero ocupa toda la pantalla y restringe la navegación directa e historial al panel; Salir de demo vuelve a Mesas. Sin menú general, caja, precios, clientes, cobros ni facturación. No es autenticación ni autorización real.
- Las comandas provienen de revisiones confirmadas del modelo compartido del POS, por empresa. No aparecen borradores. El filtro de establecimiento y Por preparar/Listas organizan tarjetas táctiles por mesa, delivery o recojo, con cantidades, comentario, antigüedad, preparación por producto, Preparar todo y Finalizar preparación. Cocina refleja preparación en Mesas y Pedidos; cobrar/liberar mesa no elimina preparación pendiente. Confirmar otra revisión reinicia preparación con la nueva instantánea; las modificaciones sin confirmar no se muestran.
- Sincronización local mediante almacenamiento compartido, actualización antes de mutar y eventos de storage; no equivale a sincronización multiusuario en dispositivos distintos. Zonas, impresoras, modificadores y gestión de comandas siguen sin implementar. Para producción: ACL efectiva por usuario, establecimiento y zona; actualizaciones de cocina y POS con transacciones/versionado, cancelaciones y cambios incrementales.
- Build y diez suites correctos, incluida restaurant-kitchen.test.cjs (instantánea, revisión, privacidad visual, estados, pago independiente, empresa y navegación del rol). Revisión en dispositivos físicos pendiente.


## Restaurante — navegación superior V72.36

- Mesas y Pedidos accesibles siempre desde la parte superior de tablero, edición y carrito móvil. En escritorio se integran junto al buscador sin agregar una fila; cuando el panel de catálogo es estrecho pasan a dos botones de ancho proporcional encima de la búsqueda. En carrito móvil aparecen antes de los campos, con altura táctil de 44 px. Sin selector inferior duplicado; pestañas abiertas preservadas.
- Indicador activo según el tipo de orden; ambos botones regresan a su tablero y guardan cambios locales. Las acciones de navegación usan el shell para mantener título, URL, historial y dock coherentes; al terminar cobro/cancelación vuelve al tablero correspondiente. Confirmar orden permanece en edición para permitir precuenta o cobro, con salida superior disponible. Sin cambios a cocina, catálogo, modelo, ventas ni retail.
- Build y diez suites automatizadas correctos; revisión visual en dispositivos físicos pendiente.


## Restaurante — Órdenes, comandas incrementales e historial V72.37

- Entrada Restaurante abre Órdenes (`/#/restaurante/ordenes`), listado integrado con base de controles de Documentos, vista Kanban alternativa, tarjetas móviles y filtros de búsqueda, periodo, tipo, establecimiento, estado y ámbitos En curso/Historial/Todas. En curso muestra por defecto todos los periodos para no perder pendientes de días anteriores. Detalle en modal: productos, cocina, cantidades preparadas, hora de inicio y fin por producto/comanda, eventos, estado de atención, cobro y comprobante vinculado. Historial no mezcla canceladas/finalizadas con el tablero activo.
- El nuevo módulo lee el mismo modelo por empresa, no crea otro POS ni otra venta/libro. Abrir orden/Nuevo pedido navega al marco venta existente. Selector superior añade Órdenes a Mesas y Pedidos; dock móvil agrega Órdenes. Cocina se abre en nueva pestaña desde menú y Órdenes; mantiene perfil exclusivo demo. El estado actual es local, no seguridad ni sincronización real entre dispositivos.
- Confirmar guarda una revisión y genera solo incrementos de cantidades como comandas nuevas. Los ajustes negativos conservan cantidades originales, preparación e historial; se retiran primero cantidades pendientes y después las preparadas. Cambios sin confirmar no llegan a cocina. Se registran inicio, fin, despacho, entrega/servicio, cancelación y venta; registros anteriores se migran sin inventar horas. Cocina: pulsación comienza producto, segunda termina; Iniciar todo / Terminar todo / Finalizar preparación. El avance usa unidades, no filas.
- Atención y cobro independientes: delivery Lista → En reparto → Entregada; recojo Lista → Entregada; mesa Lista → Servida (puede pedir más antes de cobrar). Cierre operativo cuando se registra venta y se sirve/entrega, aunque sea crédito; estado de cobro se consulta de la venta y movimientos existentes. Cobrar libera mesa como antes y no borra comandas. No inventar pagos ni afectar caja al cambiar estados operativos.
- Build y once suites correctos, incluida nueva restaurant-orders.test.cjs (comandas, parciales, cantidades retiradas, tiempos, entrega, cierre, persistencia y rutas). Revisión visual en dispositivos físicos pendiente. Pendiente backend con identidad del operario, sincronización multiusuario y control de concurrencia por revisión/transacción; no se implementan impresoras, modificadores ni zonas.


## Restaurante — Pedidos unificados V72.38

- Decisión vigente: un único módulo Pedidos dentro de Restaurante, independiente de Pedidos comerciales. Reemplaza las anteriores vistas Órdenes y Pedidos del restaurante. Entrada `/#/restaurante/pedidos`; enlaces antiguos de Órdenes redirigen al mismo listado. Menú, selector superior y dock sin Órdenes duplicada; acceso al POS de restaurante desde Mesas o un pedido, ruta anterior Punto de venta compatible.
- Se conserva la vista de V72.37 (Listado/Kanban, filtros, historial, detalle y cocina por producto) y acciones rápidas del Kanban original (Preparar, Marcar listo, Despachar, Marcar entregada, según estado; mesa Marcar servida). Una sola fuente de pedidos, sin migración destructiva ni renumeración. Se visualizan mesa, delivery y para llevar juntos o por filtro.
- Crear pedido usa el formulario existente con establecimiento (prefiere sede filtrada), para llevar/delivery, teléfono, dirección condicional y comentario; si cancela regresa a Pedidos. Abrir desde el listado llama al mismo carrito POS, no a un segundo tablero. El editor de delivery/recojo es una ruta operativa interna; restaurar URL del editor retorna a Pedidos para recuperar el registro. Al salir se guarda borrador y se conserva filtro/vista de Pedidos en el marco.
- Se mantiene Mesas, Caja y Panel de cocina (nueva pestaña), con cobro separado y comandas incrementales sin cambios de modelo. Responsive: barra compacta, tarjetas móvil, columnas adaptativas, botones táctiles y acciones rápidas. Build y once suites verificados; prueba de navegador local no disponible por falta de binario Chromium. Sin backend real ni validación en dispositivos físicos.


## Restaurante — Avisos de cocina y atención V72.39

- Cocina recibe aviso visual y sonido por cada comanda confirmada nueva (mesa, delivery, para llevar, o adicional). Abrir un borrador sin confirmar, cambios de precio sin cantidades nuevas, recargar, cambiar filtros o avanzar productos existentes no disparan sonido nuevo. El aviso corresponde al establecimiento seleccionado; al iniciar el panel se toman las comandas existentes como referencia sin reproducirlas.
- Sonido del Panel de cocina independiente, activo por defecto como preferencia, con botón Activar sonido / Sonido activo / Sonido apagado. El navegador requiere una interacción del usuario para desbloquear audio; pulsar Activar sonido permite probarlo. Se guarda preferencia en la sesión por empresa y se conserva aviso visual aun silenciado.
- Al comenzar una comanda o finalizar toda la preparación de un pedido, el modelo registra evento de historial con ID estable y hora. El puente publica al centro de notificaciones existente (aviso flotante, sonido, contador, leído/no leído), no crea otro centro; respetar preferencias globales. No avisar por cada ítem ni marcar listo si aún hay comandas pendientes. Las adicionales tienen su propio inicio y un nuevo listo global. Avisos de centro enlazan al detalle del pedido. Cocina solo recibe audio nuevo de comandas; no reproduce el centro administrativo.
- Persistencia por empresa en mismo almacenamiento local; deduplicación por ID y bloqueo de publicación entre pestañas cuando Web Locks está disponible. No se generan alertas retroactivas de estados anteriores a V72.39. El sonido del centro se reproduce en pestaña de gestión visible y desbloqueada, incluso con centro abierto. No hay push con navegador cerrado, ni sincronización real entre dispositivos ni roles de destinatarios en servidor. Build y doce suites correctos; audio físico y tamaños reales pendientes de comprobar.

## Restaurante — Pedidos móvil simplificado V72.41

- Hasta 700 px útiles se muestran únicamente dos filas: Pedidos/Mesas y + Pedido, luego búsqueda y Opciones. El estado de consulta se lee junto al contador. En curso/Historial/Todas, Listado/Kanban, los cuatro filtros y Cocina quedan dentro de Opciones, plegadas por defecto. Listo cierra el panel; limpiar conserva búsqueda, alcance y vista. El indicador de filtros activos conserva el resumen. Hasta 360 px, Opciones es un icono con nombre accesible.
- Se reutilizan y trasladan los controles originales al cambiar el ancho; se restauran los mismos nodos en su ubicación de escritorio, sin duplicar eventos ni estado. Sobre 700 px se mantiene la distribución y los filtros visibles. Las tarjetas y carriles móviles de V72.40 se conservan.
- No cambia POS, Mesas, Caja, datos, permisos ni avisos. Build y doce suites correctos; incluida prueba de traslado/restauración de controles y de cierre de Opciones sin perder filtros. Pendiente comprobación visual en dispositivos físicos.


## Menú de navegación V1/V2 — V72.42

- Ajustes > Aplicaciones > Preferencias de interfaz (sección plegada) permite seleccionar Menú V1 (actual, por defecto) o Menú V2 (experimental). La preferencia es local del navegador, no cambia los datos, empresa, ruta ni activación de módulos; reversible sin recarga.
- V2 muestra una barra estrecha de aplicaciones fijadas y el mismo menú contextual que ya existe. Gestión siempre fija; POS, Restaurante, Personal y Almacenamiento aparecen únicamente si están habilitados. Más permite buscar, fijar/desfijar (máximo cinco incluyendo Gestión) y abrir el catálogo. Si no hay aplicaciones independientes habilitadas, se usa una sola barra. No convertir extensiones (Firmas, Recordatorios, Análisis de ventas) ni futuras industrias sin implementar en aplicaciones visibles.
- La barra contextual reutiliza los grupos y submenús originales de Gestión, Personal y Restaurante (verificados byte a byte contra V72.41). V2 agrega únicamente accesos de navegación a rutas existentes para POS y Almacenamiento; no crea otra venta, caja, pedido, módulo, ni cotizaciones inexistentes. El último acceso estable de cada aplicación se conserva en memoria durante la sesión, por empresa; no restaurar el editor de pedido ni la sesión de cocina al cambiar de aplicación. El cambio de aplicación usa el mismo show(), protecciones, historial y marco; Volver y Crear/Listado siguen funcionando.
- En escritorio se utiliza el mecanismo existente de contraer/fijar, hover y salida del menú; contraído queda la barra de aplicaciones. En tablet/móvil se conservan breakpoints, botón de menú, velo, cierre y dock actuales; las dos barras se abren juntas cuando V2 está activo. POS conserva pantalla amplia y drawer, cocina mantiene su sesión exclusiva. V1 conserva su estructura, estilos y comportamiento.
- Integración aislada en menu-navigation.cjs desde pos-build.cjs; documentación docs/menu-navegacion.md. Build correcto y 13 suites automatizadas correctas, incluida menu-navigation.test.cjs (preferencia, activación, selección, fijados, rutas, regreso, sintaxis del host y reglas responsive). Vista previa verificada en Chromium remoto a 1363 × 936: selección V1/V2, submenú Ventas y Listado, contracción/hover/fijación, cambio a Personal, POS amplio y apertura de su drawer, Más y catálogo. Reglas responsive verificadas por pruebas automatizadas; revisión visual en tablet y móvil pendiente (no se dispone de cambio de viewport en el navegador remoto).


## Menú V2 — bloque compacto V72.43

- Corrección visual solicitada: barra de aplicaciones y menú contextual unidos sin separación exterior ni doble borde redondeado; ancho de escritorio 50 + 188 = 238 px (antes 62 + 4 + 226 = 292). Panel oscuro continuo, divisor interno discreto, filas de 37 px, submenús de 30 px, iconos y marca proporcionados. La barra contraída sigue teniendo las cuatro esquinas redondeadas.
- En tablet/móvil y POS: drawer unido de hasta 52 + 200 = 252 px, adaptable al ancho de pantalla, controles táctiles de al menos 44 px. El drawer V2 abre sus submenús normalmente aunque la preferencia de escritorio estuviera contraída. Restaurante se abrevia Rest. en la barra (nombre completo accesible y en Más); texto de versión del pie de barra corregido solo con V2. V1, preferencias, rutas, efectos, activación y operaciones conservados.
- Build y 13 suites correctas, incluida comprobación de las reglas de unión y dimensiones, etiquetas accesibles, restauración del pie V1 y drawer expandido. Verificado en navegador de escritorio (1363 × 936): bloque de 238 px sin hueco, rail contraído de 50 px, hover/fijación, drawer POS de 252 px sin hueco, Restaurante activado en la demo con etiqueta en una línea y menú contextual intacto. Reglas tablet/móvil probadas automáticamente; revisión visual en esos tamaños pendiente.


## Menú V2 — ancho equilibrado y accesos globales V72.44

- Ajuste tras revisión: 72 px de barra de apps + 206 px contextual = 278 px, conservando la unión sin espacio y el divisor discreto. Filas contextuales de 39 px, texto de 13 px; iconos de apps de 20 px y etiquetas completas de una línea. Drawer de hasta 278 px con controles táctiles.
- Aplicaciones, Soporte y Mis pagos pasan al pie de la barra de aplicaciones (debajo de Más) en V2, disponibles incluso contraída y en los distintos contextos. Se trasladan los tres nodos originales, sin clonar ni duplicar rutas/ID; la navegación sigue usando show() y el botón de Soporte conserva su manejador original. Al volver a V1 o quedar solo Gestión regresan a su lugar original; no cambian activaciones ni datos. Barra scrollable a alturas muy pequeñas.
- Build y 13 suites correctas, incluida prueba de traslado/restauración de los mismos nodos, rutas globales, soporte sin duplicar manejador y tamaños. Verificado en navegador de escritorio a 1363 × 936: ancho real 278 px, separación 0, etiquetas completas (incluidas Aplicaciones y Restaurante), accesos globales visibles contraído, rutas Aplicaciones/Mis pagos y restauración V1; Soporte conserva un único botón y responde a abrir/cerrar (sin confirmar carga del servicio externo). Revisión visual en tablet/móvil pendiente.


## Menú V2 — identidad por aplicación V72.45

- Identificación visual discreta: Gestión azul, Punto de venta verde, Restaurante ámbar, Personal violeta, Almacenamiento gris azulado opcional. Iconos coloreados y selección con fondo tenue del mismo color, sin línea lateral; accesos generales neutros. El menú contextual usa plomos suaves, incluidos iconos, estados activos y submenús, evitando colores por cada módulo.
- El isotipo original y la versión se trasladan al inicio del rail en V2, sin duplicar marca. La cabecera contextual indica el nombre de la aplicación y conserva el mismo control de contraer/fijar. Se ocultan Volver y los títulos repetidos de Personal/Restaurante; Gestión es el acceso de regreso ya existente. POS y Almacenamiento también omiten Volver en V2. Al cambiar a V1 o quedar solo Gestión vuelve la marca con su orden original; sin cambios a rutas, módulos, activación, permisos ni operaciones. Ancho unido de 278 px preservado.
- Build y 13 suites correctas; pruebas de identidad, neutralidad, traslado/restauración de marca, rutas y comportamiento existente. Verificado en navegador de escritorio (1363 × 936): cuatro aplicaciones visibles con los colores previstos, selección sin sombra lateral, contexto gris, logo/versión en rail incluso contraído, cabecera y ausencia de Volver en Personal/Restaurante y drawer POS; V1 recupera la marca y posición originales. Revisión visual en tablet/móvil pendiente.


## Menú V2 — ancho contextual V72.46

- Reduce únicamente el contexto de 206 a 180 px en escritorio (ancho conjunto 252 px) y a 184 px en drawer (total hasta 256 px), conserva rail de 72 px, unión, colores, logo y accesos globales. Ajusta relleno e indentación unos píxeles, mantiene tipografía de 13/12 px y altura de filas; nombres largos pueden ocupar dos líneas sin recortarse. No se cambia V1 ni lógica.
- Build y 13 suites correctas. Verificado en navegador de escritorio (1363 × 936): rail 72 px, contexto 180 px, hueco 0, Ventas y Personal sin desbordar (nombres largos en dos líneas), drawer POS 184 px + 72 px. Revisión visual en tablet/móvil pendiente.


## Menú V3 — sin márgenes exteriores V72.47

- Nueva tercera opción en Ajustes > Aplicaciones > Preferencias de interfaz. V3 reutiliza íntegramente la navegación, colores, tamaños, marca, fijados, accesos y controles de V2; solo elimina márgenes superior, inferior e izquierdo y esquinas exteriores para ocupar el alto completo desde el borde de la ventana. También se pega al borde al contraer y al abrir por hover; drawer móvil/tablet/POS sin redondeo exterior. Si solo está Gestión, respeta la barra única y aplica el mismo tratamiento de borde.
- Preferencia local acepta v1/v2/v3, sin recarga ni cambio de ruta; V1 sigue por defecto y V2 conserva sus márgenes. V3 comparte los mismos fijados y estado de aplicaciones, no duplica los menús. Pie identifica Menú V3 y la versión global visible es V72.47.
- Build y 13 suites correctas; prueba de las tres preferencias y restauración, estilo y rutas. Verificado en navegador de escritorio (1363 × 936): V3 sin márgenes (x=0, y=0, alto=936), V2 conserva márgenes de 8 px, y contraer/reabrir mediante hover sigue funcionando sin márgenes en V3. Revisión visual en tablet/móvil pendiente.


## Personal — alcance incremental sin Asistencia (23/12/2026, propuesta)

- Base verificada V72.47. Prioridad: Trabajadores y Remuneraciones; conservar módulos/rutas existentes, usar Planilla manual simplificada como preparación de obligación/pago. No reconstruir el HTML o crear un segundo módulo de caja. El acuerdo salarial con vigencia no es obligación pagada; separar periodicidad, jornada, base, neto y costo laboral. Sin Asistencia, novedades manuales por fecha/período verificadas (faltas, tardanzas, extras, permisos, bonos), confirmación de cero incidencias cuando corresponda y revisión antes de aprobar; nunca inventar marcas. La integración futura usa la misma fuente normalizada y evita solapamiento.
- Egreso compartido desde Personal; una obligación aprobada, múltiples asignaciones/pagos cuando corresponda, saldos derivados, vencimientos y reversión auditada. Mapeo pendiente al ID del catálogo existente por concepto, sin códigos ficticios ni confundir con caja/banco. Propuesta de acceso inverso desde Nuevo egreso/Cuentas por pagar; no crear un registro suelto duplicado. Reportes distinguen devengado, pendiente, pago real y proyección. Quincena/semanal son calendario/pago a cuenta de la misma remuneración, no multiplican el bruto.
- Especificación completa y criterios de aceptación en docs/personal-peru.md, sección 12. Actual Personal ya integra Manual/Asistencia, pagos, hrLinks y paneles parciales; quedan faltas/tardanzas manuales estructuradas, calendario, catálogo y reportes unificados. Activar después Asistencia, permisos/vacaciones, adelantos/préstamos y beneficios usando las mismas obligaciones. Documentación de análisis solamente: código, build y versión V72.47 intactos; no se ejecutaron pruebas de código.


## Personal — Trabajadores y Remuneraciones V72.48 (23/12/2026)

- Continuación de V72.47, no reconstrucción. Trabajadores y Remuneraciones son los dos primeros accesos de Personal; se mantienen las rutas, accesos móviles anteriores, los contratos, Asistencia, Planillas, beneficios y demás módulos. Alta de trabajador independiente del sueldo: conserva contrato/jornada y régimen heredado; abre la ficha Remuneración sin generar un acuerdo de importe cero. Ficha y listado ofrecen configurar si no hay sueldo, editar vigente (si no compromete períodos aprobados), nueva vigencia e historial, distinguiendo vigencia futura y sin sueldo. Datos complementarios de planilla plegables, sin eliminar campos.
- Remuneraciones lista a todos los trabajadores con filtros Todos/Con/Sin remuneración/Cesados; métricas de bases mensuales vigentes, trabajadores configurados, pendientes y futuras vigencias. Nueva remuneración selecciona un trabajador existente y abre el mismo editor que usa la ficha. Base mensual PEN, vigencia, frecuencia, pensión, método habitual, detalles bancarios; el neto se calcula en Planilla, no se confunde con el sueldo bruto. Validar fecha, duplicidad y protección de períodos aprobados. No se implementa cálculo por otras unidades o monedas.
- Preparar pago global o por trabajador abre Planillas existente con fuente Manual, mes actual y selección; el usuario puede ajustar período, revisar, aprobar y continuar a Egreso vinculado existente. Guardar remuneración no genera obligación ni movimiento. Se conserva fuente Asistencia al acceder desde Asistencia. No se crea otra vista de caja.
- Corrección de tamaño de modales de alta/edición, ficha e historial y remuneración: ancho adaptable al viewport del iframe, área central desplazable, header/acciones fijos, controles responsivos. No se retoca el modal compartido de otras apps.
- Pendiente siguiente etapa (sección 12 de docs/personal-peru.md): faltas/tardanzas manuales estructuradas, confirmación de novedades, calendario de vencimientos/pagos a cuenta, mapeo de conceptos a identificadores del catálogo de cuentas, acceso inverso desde Egreso, integración completa de reportes. Modal local Chromium no disponible: faltaba binario ejecutable; no afirmar revisión visual local. Build y 13 suites automatizadas, incluida regresión de alta sin sueldo, historial, registro sin duplicados y enlace manual.

## Personal — modales responsive V72.49 (23/12/2026)

- Reporte desde iPad: modal de Planilla con encabezado y botones visibles, pero cuerpo colapsado. Se corrige el componente nativo compartido de las 15 vistas de Personal (incluidas las rutas internas), sin cambiar flujos, datos, cálculos ni los demás módulos. El cuerpo ya no depende de flex:1 y altura intrínseca indefinida; usa flujo de bloque y límite medido según viewport disponible, encabezado y pie, incluyendo rotación, cambio de tamaño, teclado y acciones en múltiples filas. Scroll interno y respaldo de scroll del diálogo; encabezado/pie visibles, modal ajustado al contenido, tamaños responsive y tablas con scroll horizontal. Mantener impresión independiente.
- Build y 13 suites de pruebas aprobadas, incluida regresión del componente en las 15 vistas con cálculos de alto tablet/móvil y pie multilínea. En este entorno no se dispone de Safari/iPad físico: confirmar visualmente en dispositivo tras refrescar el HTML publicado.

## Personal — Pagos al personal V72.50 (23/12/2026)

- Orden del menú: Trabajadores → Remuneraciones → Pagos → Asistencia → Vacaciones y permisos → Beneficios y liquidaciones → Adelantos y préstamos → Configuración. Título Pagos al personal, ruta #/personal/pagos; #/personal/planillas conserva acceso a la misma vista y el identificador interno rrhh-nomina no cambia. Pestañas Planillas y Honorarios (RH). Preparar pago de remuneración vuelve a Planillas con modo Manual y selección existente.
- Planillas conserva motor, aprobaciones, pagos individuales/masivos, modales V72.49 y Egreso. Honorarios registra obligaciones independientes (sin crear trabajador laboral): reutiliza prestadores de catálogo Proveedores y modal Nuevo proveedor; captura comprobante, fecha de emisión/vencimiento, servicio, bruto y retención confirmada por responsable, calcula neto por diferencia, registra solamente recibos no registrados/pagados en otras vistas, evita duplicidad por RUC/número dentro del registro y verifica cuentas por pagar demo conocidas. No mueve dinero al guardar; Pagar abre Egreso existente con enlace honorarios y referencia del recibo. Saldo desde ledger, pagos parciales, edición/anulación sin pagos activos, reversión de egreso reabre saldo. No se añade otra caja ni módulo.
- Reportes de Personal distinguen honorarios registrados de costo laboral; por pagar incluye neto de RH y flujo incluye salida efectiva única. No automatiza tasas o declaración de cuarta, pago de retención a entidades ni catálogo contable, ni sincroniza comprobantes reales Compras/SUNAT: el responsable verifica que el recibo no esté duplicado. Prestadores independientes permanecen en Proveedores; no se reclasifican trabajadores ni se transforma un contrato laboral existente. La separación del maestro de trabajadores y prestadores puede revisarse más adelante.
- Build y 13 suites correctas con regresiones de orden, ruta, registro, duplicados, pago parcial, reversión, alcance de empresa y reportes. Prototipo local, no transfiere dinero ni certifica obligaciones tributarias.

## Personal — V72.51 (23/12/2026)

- Ajuste visual y validación RH: se excluyen los proveedores marcados como empresa; el selector muestra personas con RUC (compatibilidad con identificaciones antiguas sin tipo de persona que empiezan por 10), conserva modal compartido de alta de proveedor y mejora alineación del selector/botón. Duplicidad de recibo normalizada para correlativos con ceros iniciales. Build y 13 suites correctas; no cambia ninguna regla tributaria ni el flujo de planilla.

### V72.52 — General de pagos y costo empresarial

- Pagos > General / Planillas / Honorarios (RH). General abre por defecto; Planillas conserva el listado y botones, sin simulador permanente. Nueva planilla y Preparar pago desde Remuneraciones abren el cálculo preliminar existente con selección de período, trabajador y fuente; volver o generar retorna al listado. No crear un motor ni un módulo de egresos nuevos.
- Gerencia: separar costo registrado, estimación operativa no sumable, saldo de obligaciones del período a la fecha de consulta, saldo acumulado y egresos efectivos del mes (por fecha de movimiento, sin duplicar lotes). Desglosar aportes patronales y AFP/ONP/quinta como retenciones, honorarios y beneficios. Mantener reportes y catálogo de cuentas existentes; no convertir el neto pagado en costo. Clasificación contable, provisiones integrales, retenciones RH a entidad y conciliación pendientes; no presentar el prototipo como contabilidad certificada.
- Espacios, dimensiones y responsive común de modales Personal, incluyendo RH. Pruebas automáticas de escenarios financieros (cruce de meses, lote, reversión, retención y empresa) y UI, sin cambios de tasas o fórmulas.

### V72.53 — Nuevo registro de planilla en modal

- Pagos > Planillas > + Planilla y Preparar pago desde Remuneraciones abren el diálogo nativo compartido (amplio y responsive), con listado de fondo, selección de trabajador/todos, período y fuente, validaciones y resumen preliminar. El footer contiene Cancelar y Generar borrador. Al volver de formularios auxiliares se conserva la preparación; Cerrar/Escape cancela sin crear obligación. Generar usa el flujo original y reemplaza el modal con el detalle del borrador. Se mantiene el motor, Egresos, reportes y Honorarios sin cambios.
- Pruebas de ruta, cancelación, selección, retorno y generación en almacenamiento de prueba; CSS de una columna en móvil y cuerpo desplazable del diálogo compartido. Validación física de iPad pendiente.

### V72.54 — Planilla masiva y revisión por excepción

- Nueva planilla y borrador: tabla única con bruto, descuentos, neto y validación calculada por trabajador; búsqueda, filtro Por revisar/Validados, resumen y detalle por fila. Los importes incompletos son provisionales. No se obliga a revisar líneas limpias; una observación exige sustento/revisión según el motor y bloquea aprobación si faltan datos. En preparación no se omite a un trabajador vigente sin contrato o remuneración: se informa y bloquea generación completa. Un período aprobado abre su snapshot, no recalcula historia.
- En el mismo editor mensual se ven y ajustan bonos, comisiones, horas extra, incidencias fechadas (falta o minutos), detalle AFP/ONP, aportes y demás conceptos. Ajustes explícitamente guardados se almacenan en payInputs/payNovelties, no generan egresos ni cambian sueldo contractual. Revisión de advertencias en preparación se conserva al generar solo si coincide exactamente cálculo/fuente/período. Parámetros avanzados plegados, alertas solo en detalle.
- Las incidencias manuales se validan por fecha/jornada/contrato, requieren sustento, y alimentan el mismo cálculo existente sin almacenar marcaciones ficticias. En modo Asistencia se ignoran las entradas manuales de incidencia y HE; se advierte si quedaron guardadas. Vacaciones/permiso coincidente impide sumar la incidencia manual y exige corregir. Los demás módulos y fórmulas existentes se mantienen; las reglas fiscales no fueron revalidadas en esta entrega.


### V72.55 — Incidencias y cálculo visible

- Al agregar una incidencia manual, no borrar los totales ni el detalle calculado mientras se introduce fecha, tipo, minutos o sustento. Vista preliminar distinta de guardar: una fecha pendiente no se aplica; una incidencia con fecha válida se calcula aun sin sustento y se marca provisional; una inválida se omite con alerta. El guardado sigue exigiendo fechas completas, sustento y validación estricta. Si un importe temporalmente vacío impide calcular, mantener el último resultado claramente señalado como desactualizado.
- Valor día/hora de referencia y descuento estimado por fila, leídos del motor existente, no un campo editable ni una segunda fórmula. Vigencia salarial por fecha; total c108 aplica límites y redondeo conjunto. DSO continúa como ajuste separado revisado, no se automatiza en esta versión. No cambiar tasas ni importes de cálculo previos; conservar las fuentes Manual/Asistencia y el bloqueo de períodos aprobados.
- Mejor distribución de fecha/tipo/minutos/descuento en el modal, sin columnas estrechas. Build, 13 suites y regresiones de importes, fecha vacía, sustento, inválidas y cambios de vigencia. iPad físico pendiente.


### V72.56 — Pago al personal desde Egresos y Personal

- Un único Nuevo egreso compartido. «Pago al personal» es un tipo de registro real en la primera sección, no Origen ni Pago de documentos. Desde Personal se selecciona la opción y se precargan obligaciones; desde Movimientos > Nuevo egreso se puede elegirla y buscar pendientes por tipo, período (incluye todos), trabajador/prestador, DNI/RUC, referencia. Se muestran solo obligaciones aprobadas de planilla, RH válidos no anulados, aportes/retenciones y beneficios aprobados con saldo. Adelantos/préstamos conservan su entrada específica. Una selección por familia y, en aportes/beneficios, mismo concepto; pagar total/parcial, excepto desembolso íntegro. Selección conserva los importes entre filtros, y el total usa el importe efectivamente ingresado.
- Concepto del catálogo actual (concepts[out] en Movimientos): «Planilla» por defecto para sueldo; si no hay un concepto específico, se exige seleccionar entre los existentes (RH no tiene un concepto propio en el catálogo demo). Guardar el nombre elegido en movement.concept y hrLinks[].catalogConcept, conservando tipo original/obligación, período, beneficiario, monto y cuenta/caja separada. No se inventan códigos ni cuentas; aún no hay identificadores reales de clasificación ni mapeo por empresa/centro de costo. La búsqueda de egresos registrados incluye etiqueta, trabajador/prestador, período, referencia y tipo original. El detalle conserva asignaciones; reversión y reportes usan los mismos hrLinks/ledger, no duplicar devengo ni pago.
- Modal compartido adaptado en Personal: ocultar contacto irrelevante, cantidades/precio/descuento genéricos; selección, saldo e importe a pagar en su propia tabla del mismo formulario. Corregir CSS de tipo seleccionado en overlay, alto acotado al visualViewport y pie/encabezado visibles con scroll interno. Mantener método, fecha, referencia bancaria, adjuntos y observaciones. Sin transferencia real.
- Build y 13 suites, incluidos saldos, períodos, tipo, catálogo, anulación y empresa. Validación física iPad pendiente.

### V72.57 — Egreso de Personal: cabecera recortada en iPad

- Reporte físico: cabecera del Egreso vinculado cortada por arriba, aunque ya se muestra el tipo correcto. Ajuste exclusivamente de geometría del iframe compartido al abrir desde Personal y del diálogo de Personal (incluye entrada desde Movimientos). Usar rectángulo del visualViewport padre, ajustar iframe al área visible; intersectar viewport interno y rect del iframe, ubicar diálogo con top/left y dimensiones explícitas, margen cero (sin autocentrado nativo ni depender de 100dvh dentro del iframe). Escuchar resize/scroll del viewport y resize del iframe, mantener encabezado y pie fijos, solo cuerpo desplazable. Restaurar el iframe al cerrar. No modificar cálculos, conceptos, saldos, ledger ni otros tipos de egreso.
- Build y 13 suites; pruebas de geometría con alturas y offsets de tablet, teclado/móvil, escritorio y restauración. Safari/iPad físico pendiente de comprobación.

### V72.58 — Fondo global del Egreso vinculado

- Smoke test V72.57 encontró el título completo pero la franja de oscurecimiento del diálogo de Personal anterior cubría los primeros 234 px del Egreso cuando el iframe Movimientos se monta después del iframe RRHH. El fondo global ahora prioriza el iframe vinculado en primer plano mientras está activo; al cerrar vuelve al origen. Sin cambios de lógica financiera, geometría ni otros módulos. Build y 13 suites, iPad físico pendiente.

### V72.59 — Inicio de Gestión: simplificación exclusiva de móvil

- Petición explícita: móvil únicamente (ancho del iframe hasta 599 px), mantener fondo negro #131416. No alterar escritorio/tablet, header global, menú/dock ni módulos. Compactar saludo quitando texto promocional/emoji en móvil; conservar accesos reales Nueva venta, Nueva guía, Gasto nuevo, Registrar pago en un único desplegable Acciones. Período visible con icono; establecimiento, moneda y modo de datos en un desplegable Filtros, mostrando contexto aplicado y fuente demo. Reubicar los nodos originales en el breakpoint, restaurarlos al salir; ningún filtro duplicado ni lógica de datos nueva.
- Cinco KPIs en cuadrícula sin desplazamiento horizontal (2+2 y Bancos y cajas ancho completo), colores neutros en controles/tarjetas. Actividad comercial con un selector de series, menos etiquetas en eje móvil, estado vacío si no hay datos en las series elegidas, cuatro indicadores del gráfico en 2 columnas. Conservar colores de series, informes, accesos y cálculos demo existentes; no copiar datos externos del video ni agregar un rango de fechas que el prototipo actual no contiene. Pendientes y paneles inferiores conservados.
- Build y 14 suites aprobadas: prueba del cambio de ancho y retorno de los mismos nodos/valores, filtros y series, estado vacío, alcance de parche solo inicio. Validar en teléfono físico tras publicar.


### V72.60 — Inicio móvil: filtros arriba, accesos directos y carrusel anterior

- Ajuste de la V72.59 solicitado tras revisar captura móvil: eliminar menú Acciones; colocar Filtros en su posición junto al saludo. Dentro del único desplegable colocar período, establecimiento, moneda y fuente de datos (los mismos controles, sin clonar). Mantener resumen textual del filtro activo, no otro input. Todos los filtros funcionan inmediatamente como antes.
- Mostrar Nueva venta, Nueva guía, Gasto nuevo y Registrar pago de forma directa en una fila de cuatro accesos compactos con iconos y acentos azul, violeta, ámbar y verde. Reutilizar los cuatro botones/rutas originales y conservar sus etiquetas.
- Restaurar CSS original pre-V72.59 de los 5 KPIs: scroll horizontal, snap, dimensiones, flechas, iconos y colores originales; solo mantener el fondo negro de la franja. No forzar cuadrícula ni eliminar colores. Conservar selector del gráfico, indicadores inferiores y funcionamiento de V72.59. Exclusivo de Inicio de Gestión, hasta 599 px; escritorio/tablet, navegación y otros módulos intactos.
- Build y 14 suites aprobadas: comprobar ubicación y conservación de filtros/período, contexto actualizado, cuatro accesos directos, restauración de nodos al ampliar, carrusel y acentos originales, selector del gráfico y estado vacío. Verificación visual física pendiente.


### V72.61 — Inicio móvil: período visible como título

- Sustituir en móvil el encabezado «Resumen del negocio» y su subtítulo por el período activo (Hoy / Últimos 7 días / Este mes), en una línea compacta. Mostrar el contexto de establecimiento/moneda solo si no son los valores predeterminados. Mantener una etiqueta discreta Demo para las cifras ficticias. Si se consulta la captura histórica, mostrar su fecha real (01/12/2026), no Hoy. El cliente final con datos reales no necesita la etiqueta Demo.
- Al cargar Inicio por primera vez en móvil, seleccionar Hoy en el filtro y recalcular usando el controlador existente; no cambiar la selección por redimensionamiento. Los saldos de cuentas por cobrar/pagar y bancos/cajas continúan siendo saldos actuales (no flujos del período), con sus subtítulos originales. No alterar los datos ficticios, las fórmulas, el carrusel original, los cuatro accesos, Filtros, ni el gráfico compacto. Escritorio/tablet conservan selección inicial mensual y diseño.
- Build y 14 suites aprobadas; verificar fecha de captura, período inicial y cambios, contexto no predeterminado, selección preservada tras ampliar/reducir. Revisión visual móvil física pendiente.


### V72.62 — Inicio móvil: período como input directo

- En lugar de «Hoy» como título estático, colocar el select nativo original de período en esa misma fila, con icono de calendario, borde neutro y tamaño táctil. Hoy por defecto; Últimos 7 días y Este mes seleccionables. Filtros del saludo mantiene local, moneda y fuente; el período se controla en un único lugar, sin duplicar inputs. La selección recalcula con el controlador anterior. Captura histórica muestra su fecha correcta y continúa bloqueada.
- El prototipo solo dispone de tres períodos predefinidos: no agregar calendario de fechas arbitrarias ni inventar registros diarios. Mantener carrusel y colores, accesos directos, fondo negro, fuente Demo y escritorio/tablet sin cambios. Build y 14 suites aprobadas, verificación móvil física pendiente.


## Punto de venta — menú operativo V72.63

- Menú propio y ocultable en V1/V2/V3, conservando el diseño, el POS de dos paneles, las pestañas, el catálogo y el flujo de cobro. Vender, Documentos, Cobros, Devoluciones, Movimientos (Ingresos/Egresos/Todos), Caja (actual/historial), Clientes, Inventario (consulta de productos mediante el panel de stock, transferencias, ajustes, Kardex) y Reportes (ventas del turno demo y análisis solo si está habilitado).
- Las URLs `/#/pos/<sección>` resuelven a las vistas/marcos canónicos de Gestión y mantienen el contexto del POS. Ingresos y Egresos reutilizan Movimientos; devolución llama a NC, Caja actual/historial al mismo marco. No crear duplicados de datos, formularios ni libro de caja. V1 conserva Volver; en V2/V3 Gestión permite salir del espacio. Desactivar POS protege también las subrutas. Restaurante y demás aplicaciones conservan sus accesos.
- Se traslada el selector original de lista de precios al panel de venta retail, sin inventar precios mayoristas ni modificar cálculos. Botón de estado del turno de Caja reutiliza la sesión de demostración y abre su vista; no vincula aún los movimientos a turnos reales, no bloquea ventas ni representa integración bancaria. Consulta de stock usa el panel ya existente, no un maestro CRUD de productos nuevo.
- Build y 14 suites automatizadas correctos: navegación canónica y contextual, historial/guardas, selección de vistas y reutilización del selector sin duplicarlo. Revisión visual y funcional en tamaños reales pendiente: no hay binario Chromium local.


## Punto de venta — Movimientos V72.64

- A solicitud del usuario: quitar Documentos del menú POS y colocar una única opción directa Movimientos inmediatamente después de Vender (V1/V2/V3). Eliminar el grupo desplegable anterior del POS. La ruta `/#/pos/movimientos` abre una vista de contenido blanco y vacío, por ahora, conservando la cabecera y menú contextual. No se agrega lógica, tablas, botones ni registros.
- Gestión conserva Documentos, Movimientos, Ingresos y Egresos originales. Los enlaces POS anteriores a Documentos, Ingresos y Egresos siguen resolviendo las vistas existentes; `/#/pos/movimientos-registro` permite las llamadas internas a Movimientos real dentro del contexto POS. Caja, Clientes, Inventario, Reportes, Cobros y Devoluciones se conservan.
- Build y 14 suites automatizadas aprobadas, incluida posición, ausencia de accesos duplicados, cuerpo blanco vacío y conservación de rutas. Revisión visual pendiente.

## Punto de venta — menú simplificado V72.65

- POS se muestra como «Punto de venta» en el rail y la cabecera de venta (la ruta técnica sigue siendo `/#/pos`). El menú contextual V1/V2/V3 contiene Vender, Movimientos de dinero, Devoluciones y Caja, más Volver en V1. Se retiran de ese menú Cobros, Documentos, Clientes, Inventario y Reportes; no se borran las funciones ni se modifican sus vistas de Gestión.
- Movimientos de dinero (`/#/pos/movimientos`) deja de ser una página vacía: reutiliza el marco canónico de Movimientos y su filtro Todos (entradas y salidas). Caja es un botón directo a `/#/pos/caja`, que abre Caja actual incluso tras consultar el historial. La pestaña de historial de la vista sigue disponible; al navegar por ella el menú mantiene Caja seleccionada. Se preservan alias antiguos, cobro de ventas, datos, Gestión y Restaurante.
- Build y 14 suites automatizadas aprobadas: orden exacto de accesos, nombre visible, alias canónicos, filtro Todos, entrada a Caja actual y compatibilidad con Gestión. Revisión visual de la publicación y dispositivos pendiente al registrar el commit.

## Punto de venta — Historial de ventas V72.66

- Recuperar el acceso al listado comercial con el nombre Historial de ventas, inmediatamente debajo de Vender y antes de Movimientos de dinero. V1/V2/V3: Vender, Historial de ventas, Movimientos de dinero, Devoluciones, Caja; Volver según menú existente.
- `/#/pos/documentos` reutiliza el listado de comprobantes de ventas existente (no un listado nuevo ni un filtro exclusivo de ventas originadas en POS). La cabecera contextual indica Historial de ventas; Gestión > Listado de documentos conserva su nombre, ruta y datos. No restaurar Cobros, Clientes, Inventario ni Reportes del menú POS.
- Build y 14 suites aprobadas; revisión visual de publicación y dispositivos pendiente al registrar el commit.

## Personal — Tipo de personal V72.67

- En Personal > Trabajadores, sustituir la columna Régimen por Tipo de personal. Los registros del maestro laboral existente se identifican como Planilla; el régimen aplicable permanece en ficha, contratos y cálculo, sin cambios.
- El prototipo gestiona RH (recibos por honorarios) como obligaciones de prestadores independientes del catálogo de proveedores, no como registros del maestro laboral. No clasificar por importe/régimen ni agregar prestadores al listado o a la planilla. Queda pendiente un maestro/listado unificado que permita distinguir ambos vínculos si se solicita; no inventar datos para demostrarlo.
- Build y 14 suites aprobadas; prueba de encabezado, clasificación del maestro y régimen conservado. Revisión visual de la publicación y dispositivos pendiente al registrar el commit.


## Personal — Alta Planilla/RH V72.68

- Nuevo trabajador: selector de Tipo de personal al inicio del formulario. Planilla conserva datos laborales, contrato, régimen y flujo independiente de remuneración. RH abre una ficha independiente por RUC, vinculada al catálogo existente de prestadores persona; permite registrar el servicio, vigencia, área/centro de costo, importe pactado opcional y condición de pago. El cambio de opción durante el alta conserva lo digitado; editar conserva tipo y RUC, sin conversión de vínculos.
- El listado Trabajadores reúne ambos tipos con distintivo, filtros y búsqueda; convenios RH no forman parte del maestro laboral ni de las bases salariales. Prestadores con recibos vigentes previos sin ficha aparecen una sola vez por RUC como Sin ficha, sin inferir contrato, importe ni inicio. El filtro Cesado incluye RH finalizados.
- RH permite consultar/registrar recibos en Pagos > Honorarios; el importe pactado, servicio y plazo se usan como referencia editable. El alta no genera recibo, retención, obligación, pago, egreso ni planilla. El flujo existente de recibos y Egreso permanece intacto; no se cambian fórmulas legales.
- Build y 14 suites automatizadas aprobadas, incluida alta/edición RH, duplicados, filtros, aislamiento laboral y enlace a recibo con precarga. Revisión visual de publicación y dispositivos pendiente al registrar el commit.

## Personal — ficha RH directa V72.69 (2026-12-24)

- Alta RH desde Trabajadores usa el mismo patrón de ficha que Planilla: tipo, datos personales (nombre completo, documento RUC fijo, correo, teléfono y dirección), servicio, área/centro, inicio/fin, importe pactado y condición de pago. El registro es propio de Personal, no requiere crear ni consultar proveedores. RUC de 11 dígitos; filtro de RUC de empresa en el alta y validación de duplicado local, no validación SUNAT.
- Remuneraciones incluye Planilla y RH, identifica tipo y permite configurar el honorario de su ficha; los indicadores de bases salariales siguen siendo solo Planilla. Registrar el recibo usa el trabajador RH existente (o alta directa cuando no hay fichas), con precarga referencial. No hay contrato laboral, cálculo salarial ni egreso automático.
- Mantener claves internas por RUC (campo histórico provider) y snapshots de recibos; registros anteriores sin ficha siguen visibles y configurables, sin crear proveedores ni duplicar movimientos. Egreso compartido y fórmulas existentes intactos.
- Build V72.69, 14 suites automatizadas y regresiones específicas de alta sin catálogo, selector de remuneraciones, RH histórico, recibo y Egreso. Revisión visual local no ejecutable por falta del binario Chromium; pendiente revisión en dispositivos.

## Personal — validación de cálculo y parámetros por devengo V72.70 (2026-12-24)

- Personal > Configuración > Tasas y parámetros legales y acceso en preparación de Planilla. Mes exacto, tasas por AFP en tabla, fuente oficial, revisión y vigencias. Editables aporte, prima, tope asegurado, comisiones flujo/saldo, RMV, UIT, ONP, EsSalud y asignación familiar. El saldo anual es informativo.
- Enero–octubre 2026: datos históricos de referencia por trimestre precargados para confirmar con SBS; noviembre–diciembre: catálogo preexistente, diciembre contrastado directamente con SBS. No heredar AFP a otro período ni anticipar tasas de 2027. Período cerrado solo consulta; borradores recalculados; cada revisión conserva la anterior y no cambia snapshots aprobados.
- Gratificación diciembre: base vigente a 30/11, variables de los seis meses anteriores; además se incorpora gratificación íntegramente percibida en el mes al cálculo anual de quinta en vez de omitirla, con alerta para pagos en varios meses/parciales.
- Auditoría del Excel de referencia en lectura, sin ejecutar macros ni publicar datos del archivo: 12/12 referencias mensuales coincidentes; 32/32 casos sintéticos (AFP, ONP, EsSalud, CTS, gratificaciones, vacaciones y cuarta). Contraste SBS, MTPE, SUNAT. Build y 14 suites automatizadas; navegador local no ejecutable por falta de binario Chromium. No certifica PLAME ni AFPnet; casos especiales (subsidios, jubilación/exención prima, récord vacacional, quinta multiempleador/regularización/retenciones sobre liquidaciones) requieren revisión y backend.
