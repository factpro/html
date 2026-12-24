# Historial de versiones — Orden HTML

## V72.70 — 2026-12-24

- Personal: editor mensual de tasas AFP, ONP, EsSalud, RMV, UIT y asignación familiar, historial de vigencias y revisiones; bloquea periodos aprobados, recalcula borradores; referencias AFP 2026 pendientes de confirmación donde corresponda. Corrige base de gratificación de diciembre e inclusión de gratificación percibida en quinta. Auditoría 32/32 casos sintéticos del Excel y 12/12 meses de referencias. Build y 14 suites; revisión visual pendiente. Sin cambios a POS, RH o tesorería.

## V72.69 — 2026-12-24

- Personal: alta RH directa por nombre y RUC con ficha de trabajador; Remuneraciones y Honorarios reutilizan el trabajador RH sin proveedores. Conserva recibos, RUC, pagos y separación de Planilla. Build y 14 suites aprobadas; revisión visual pendiente.

## V72.68 — 2026-12-24

- Personal > Trabajadores: selector Planilla/RH en el alta, formulario específico RH vinculado al prestador, listado unificado y enlace al recibo existente. Sin conversión de fichas, generación automática de recibos/egresos ni cambios en cálculo de planilla. Registros RH previos sin ficha se identifican por RUC sin duplicarlos. Build y 14 suites aprobadas; revisión visual pendiente.

## V72.67 — 2026-12-24

- Personal > Trabajadores: reemplazo de la columna Régimen por Tipo de personal (Planilla en el maestro laboral). El régimen permanece en fichas y cálculo; RH continúa separado en Honorarios, sin inventar vínculos ni mezclar prestadores. Build y 14 suites aprobadas.

## V72.66 — 2026-12-24

- Punto de venta: Historial de ventas debajo de Vender, reutilizando el listado existente de comprobantes mediante `/#/pos/documentos`. Cabecera contextual y selección del menú; resto de V72.65 intacto. Build y 14 suites aprobadas.

## V72.65 — 2026-12-24

- Punto de venta: menú reducido a Vender, Movimientos de dinero, Devoluciones y Caja. Movimientos abre el listado canónico con Todos; Caja abre Caja actual sin desplegable. Se retiran Cobros, Clientes, Inventario y Reportes solamente del menú POS, se conserva la navegación de Gestión y los alias anteriores. Nombre completo Punto de venta en el rail y cabecera. Build y 14 suites aprobadas; validación visual pendiente.

## V72.64 — 2026-12-24

- POS: sustituir Documentos y el grupo Movimientos por un acceso directo Movimientos debajo de Vender, con vista de contenido blanco vacío. Se preservan las vistas operativas originales de Gestión y los demás accesos POS. Build y 14 suites aprobadas; revisión visual pendiente.

## V72.63 — 2026-12-23

- POS retail: menú operativo propio en V1/V2/V3, rutas contextuales a vistas existentes (ventas, documentos, cobros, NC, movimientos, caja, clientes, inventario/reportes); selector original de precios y acceso al estado demo de Caja. No se crea otro formulario, libro ni motor de precios/turnos. Conserva dos paneles, pestañas, navegación de Gestión y Restaurante. Build y 14 suites aprobadas; validación visual pendiente.

## V72.62 — 2026-12-23

- Inicio móvil: período Hoy convertido en selector directo con icono de calendario, usando el input original y sus tres períodos; no duplicar controles. Captura histórica conserva fecha y bloqueo. Otros filtros y diseño intactos. Build y 14 suites aprobadas; revisión visual móvil pendiente.

## V72.61 — 2026-12-23

- Inicio de Gestión móvil: Hoy por defecto; reemplazar «Resumen del negocio» por período activo compacto, conservar etiqueta Demo y fecha de captura histórica correcta. Contexto adicional únicamente si se aplica local/moneda no predeterminados. Saldos actuales, carrusel, accesos y escritorio/tablet intactos. Build y 14 suites aprobadas; revisión visual móvil pendiente.

## V72.60 — 2026-12-23

- Gestión > Inicio móvil: Filtros junto al saludo (incluye período), sin menú Acciones; cuatro accesos directos compactos con iconos y acentos; restaurar carrusel horizontal de indicadores con colores y dimensiones anteriores. Fondo negro, gráfico, escritorio/tablet y funciones conservados. Build y 14 suites correctas; revisión visual física pendiente.

## V72.59 — 2026-12-23

- Gestión > Inicio solamente en móvil (hasta 599 px): negro original, saludo compacto, menú Acciones, período visible y Filtros plegables, KPIs 2+2+1 sin carrusel, selector de series y eje del gráfico legible. Mismos controles y cálculos, restauración exacta al ampliar ventana. 14 suites aprobadas; teléfono físico pendiente.

## V72.58 — 2026-12-23

- Egreso vinculado de Personal: el fondo global sigue al iframe frontal en vez del diálogo anterior, evitando que las bandas tapen el encabezado o los laterales. Se conserva corrección de geometría V72.57; build y 13 suites.

## V72.57 — 2026-12-23

- Corrección de cabecera cortada en Egreso de Personal/iPad: medir viewport visible del padre y del iframe, posicionar sin margen automático, actualizar ante barras/teclado/rotación y mantener cuerpo desplazable. Misma lógica de pagos. Build y 13 suites aprobadas, iPad físico pendiente.

