# Navegación experimental V2
Fecha: 2026-12-18 · Orden HTML V72.47.

## Decisión
Dos versiones intercambiables, solo de navegación. V1 es el diseño original y valor predeterminado. V2 separa la selección de aplicaciones del menú contextual; no es una nueva interfaz para formularios o listados.

### Preferencia
Ajustes > Aplicaciones (ruta `/#/config-apps`) > Preferencias de interfaz (plegada por defecto) > Menú V1 / Menú V2. Persiste en `orden.ui.menu-version` en el navegador y el cambio no recarga el documento. Los accesos fijados se guardan en `orden.ui.menu-pins.v2`; máximo cinco incluyendo Gestión, que no se puede desfijar. Más lista las aplicaciones actualmente habilitadas, permite buscarlas y gestionarlas. La barra no se muestra si la única app disponible es Gestión.

### Aplicaciones reales y fuentes de verdad
- Gestión: `inicio` y rutas existentes de Gestión; conserva todos los submenús actuales.
- Punto de venta: `pos`, solo con OrdenPOS.enabled(). En el drawer contextual se conservan accesos a venta, documentos y caja existentes.
- Restaurante: `restaurante-pedidos` y subrutas existentes, solo con OrdenRestaurant.enabled(). Cocina abre nueva pestaña mediante la funcionalidad previa. No se unifica con Pedidos comerciales.
- Personal: `rrhh-empleados` y subrutas existentes, solo con OrdenHRTool.enabled().
- Almacenamiento: `almacenamiento`, solo con OrdenStorage.enabled(); acceso a descarga masiva existente.
- Extensiones integradas (Firmas, Recordatorios, Análisis de ventas) continúan dentro de su módulo. No se crean apps o rutas que no existan.

Solo cambia la navegación: reutilizar `show()`, las protecciones, historial y marcos actuales. Los accesos visibles se sincronizan sin modificar los atributos de activación de los módulos. El último acceso estable de cada aplicación se recuerda durante la sesión (por empresa), sin reabrir el editor de pedido, la cocina exclusiva ni el modal de alta de trabajador. No se agregan permisos reales al prototipo.

### Responsive y compatibilidad
- Escritorio: barra compacta fija y menú original al lado, reutilizando la contracción/fijación, hover y cierre originales. El menú contextual se oculta al contraer, y se conserva la barra de aplicaciones.
- Tablet/móvil: reutilizar los breakpoints existentes, botón de cabecera, drawer, velo, Escape y dock. Las barras de V2 componen el drawer y se ocultan al navegar.
- POS y edición de pedido/mesa conservan el modo de espacio amplio ya existente; abrir menú muestra el drawer. Cocina mantiene pantalla completa sin navegación general.
- V1 no recibe reglas de layout de V2. Ningún cambio a cálculo, documento, pedido, pago, catálogo, empresa o datos demo.

### Desarrollo y pruebas
`menu-navigation.cjs` integra markup, controlador y CSS aislados al final del build. Ejecución: `node pos-build.cjs` y `node menu-navigation.test.cjs`. Las 13 suites del repositorio pasaron. Menús de Gestión, Personal y Restaurante comparados con V72.41 y coinciden byte a byte. La prueba automatizada comprueba rutas y estado del controlador compilado, no sustituye una prueba visual táctil. Vista previa confirmada en Chromium remoto a 1363 × 936: selector V1/V2, navegación Ventas/Listado, contracción y expansión por hover, fijación, Personal con su menú, POS con pantalla amplia y apertura de drawer, Más y acceso al catálogo. Chromium local sin binario; la herramienta remota no permite ajustar el viewport. La verificación visual en tablet y móvil queda pendiente; reglas responsive cubiertas por pruebas automatizadas.

