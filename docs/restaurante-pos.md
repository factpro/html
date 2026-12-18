# Restaurante — POS compartido (V72.33)

Activación de Restaurante por empresa en Aplicaciones (inicialmente desactivado). El POS retail mantiene catálogo, búsqueda, variantes/unidades, descuentos, impuestos, cliente, documento, pestañas, cobros y documentos de la venta existente. Cuando Restaurante está activo, aparecen POS, Mesas y Pedidos en esa misma vista. La ruta de Restaurante abre POS y Salas y mesas abre la pestaña Mesas del mismo marco `venta`. Caja sigue siendo la vista común.

## Flujo operativo de demostración

- Mesas: por establecimiento del formulario de venta, dos salones de ejemplo (8 mesas y 4 mesas). Apertura con mesero del selector existente y comentario. Solo una orden viva por empresa/establecimiento/salón/mesa. Libre, abierta sin confirmar, en atención con una confirmación. Al volver a una mesa se recupera el carrito; cerrar pestaña no cancela la orden. Cancelación explícita o cobro registrado libera la mesa.
- Pedidos: delivery o para llevar, comentario, teléfono y dirección en delivery. Se abre una pestaña del mismo POS. Tablero pendiente → en preparación → listo → entregado; avance manual habilitado tras confirmación. Estado operativo y cobro separados, se puede entregar antes/después de registrar la venta.
- Confirmar orden guarda la revisión del carrito localmente sin generar documento, movimiento de caja ni emitir comanda a cocina. Cambios en productos, cliente, descuento, etc. requieren confirmar otra vez antes de avanzar o cobrar; nueva revisión de pedido vuelve a Pendiente. Entregado no edita productos. Precuenta visual/imprimible sin validez fiscal.
- Cobrar llama al modal existente. El commit de venta guarda `restaurantOrderId` como referencia operativa, conserva medios, montos, vuelto, crédito y lógica de la venta común. El registro exitoso vincula el documento y bloquea otra venta de esa misma orden; el pedido cobrado puede avanzar hasta entrega. El botón Nueva venta vuelve a Mesas/Pedidos desde la orden.
- Estado local por empresa en `orden.restaurant.orders.v1.<id>`, independiente de activar/desactivar. Si el almacenamiento falla, se avisa y conserva el estado en memoria. No contiene adjuntos binarios; las pestañas activas en sesión conservan el carrito común. El prototipo no sincroniza entre dispositivos/navegadores, no integra cocina ni impresora, no configura disposición/reservas reales ni gestiona reparto externo. Comandas, Modificadores, Zonas de producción e Impresoras siguen sin implementar. No usar datos reales.

Para producción: transacciones atómicas y claves idempotentes de orden/venta en servidor, control de concurrencia para mesas, permisos por sede, historial de revisiones y anulación de comandas, estado de entrega/cobro, tickets y protección de datos. No crear otro POS ni otro libro financiero.

Pruebas: `node pos-build.cjs`, `node restaurant-pos.test.cjs`, `node sales-report.test.cjs` y resto de suites del repositorio.