## V72.56 — 2026-12-23

- Egresos: tipo «Pago al personal» en el modal compartido, precarga desde Personal y búsqueda inversa de obligaciones por tipo/período/trabajador/RH; saldo, selección e importe parcial. Concepto del catálogo existente (Planilla por defecto para sueldo), sin duplicar movimientos; clasificación y referencia en el mismo ledger. Corrección de selección en overlay y layout de tablet/móvil, encabezado y pie visibles. Pruebas de búsqueda, saldos, clasificación, anulación y ámbito de empresa; iPad físico pendiente.

## V72.55 — 2026-12-23

- Personal: al añadir una incidencia, conservar cálculo y totales, mostrar valor día/hora y descuento por fecha; distinguir vista preliminar de guardado con sustento obligatorio. Fecha y minutos incompletos/incorrectos no se aplican sin aviso. Diseño adaptable con inputs separados. Motor conserva sus fórmulas y DSO como ajuste revisado. Build y 13 suites con regresiones específicas. iPad físico pendiente.

## V72.54 — 2026-12-23

- Personal: nueva planilla y borrador masivos con tabla compacta, validación por excepción, filtro y búsqueda; detalle por trabajador con conceptos calculados, ajustes mensuales, incidencias manuales fechadas y parámetros avanzados plegados. Mantiene el motor y los egresos existentes.
- No sumar Manual con Asistencia ni incidencias coincidentes con vacaciones/permisos; se conserva el histórico aprobado y se identifica a trabajadores sin contrato o remuneración. Pruebas de cálculo, fuentes, duplicados, vacaciones, revisión y generación. Pendiente verificar en iPad físico.

## V72.53 — 2026-12-23

- Personal > Pagos > Planillas: + Planilla abre un modal amplio como Honorarios, con selección de período/trabajador/fuente, validaciones, resumen y footer Cancelar / Generar borrador. Mantiene listado detrás, entrada desde Remuneraciones y retorno desde formularios auxiliares; usa el motor y detalle existentes. Cerrar/Escape no crea planilla.
- Build y 13 suites de pruebas; se verifica la ruta, la selección, el retorno y la generación con datos de prueba. No cambia ninguna regla financiera ni se agrega otro módulo.

## V72.52 — 2026-12-23

- Personal > Pagos: General con mes de análisis, costo registrado, estimación separada, obligaciones y egresos efectivos; desglose de salud, aportes, retenciones AFP/ONP, beneficios y honorarios. Planillas presenta listado sin cálculo preliminar permanente; Nueva planilla y Preparar pago reutilizan el cálculo existente. Más separación y adaptación en formularios compartidos, incluido RH.
- Reporte enlazado a los movimientos existentes sin duplicar lotes; distingue fecha del devengo registrado y fecha de pago. No altera tasas ni motor. Pendientes: provisiones integrales, clasificación contable/centro de costo, retención RH a entidad, validación física iPad.

## V72.51 — 2026-12-23

- Ajuste final de Pagos al personal: selector RH solo para prestadores persona con RUC, no proveedores empresa; alineación y validación del alta, deduplicación de correlativos con ceros de relleno. Build y 13 suites correctas.

## V72.50 — 2026-12-23

- Personal: orden Trabajadores, Remuneraciones, Pagos, Asistencia. Pagos al personal agrupa Planillas y Honorarios (RH), preserva ruta histórica y motor de planilla. Registro manual de recibo no duplicado con prestador del catálogo Proveedores, retención confirmada, pagos parciales vinculados al Egreso compartido, saldo y reversión. Reportes separan costo laboral de honorarios.
- Build y 13 suites correctas; pendiente validación externa de obligaciones, catálogo contable y sincronización de comprobantes, y retenciones a entidades. No se alteran los demás módulos ni se crean transferencias reales.

## V72.49 — 2026-12-23

- Personal: corrige colapso del cuerpo en los modales nativos observado en iPad (Planilla y demás formularios). Componente compartido en 15 vistas: layout de bloque, límite de altura por espacio real, acciones multilínea y scroll interno; preserva anchos y lógica previa, así como impresión.
- Build y 13 suites correctas, con regresión de alto disponible, cambio de viewport y footer multilínea. Validación en Safari/iPad físico pendiente.

## V72.48 — 2026-12-23

- Personal: alta independiente, historial/vigencias, filtros y métricas de remuneraciones, selección explícita de trabajador y un solo editor de sueldo mensual. Perfil de trabajador con información adicional plegable. Accesos Trabajadores/Remuneraciones primero; Preparar pago reutiliza Planilla Manual y el flujo de Egreso vinculado ya existente.
- Ampliación responsive de los modales de trabajador, ficha y remuneración con scroll propio y acciones permanentes. No se cambia el motor, reglas legales, otras aplicaciones ni los datos de ejemplo. Pendiente estructurar incidencias manuales, mapeo a catálogo y vencimientos, según sección 12. Build y 13 suites correctas; navegador Chromium local sin binario, pendiente revisión visual remota.

## 2026-12-23 — análisis Personal por etapas (documentación, HTML V72.47 sin cambios)