### Ajuste visual V72.43
- Escritorio: rail 50 px + contexto 188 px, sin hueco; radio exterior de 14 px y separación interna de 1 px. Mismo mecanismo de contracción, hover y fijación. El rail contraído mantiene sus esquinas redondeadas.
- Tablet/móvil/POS: drawer conjunto de hasta 252 px (52 + 200), ancho limitado al viewport y controles táctiles de 44 px como mínimo. El menú contextual dentro del drawer no hereda la presentación contraída del escritorio.
- Se reduce altura de filas y densidad únicamente en V2; etiqueta Rest. conserva nombre accesible Restaurante y título completo en Más. Pie indica V2 cuando se elige V2; V1 restaura el texto original. No cambia estado/rutas ni funcionalidades.
- Build y 13 suites correctas; verificado en navegador de escritorio (1363 × 936): bloque de 238 px sin hueco, contracción/hover, drawer POS de 252 px, Restaurante activo sin truncamiento. Revisión visual en tablet/móvil pendiente.

### Ajuste V72.44
- 72 + 206 = 278 px, rail y contexto unidos; ancho de drawer hasta 278 px limitado al viewport. Etiquetas completas de una línea; filas de 39 px en escritorio y 44 px o más en drawer.
- Los tres grupos originales de Aplicaciones, Soporte y Mis pagos se trasladan a `ordenAppRailFixed` bajo Más. Al desactivar V2 o quedar solo Gestión se devuelven al nav original, sin clonar ID, eventos o vistas. Soporte usa el mismo botón y manejador; Aplicaciones y Mis pagos mantienen las rutas. Sincronización de ruta y acceso global intactos; a baja altura el rail completo tiene scroll.
- Build y 13 suites correctas, incluidas pruebas de traslado/restauración y acciones; Verificado en navegador de escritorio a 1363 × 936: ancho real 278 px, separación 0, etiquetas completas (incluidas Aplicaciones y Restaurante), accesos globales visibles contraído, rutas Aplicaciones/Mis pagos y restauración V1; Soporte conserva un único botón y responde a abrir/cerrar (sin confirmar carga del servicio externo). Revisión visual en tablet/móvil pendiente.

### Identidad visual V72.45
- Rail: Gestión azul, POS verde, Restaurante ámbar, Personal violeta, Almacenamiento gris azulado si está activo. Iconos con color propio, activo con fondo/borde tenue y sin línea interior lateral; Más y accesos generales neutros. Contexto en plomos suaves, con estado seleccionado legible y sin color por módulo.
- Los mismos nodos de isotipo y versión se trasladan al inicio de `ordenAppRailBrand`. La palabra orden se sustituye por el nombre de la aplicación solo cuando se visualiza V2. Se conserva el botón original de contraer y se ocultan Volver y títulos repetidos de las apps; la selección Gestión sigue siendo el retorno. Al pasar a V1 o quedar solo Gestión se restablece la marca original.
- Sin cambios de ancho, lógica, rutas o datos. Build y 13 suites correctas; Verificado en navegador de escritorio (1363 × 936): cuatro aplicaciones visibles con los colores previstos, selección sin sombra lateral, contexto gris, logo/versión en rail incluso contraído, cabecera y ausencia de Volver en Personal/Restaurante y drawer POS; V1 recupera la marca y posición originales. Revisión visual en tablet/móvil pendiente.

### Ancho contextual V72.46
- 72 + 180 = 252 px en escritorio; drawer de hasta 72 + 184 = 256 px, limitado al viewport. Solo se estrecha la segunda barra y se ajusta el relleno lateral; se conservan 13 px de texto principal, 12 px de submenú, alturas táctiles y mecanismo de contracción.
- V1, colores, marca, accesos generales y navegación sin cambios. Build y 13 suites correctas; Verificado en navegador de escritorio (1363 × 936): rail 72 px, contexto 180 px, hueco 0, Ventas y Personal sin desbordar (nombres largos en dos líneas), drawer POS 184 px + 72 px. Revisión visual en tablet/móvil pendiente.