- Revisión de la estructura actual de trabajadores y remuneraciones y del repositorio vigente. Propuesta: comenzar con maestros y preparación de pago manual reutilizando Planilla y Egreso; novedades manuales sin Asistencia, calendario/pagos a cuenta, mapeo a catálogo existente, saldos y reportes sin duplicar. Gradual activación de Asistencia, vacaciones/permisos, adelantos/préstamos y beneficios.
- Se documentan brechas y criterios de aceptación en CONTEXTO.md y docs/personal-peru.md (sección 12). Propuesta pendiente de implementación; no se cambian fuentes funcionales, versión ni se ejecuta build/test.

## V72.47 — 2026-12-18

- Menú V3 opcional: variante de V2 sin márgenes superior, inferior ni izquierdo, con esquinas rectas y altura completa, incluidas contracción, hover y drawer. Anchos, colores, accesos, rutas y comportamiento compartidos; V1 y V2 conservados.
- Selector persistente de tres versiones y versión general sincronizada. Build y 13 suites correctas; Verificado en navegador de escritorio (1363 × 936): V3 sin márgenes (x=0, y=0, alto=936), V2 conserva márgenes de 8 px, y contraer/reabrir mediante hover sigue funcionando sin márgenes en V3. Revisión visual en tablet/móvil pendiente.

## V72.46 — 2026-12-18

- Menú V2: contexto de 180 px (antes 206), rail de 72 px intacto, ancho total 252 px; drawer de hasta 256 px. Conserva tipografía, controles y colores, optimiza márgenes interiores. V1 y lógica intactos.
- Build y 13 suites correctas; Verificado en navegador de escritorio (1363 × 936): rail 72 px, contexto 180 px, hueco 0, Ventas y Personal sin desbordar (nombres largos en dos líneas), drawer POS 184 px + 72 px. Revisión visual en tablet/móvil pendiente.

## V72.45 — 2026-12-18

- Menú V2: acentos discretos azul Gestión, verde POS, ámbar Restaurante, violeta Personal y gris azulado Almacenamiento. Sin línea lateral en el rail; menú contextual neutro con plomos suaves.
- Isotipo y versión al rail, nombre de la aplicación y control de contraer en cabecera contextual. Ocultar Volver y títulos repetidos solamente en V2. Restaurar marca y navegación V1 al cambiar preferencia. Mantener ancho y accesos globales.
- Build y 13 suites correctas; Verificado en navegador de escritorio (1363 × 936): cuatro aplicaciones visibles con los colores previstos, selección sin sombra lateral, contexto gris, logo/versión en rail incluso contraído, cabecera y ausencia de Volver en Personal/Restaurante y drawer POS; V1 recupera la marca y posición originales. Revisión visual en tablet/móvil pendiente.

## V72.44 — 2026-12-18

- Menú V2: ancho intermedio de 278 px (72 + 206), unido, etiquetas completas y filas más cómodas. Drawer adaptable con objetivos táctiles.
- Aplicaciones, Soporte y Mis pagos pasan al pie de la barra izquierda, mediante traslado de los controles originales; disponibles contraído y en las apps. V1 restaura ubicación original. Más conserva su selector.
- Build y 13 suites correctas; Verificado en navegador de escritorio a 1363 × 936: ancho real 278 px, separación 0, etiquetas completas (incluidas Aplicaciones y Restaurante), accesos globales visibles contraído, rutas Aplicaciones/Mis pagos y restauración V1; Soporte conserva un único botón y responde a abrir/cerrar (sin confirmar carga del servicio externo). Revisión visual en tablet/móvil pendiente.

## V72.43 — 2026-12-18

- Menú V2: un solo bloque oscuro con divisor fino, sin hueco ni doble redondeo. Ancho de escritorio 238 px frente a 292; iconos, filas y marca compactos. Restaurante abreviado sin salto de línea; nombre completo accesible.
- Drawer tablet/móvil/POS de hasta 252 px, objetivos táctiles de 44 px y expansión completa aunque escritorio estuviese contraído. V1 y navegación existente conservados.
- Build y 13 suites correctas. Verificado en navegador de escritorio (1363 × 936): bloque de 238 px sin hueco, rail contraído de 50 px, hover/fijación, drawer POS de 252 px sin hueco, Restaurante activado en la demo con etiqueta en una línea y menú contextual intacto. Reglas tablet/móvil probadas automáticamente; revisión visual en esos tamaños pendiente.

## V72.42 — 2026-12-18

- Menú V2 experimental y reversible en Ajustes > Aplicaciones > Preferencias de interfaz, con V1 intacto por defecto. Barra compacta de aplicaciones activas, Más, buscador y fijados; navegación contextual y los mismos submenús/rutas.
- Reutiliza apertura, cierre, hover, contracción, drawer y dock móvil; POS y cocina conservan sus modos de trabajo. Preferencia local; ningún cambio a operaciones ni datos.
- Build y 13 suites automatizadas correctos. Vista previa verificada en navegador de escritorio: V1/V2, Ventas, contracción/hover, Personal, POS amplio y su drawer, Más. Revisión visual en tablet/móvil pendiente; reglas responsive verificadas por pruebas.

## V72.41 — 2026-12-18

- Pedidos móvil: solo dos filas visibles, Pedidos/Mesas + Crear y búsqueda + Opciones; historial, Kanban, filtros y acceso a Cocina se despliegan en el mismo panel. Alcance visible junto al contador. Sin duplicar los controles; restauración de la barra original al pasar a escritorio.
- Build y doce suites correctos. Pendiente verificación visual en móvil físico; sin cambios al POS ni a otras funciones.

## V72.40 — 2026-12-18

- Pedidos de Restaurante: barra de acciones compacta y filtros plegables en pantallas estrechas; indicadores activos, búsqueda conservada, iconos accesibles en móviles pequeños y Kanban sin carriles vacíos en móvil. Escritorio/tablet de ancho suficiente mantiene filtros visibles.
- Build y doce suites correctos; sin cambios al POS, notificaciones o modelo de datos.

## V72.39 — 2026-12-18

- Restaurante: aviso sonoro y visual en Cocina al confirmar una comanda nueva/adicional; control táctil para activar/silenciar audio. Estado de preparación y listo global llegan al centro común con sonido y enlace al detalle; IDs estables y filtros por sede/empresa.
- Sin nuevos movimientos ni POS. Build y doce suites correctos; sincronización multiusuario, audio físico y push real pendientes.

## V72.38 — 2026-12-18

- Restaurante: unifica Órdenes y Pedidos en Pedidos, con Listado/Kanban, tipos Mesa/Delivery/Para llevar, historial, progreso por producto y acciones rápidas del tablero previo. Elimina pestaña y tablero duplicados; rutas anteriores siguen funcionando. Conserva Mesas, cocina, POS y cobro compartidos.
- Crear pedido usa el formulario existente, establecimiento y dirección condicional; cancelación y retorno al listado. Barra superior compacta y responsive. Build y once suites correctos; sin validación física ni backend multiusuario.

## V72.37 — 2026-12-18

- Órdenes como entrada a Restaurante: listado/Kanban, filtros, detalle, historial de preparación por producto, entrega/servicio y cobro independiente. Comandas incrementales con conservación de tiempos y ajustes; cocina en nueva pestaña y misma operación POS compartida.
- Build y once suites correctos, persistencia local por empresa, sin nueva venta ni caja. Permisos, tiempos de usuario y sincronización multiusuario reales pendientes de backend.

## V72.36 — 2026-12-18

- Mesas/Pedidos arriba junto a la búsqueda en POS de restaurante y al inicio del carrito móvil. Selector adaptable según ancho real del catálogo, controles táctiles y sección activa; conserva borradores y sincroniza navegación con el shell.
- Build y diez suites correctos. Sin modificar cobro ni cocina.

## V72.35 — 2026-12-18

- Panel de cocina aislado a pantalla completa, perfil de cocinero simulado, comandas de Mesas/Pedidos confirmadas, preparación individual y total, estados compartidos con el POS. Sin precios ni acceso a otros módulos en la vista demo.
- Persistencia local por empresa; no cambia cobro ni registro de venta. Build y diez suites correctos, incluida prueba de cocina y aislamiento de navegación. Permisos y sincronización multiusuario reales pendientes del backend.

## V72.34 — 2026-12-18

- Restaurante: elimina pestaña POS y la barra independiente de 55 px. Mesas inicia el flujo; Pedidos y Mesas comparten el carrito existente por orden. Selector en la fila de filtros, controles compactos en edición y adaptación táctil; se preservan los borradores retail al desactivar. Dock móvil con Mesas, Pedidos, Caja y Más, ruta directa de Pedidos.
- Build y nueve suites correctos, regresión de navegación y rutas verificadas. Pendiente revisión visual en dispositivos físicos.

## V72.33 — 2026-12-18

- Restaurante habilita POS, Mesas y Pedidos en el mismo marco y flujo de ventas existente. Salas y mesas abre la pestaña operativa; apertura, mesero, carrito persistente, confirmación y precuenta sin emitir documentos. Delivery/recojo con tablero de preparación y entrega. Cobro común, referencia operativa por venta y liberación de mesa al cierre. Retail intacto al desactivar.
- Estado demo por empresa, salones/mesas de ejemplo, sin cocina, impresoras ni reparto reales. Especificación en docs/restaurante-pos.md. Build y nueve suites automatizadas correctas; revisión visual responsive pendiente.

## V72.32 — 2026-12-18

- Restaurante abre un espacio con menú independiente como Personal; Salas y mesas como entrada, Volver a Inicio. Accesos a Punto de venta, Caja, Comandas, Modificadores, Zonas de producción e Impresoras.
- POS y Caja comparten exactamente las vistas y datos de Orden; los espacios específicos de Restaurante permanecen vacíos. Rutas legibles protegidas por empresa; accesos rápidos móviles propios.
- Build y ocho suites automatizadas correctas (rutas, marco compartido y activación). Pendiente revisión visual en tablet y móvil.

## V72.31 — 2026-12-18

- Restaurante pasa a Disponible/Activada, con activar, abrir y desactivar por empresa (desactivado de inicio). Menú dinámico, Mis aplicaciones y Ajustes > Aplicaciones sincronizados.
- Vista Restaurante vacía de demostración, sin funciones ni datos; ruta protegida si el módulo está desactivado.
- Build y ocho suites de pruebas correctas, incluyendo regresión de activación, filtros, persistencia y aislamiento por empresa. Pendiente revisión visual en tablet y móvil.

## V72.30 — 2026-12-18