### Tercera variante V72.47
- Ajustes > Aplicaciones > Preferencias de interfaz incorpora Menú V3, además de V1/V2. Se reutiliza `orden.ui.menu-version` con valores v1/v2/v3; los fijados y la lógica de apps son comunes a V2/V3. V1 por defecto. Selector reversible sin recarga ni cambios operativos.
- V3 conserva ancho 72 + 180 px en escritorio y drawer hasta 256 px, pero elimina márgenes y radio exterior; contexto flotante por hover empieza en top 0 y left 72 px cuando hay rail, y se extiende hasta bottom 0. Barra única, contraída y drawer también pegados al borde. V1/V2 siguen con sus estilos originales.
- Build y 13 suites correctas; Verificado en navegador de escritorio (1363 × 936): V3 sin márgenes (x=0, y=0, alto=936), V2 conserva márgenes de 8 px, y contraer/reabrir mediante hover sigue funcionando sin márgenes en V3. Revisión visual en tablet/móvil pendiente.


### Menú operativo POS V72.63
- En V1/V2/V3, el drawer del POS es contextual. V1 mantiene Volver, V2/V3 usan el rail Gestión. Las rutas `/#/pos/<sección>` son alias: se conserva `currentRoute` canónico para las llamadas desde los iframes, sin crear una vista por alias. La selección del submenú queda en POS hasta salir a otra app; regresar desde el rail restaura la ruta estable por empresa. Las rutas antiguas de Gestión permanecen válidas y no se redirigen a POS.
- Egresos usa el filtro out de Movimientos, Cobros usa cuentas por cobrar, Devoluciones usa NC, consultar productos usa el panel de stock actual. Caja actual/historial/ventas del turno comparten la caja de demostración; el análisis de ventas se muestra únicamente si la extensión está activada. El estado de caja se lee del único marco existente. El selector original de lista de precios se traslada al POS retail; aún no aplica una tabla diferenciada de precios por producto.
- No hay integración nueva de caja/turnos ni permisos reales por operario. Build y 14 suites automatizadas correctos. Pendiente revisión visual en navegador y dispositivos.


### Movimientos POS V72.64
- En V1/V2/V3, Movimientos es un acceso directo debajo de Vender, sin desplegable ni Documentos. `/#/pos/movimientos` utiliza el marco específico vacío `pos-movimientos` (fondo blanco), conserva la cabecera y no registra operaciones.
- Las rutas anteriores de Documentos, Ingresos y Egresos continúan resolviendo sus vistas compartidas; el flujo interno que solicita Movimientos de Gestión se resuelve mediante `/#/pos/movimientos-registro`. No se elimina ninguna vista de Gestión ni se cambia Caja. Build y 14 suites aprobadas.

### Punto de venta simplificado V72.65
- V1/V2/V3 muestran Vender, Movimientos de dinero, Devoluciones y Caja como accesos directos (Volver solamente en V1). Cobros, Documentos, Clientes, Inventario y Reportes dejan de figurar en el menú POS, no se eliminan de Gestión ni se invalidan sus alias previos.
- `/#/pos/movimientos` reutiliza el marco de Movimientos con filtro Todos; sustituye la vista vacía de V72.64. `/#/pos/movimientos-registro` sigue resolviendo el mismo marco. `/#/pos/caja` entra a Caja actual; Historial sigue dentro de la vista, con Caja seleccionada en el menú. No se crea otro libro de caja.
- Nombre visible completo Punto de venta en el rail (etiqueta adaptable en dos líneas) y cabecera. Identificadores técnicos, URL, módulos de Gestión y Restaurante, estado de venta, selector de precios y caja permanecen intactos. Build y 14 suites aprobadas; revisión visual pendiente.

### Historial de ventas V72.66
- Acceso directo bajo Vender y antes de Movimientos de dinero, en todas las versiones del menú. Reutiliza `/#/pos/documentos` y el marco canónico de documentos comerciales, con título contextual Historial de ventas. No agrega filtros, datos ni formularios de origen POS. Gestión conserva su vista; los demás accesos simplificados no cambian.