- Herramientas se renombra Aplicaciones en navegación, encabezados y enlace de Ajustes; ruta `/#/marketplace` preservada.
- Restaurante: tarjeta de simulación en Todas y búsqueda, Próximamente, sin activación ni funciones.
- Build y ocho suites automatizadas correctas; búsqueda, filtros y etiquetas comprobados. Revisión visual local pendiente por ausencia del ejecutable Chromium.

## V72.29 — 2026-12-17

- Corrige bloqueo de aprobación heredado para líneas ya validadas por el motor; solo las alertas requieren revisión manual. Estado de validación en detalle de planilla.
- Prueba del editor V72.28 en navegador: editar base, cambiar flujo/saldo y guardar (5,000; netos 4,358 y 4,431.50). Prueba automatizada de aprobación completa y congelación de aprobados.

## V72.28 — 2026-12-17

- Planillas: editor único de conceptos, base mensual editable, AFP y modalidad, novedades/horas manuales, cálculo vivo de las bases, descuentos, aportes, quinta y neto. Se elimina del flujo la edición manual duplicada de tasas e importes derivados.
- Autocálculo de borradores al cambiar datos, conservando la vigencia contractual y los aprobados. Tabla AFP por devengo con comisión anual sobre saldo informativa, sin retención de sueldo en esa modalidad. Los pagos siguen vinculados a Egreso.
- Build y ocho suites automatizadas, incluyendo integración del script compilado con datos precargados, cambios de base/AFP/modalidad, cuatro administradoras, prima con tope y congelación de aprobados. Sin integración SBS automática de servidor.

## V72.27 — 2026-12-17

- Planillas: resolver alertas AFP y asistencia desde el propio borrador; acción explícita Recalcular borrador.
- Preparar ejemplo completa datos demo faltantes con las tasas existentes y confirma únicamente marcaciones sintéticas completas, sin modificar datos reales ni aprobados. El pago masivo se identifica con ese nombre; se conserva pago por trabajador y egreso compartido.
- Build y ocho suites, incluyendo regresión de datos demo antiguos y protección de marcas reales/meses aprobados. Revisión visual local pendiente.

## V72.26 — 2026-12-17

- Personal: ficha ampliada, horario, datos previsionales, saldos de migración; novedades por trabajador y período, parámetros vigentes, motor común con sueldo segmentado, asistencia, 25/35%, asignación, AFP/ONP, salud, quinta y simulación separada de cuarta. Retira accesos PLAME y conserva cálculo.
- Beneficios con base histórica, variables regulares, períodos CTS/gratificación, saldo vacacional y propuesta de liquidación revisable. Las tasas futuras y casos especiales requieren confirmación.
- Egreso compartido para retenciones/aportes; paneles conectados de flujo real, por pagar y resultado operativo devengado sin sumar a cifras ficticias.
- Documentación, memoria y casos de prueba en el repositorio. Build y ocho suites automatizadas; pendiente revisión visual por falta del binario local Chromium y validación de regímenes/casos especiales con contador. No se ejecutaron macros ni se copiaron datos privados.

## V72.25 — 2026-12-17

- App > Personal: se retira Resumen del menú lateral y del dock móvil; la entrada y los enlaces anteriores abren Trabajadores. Se cambia «Volver a Orden» por «Volver», manteniendo la acción y el estilo. Las otras vistas no se modifican.
- Se sincroniza la versión global en pos-build.cjs, las comprobaciones de versión y la memoria oficial. Build y las siete suites de pruebas correctos; regresión de navegación añadida. Revisión visual en navegador local pendiente (binario Chromium ausente).

## Continuidad multiplataforma — 2026-12-17 (V72.24 sin cambios funcionales)

- Se incorpora AGENTS.md como protocolo común de trabajo, CLAUDE.md y GEMINI.md como entradas para otros asistentes. Se mantiene CONTEXTO.md como memoria oficial y única.
- Se exige actualizar CONTEXTO.md y CHANGELOG.md junto con cada cambio; consultar siempre el estado vigente de factpro/html en main y preservar el historial, los módulos y la URL del proyecto.
- Base verificada: `b751892` (V72.24). Se revisaron los archivos de documentación y el árbol del repositorio. No se modificó código ni se ejecutaron pruebas funcionales o de despliegue.

## V72.24 — 2026-12-17

- Herramientas > Análisis de ventas: activar, abrir y desactivar por empresa, desactivado por defecto. Sincroniza Reportes y Mis aplicaciones; conserva los reportes guardados y los cálculos existentes.

## V72.23 — 2026-12-17

- Almacenamiento se ubica en el menú desplazable antes de Ajustes; deja de estar fijo en el pie del menú. Se conserva su activación por empresa.

## V72.22 — 2026-12-17

- Herramientas > Almacenamiento: activar, abrir y desactivar por empresa; sincroniza el menú y Mis aplicaciones. Se conservan archivos y descargas, así como Descarga masiva de Reportes.

## V72.21 — 2026-12-17

- Flujo de caja: columna «Resumen del período» en pantalla y CSV; sin sumatoria para saldo inicial ni saldo final. Los saldos mensuales, indicadores y totales de movimientos se conservan.

## V72.20 — 2026-12-17

- Pago de cuotas y amortización desde el Egreso compartido, con desglose editable y pago parcial, también seleccionable desde Movimientos.
- Edición del cronograma confirmado: pagos anteriores, parciales y registrados inmovilizan sus cuotas; correcciones auditadas del resto sin duplicar caja.
- Clasificación por financiación del flujo existente; detalle e identificadores vinculados, sin inventar cuentas contables.

## V72.19 — 2026-12-17

- Préstamos V3: genera automáticamente fechas, principal, intereses y cargos estimados según cantidad, TEA y periodicidad; edición y conciliación del banco conservadas.
- Préstamos vigentes: cronograma completo o cuotas pendientes al corte, marcación masiva y abonos anteriores por componente. Diferencia entre apertura, pago real y proyección; no duplica caja.
- PDF de sustento adjunto al crear/editar y desde detalle, persistido localmente por empresa/préstamo; descarga posterior.

## V72.18 — 2026-12-17

- Préstamos V2: cronograma del banco por defecto, tabla tipo hoja de cálculo, preparación de filas y pegado desde Excel/CSV con fechas DD/MM/AAAA y separadores de importes.
- Saldo inicial, cuota declarada, TEA/TCEA informativas, totales y diferencias visibles antes de guardar. Conciliación explícita de hasta 3 céntimos por ajuste; conserva referencias originales.
- Editor compartido con reprogramaciones; mantiene el flujo de movimientos y pagos existentes.

## V72.17 — 2026-12-17

- Finanzas > Préstamos empresariales: alta, edición, cronograma manual/importado o estimado, cargos, pago parcial, amortización, reprogramación, refinanciamiento y anulación.
- Desembolsos/pagos conectados al modal compartido de Movimientos, con deuda y conciliación por empresa/moneda.
- Proyección de cuotas en Cuentas por pagar, saldos e historial de Bancos y cajas, financiación real en Flujo de caja e impacto gerencial separado en Balance operativo.
- Fórmulas de cálculo, validaciones y documentación para desarrollo. Prototipo local.


Historial inicial reconstruido a partir de los commits existentes en main, verificados el 3 de diciembre de 2026. Los cambios aquí descritos corresponden a los mensajes de commit; no constituyen una auditoría funcional de todas las pantallas.

## 2026-12-04 — V71.18

- Encabezados de tablas compartidos: 13 px en escritorio, 12 px en espacios estrechos, seminegrita 600, color #374151. Sin incrementar padding ni cambiar datos, acciones, columnas o lógica. Se excluyen tablas de impresión y diálogos.
- Estilo centralizado al cargar los módulos; validación visual pendiente.

## 2026-12-04 — V71.17

- Nueva venta V22: buscador integrado al pie de la tabla de productos, sin fila vacía ni etiqueta redundante. Acciones Nuevo, Manual, búsqueda y código conservadas, con adaptación móvil.
- Se mantienen los scripts del módulo y los otros módulos sin cambios. Validación visual pendiente.

## 2026-12-04 — V71.16

- Se revierte el panel flotante de escritorio de V71.15. Notificaciones, Mis tareas y Mis notas vuelven a ocupar su espacio integrado original.
- Abrir cualquiera de los tres paneles contrae el menú izquierdo si está expandido; en móvil cierra el menú abierto. Al cerrar el panel, el menú queda contraído hasta que el usuario decida expandirlo.
- Módulos embebidos sin cambios; comparación exacta de alcance verificada. Prueba visual pendiente.

## 2026-12-04 — V71.15

- Paneles de Notificaciones, Mis tareas y Mis notas en escritorio se superponen al contenido sin redimensionar el módulo ni desplazar filtros. Se mantienen la navegación fijada y el comportamiento móvil/tablet existente.
- Base V71.14 verificada. Los módulos HTML embebidos permanecen idénticos; se sincronizan título, versión global y nombre de descarga.
- Comprobación de alcance por comparación de contenido; prueba visual en navegador pendiente.

## 2026-12-03 — V67

- Cuentas por cobrar V4 y Cuentas por pagar V1: compartir estructura responsive y acciones de cartera.
- Cobrar/Pagar abren el modal real de Ingresos y egresos V9 sobre la cartera, precargando contacto, moneda, documento y saldo seleccionado; admite pago parcial y selección del mismo contacto y moneda.
- Registro único en OrdenFunds, actualización de la cartera por las asignaciones del movimiento. Identificadores de cartera separados para evitar cruces entre series de datos demo.
- Cuentas por pagar parte de documentos de ejemplo del módulo de movimientos; vencimientos y datos auxiliares son demostrativos. No se declara conciliación integral con todos los documentos de compras/ventas del prototipo.
- Sintaxis de scripts comprobada; prueba funcional y visual en navegador pendiente.

## 2026-12-03 — V66

- Cuentas por cobrar: reutilizar controles en una cuadrícula móvil; búsqueda y botón negro juntos, fecha en fila propia, sede/moneda/exportación alineados. Controles táctiles de 44 px, filtros y pestañas adaptables. En móviles estrechos Buscar y Exportar conservan iconos y nombres accesibles.
- Se mantienen lógica, tarjetas móviles y vista de escritorio. Sintaxis JS verificada; prueba visual en dispositivo pendiente.

## 2026-12-03 — V65

- Cuentas por cobrar: corregir botón negro junto al campo de búsqueda; ahora dice Buscar y ejecuta el filtrado existente (también con Enter), sin abrir el registro de cobros. Se conserva el filtro en tiempo real y las acciones individuales de cobro.
- Sintaxis de scripts comprobada; revisión visual pendiente.

## 2026-12-03 — V64

- Cuentas por cobrar: ocultar título y selector Documentos/Clientes de la cartera; agregar acción negra junto al buscador y reorganizar sede, moneda, fecha y exportación.
- Recuperar filtro de fechas por vencimiento o registro, con rango opcional. Agregar conserva el flujo de registrar cobro existente.
- Comprobación de sintaxis de los scripts del módulo; revisión visual pendiente.

## 2026-12-03 — V63

- Botón Crear: base clara, icono degradado azul, hover diagonal suave y estados de apertura y foco.
- Se mantiene el HTML integrado, el menú desplegable y su lógica; solo se añade CSS al botón compartido y se actualizan las referencias de versión y descarga.

## 2026-12-03 — V62 (versión de partida del historial)

- `9fa6f24` — Sincronizar versión en título de navegación.
- `86876a6` — Retirar botones independientes de filtros de todas las vistas.

## 2026-12-03 — V61

- `b3e0352` — Compactar listado de gastos e ingresos y egresos.

## 2026-12-03 — V60

- `45b765c` — Compactar encabezado compartido a 48 px.

## 2026-12-03 — V59

- `8475979` — Equilibrar eje de iconos y quitar espacio de scrollbar exterior.

## 2026-12-03 — V58

- `0239b75` — Compactar barra lateral y eliminar margen derecho sobrante.

## 2026-12-03 — V57

- `43531c1` — Simplificar barra derecha de herramientas.

## 2026-12-03 — V56

- `19f9d47` — Fondo general #f8fafc y descarga HTML actualizada.

## 2026-12-03 — V54

- `4507cfa` — Quitar asistente flotante y añadir descarga HTML al menú.

## 2026-12-03 — V53

- `454110e` — Publicar prototipo Orden V53 con rutas compartibles.

## Documentación de continuidad — 2026-12-03

- Incorporación de CONTEXTO.md y CHANGELOG.md.
- Se conserva index.html V62 sin modificaciones.
- No hay registros independientes de V55 ni de versiones anteriores a V53 en el historial consultado; no se inventan cambios faltantes.

## Formato de próximas entradas

### AAAA-MM-DD — VXX

- Módulo o vista: cambio realizado.
- Validación realizada y pendientes, si los hay.
- Commit de referencia, cuando esté disponible.

## 2026-12-16 — V72.03

- Nuevo grupo SUNAT y Torre de control: periodo de emisión mensual o todos los periodos, resumen interactivo por estado y tipo, vencimientos, búsqueda, filtros, detalle y CSV.
- Reglas de plazos separadas: factura y notas vinculadas +3 días; boleta y notas vinculadas +5 individual / +7 resumen; GRE antes del traslado. Alertas del prototipo agrupadas por empresa y prioridad en la campana existente, sin duplicar avisos sin cambios; conservación de grupos resueltos.
- Datos de demostración claramente identificados; no consulta, transmisión, anulación o conciliación fiscal real. La lista de documentos de la base es compartida y se limita a la primera empresa de demostración; las guías locales se leen por empresa.
- Portal contable multiempresa, buzón SOL, ficha RUC, obligaciones, declaraciones y pagos quedan como evolución futura, no se implementan aquí. Motor de notificaciones real deberá ejecutarse en servidor aun con usuarios desconectados.
- Se mantiene V72.02 (incluyendo Personal). Pruebas unitarias de reglas y build positivos.

## 2026-12-16 — V72.04

- Acceso directo SUNAT en el menú principal, sin submenú; la ruta existente se conserva.
- Se retira la matriz redundante por tipo de documento para priorizar los indicadores, alertas y listado de incidencias. Se mantiene el filtro por tipo, periodo, estado y prioridad, detalle, CSV y campana.

## 2026-12-16 — V72.05

- Estados SUNAT: Registrado, Rechazado, Aceptado, Por anular y Anulado. Los plazos continúan como alertas independientes; no son estados.
- Acción Enviar solo para documentos registrados, en el listado y detalle de SUNAT, también en móvil. Reutiliza la confirmación existente en Documentos y simula el envío de las guías y ejemplos; sin conexión fiscal real.
- Se alinean los filtros del listado de Documentos y los registros de demostración anteriores.

## 2026-12-16 — V72.06

- Envío directo del documento registrado en la demostración: sin confirmación ni cambio de vista; pasa a Aceptado y actualiza los indicadores.
- Simular vencimiento SUNAT hoy en las preferencias de la campana crea un documento de prueba registrado, con fecha límite de hoy, y actualiza la agrupación de notificaciones. Al enviarlo se recalculan los pendientes y se conserva el historial resuelto.
- Estado simulado de los comprobantes persistido localmente por empresa; sin transmisión real a SUNAT.

## 2026-12-16 — V72.07

- El centro de notificaciones permite simular el envío de cada comprobante registrado que vence hoy, sin modal ni navegación. Actualiza el listado SUNAT, la alerta y la campana; confirma la aceptación simulada sin transmisión fiscal real.

## 2026-12-16 — V72.08

- Personal: se elimina la fila independiente de acciones; el resumen abre con los indicadores, las acciones se integran en sus tarjetas y los listados reutilizan las barras de búsqueda.
- Asistencia reúne la marcación y el registro manual con sus pestañas; los controles individuales se integran con sus filtros. Se conservan modales, marcaciones, planillas y los cambios SUNAT de V72.07.


## 2026-12-16 — V72.09

- Análisis de ventas V2: filtro Periodo Anual/Mensual, selector compacto de varios años y mes explícito; comparación de diciembre parcial con el mismo corte y aviso de año incompleto.
- Tabla, leyenda y gráficos con colores consistentes por año, separación de grupos y selección plegable de indicadores. Se preservan filtros, subagrupación, detalle, paginación, CSV y reportes guardados.
- Ventas brutas sin IGV antes de descuentos; ventas netas sin IGV, ajustes, IGV y total facturado separados. Datos demo; no se modifica la fiscalidad real.
- Build completo y pruebas SUNAT existentes positivos; pruebas de cálculo del reporte (1 a 10.000 productos, cinco años, mensual/anual, importes y gráficos) positivas. Validación visual en navegador pendiente.


## 2026-12-16 — V72.10

- Análisis de ventas: revisión visual en navegador de cinco años y selección mensual. Se compactan filtros e indicadores en laptop y se evita el título duplicado dentro del sistema; en móvil los controles conservan su distribución adaptable. Build y pruebas de cálculo/SUNAT positivos.

## 2026-12-16 — V72.11

- Personal / Asistencia: tablero diario administrativo con sede, área, código, horario, cuatro marcaciones, refrigerio efectivo, horas, tardanzas, retiros anticipados, extras, estado y evidencia; filtros, CSV y matriz mensual conservada. Ejemplo diario pendiente de revisión.
- PersonalPRO: vista web independiente preparada para WebView, con marcación secuencial, horario, historial individual, selfie configurable y QR rotativo local de 10 segundos.
- PersonalPRO Kiosko: pantalla independiente para tablet/mostrador, teclado de código, marcación según secuencia, cámara en pantalla, confirmación con hora y reinicio para el siguiente trabajador. Configuración por empresa y canal desde administración; fotos de ejemplo consultables en el tablero.
- Prototipo local: marcas, configuración y fotos permanecen en localStorage de la misma empresa y navegador; QR local y lector nativo si el navegador lo soporta. Solo identidades demo, sin autenticación, reconocimiento facial, almacenamiento remoto, geolocalización ni sincronización entre dispositivos real.
- Build, pruebas SUNAT, pruebas de secuencia/horas/selfie y render del tablero y QR positivos.

## 2026-12-16 — V72.12

- Tras revisar el despliegue V72.11 en navegador, se compactan indicadores, filtros y filas del tablero. La incidencia conserva su detalle y el resumen aclara horas cumplidas/pendientes sin aumentar la altura de cada trabajador.
- PersonalPRO y Kiosko: ajustes de marca y distribución para tablet vertical. Verificados en V72.11 el acceso de ejemplo, registro de entrada compartido con Kiosko, pantalla de selfie obligatoria y generación de QR. Captura real de cámara pendiente de prueba con un dispositivo.

## 2026-12-16 — V72.13

- Régimen laboral centralizado por empresa y fecha de vigencia, con referencia REMYPE y sustento; alta de trabajador y contratos muestran el régimen sin selector. Remuneraciones ya no crea contratos ni cambia el régimen.
- Se preservan los contratos históricos y las planillas aprobadas. Regularización excepcional documentada en la ficha del trabajador; los borradores afectados requieren recálculo. La microempresa precargada es un ejemplo, sin validación oficial.
- Pruebas de formularios, herencia por fecha, preservación de contratos y planillas, PersonalPRO y SUNAT.

## 2026-12-16 — V72.14

- Personal: egresos vinculados a planilla individual/masiva, beneficios y desembolso, ingreso por devolución; saldo desde las asignaciones de Movimientos, anulación controlada y preservación histórica.
- Beneficios y liquidaciones: cálculo referencial CTS/gratificación por régimen, detalle de liquidación, borrador, aprobación y pago. Permisos y vacaciones: aprobación, goce, reprogramación, anulación, sustento y descuento de permisos sin goce.
- Guía de reglas laborales, fórmulas y diseño escalable Perú 2026 en docs/personal-peru.md y vista /#/personal/formulas; explicita límites y funciones pendientes.
- Pruebas automatizadas de asignaciones, saldos, reversión, régimen, CTS, gratificación y compilación; se mantienen pruebas previas de PersonalPRO y SUNAT.

## 2026-12-16 — V72.15

- Personal: se sitúa la barra de búsqueda, filtros y acciones (Crear / nuevo registro) inmediatamente debajo del encabezado en los listados; conserva los mismos controles y manejadores. Las métricas permanecen visibles pero más compactas. Los paneles de simulación y saldo vacacional permanecen disponibles debajo de la barra.
- Se limita el ajuste a los listados de Personal, sin modificar cálculos, pagos, asistencia, modales ni otras vistas de Orden.

## 2026-12-16 — V72.16

- Cabecera global: se corrige la franja vacía superior observada en una grabación de SUNAT en iPad. Una sola fila de 54 px con contenido centrado de 44 px, sin márgenes ni relleno vertical heredado; el mismo ajuste aplica a todos los módulos donde se usa el encabezado responsive y el menú desplegable.
- Se conserva la barra superior de Personal de V72.15, la distribución de escritorio, los controles, menú, rutas y cálculos anteriores. Verificación visual en iPad físico pendiente.
