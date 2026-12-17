# Préstamos empresariales — Orden V72.17
Prototipo HTML con estado local por empresa. No es motor financiero certificado, contabilidad de devengo ni integración bancaria.
## Fuentes y prioridad
1. Cronograma firmado/emitido por el acreedor, incluyendo reprogramaciones, seguros, comisiones y mora.
2. Cálculo estimado para elaborar una propuesta; jamás reemplaza datos contractuales. Se importan fechas e importes del cronograma y se valida exactamente el total del capital.
- SBS, Reglamento de Gestión de Conducta de Mercado del Sistema Financiero, Res. SBS 3274-2017, art. 13 y anexo 1: https://www.sbs.gob.pe/Portals/0/jer/Auto_Nuevas_Empresas/Sistema_Financiero/7.%20Reg.%20de%20Gesti%C3%B3n%20de%20Conducta%20de%20Mercado_%20Res.%20SBS%20N%C2%B0%203274-2017.pdf
- NIC 7 (MEF), actividades de financiación y exclusión de transacciones sin efectivo: https://www.gob.pe/institucion/mef/informes-publicaciones/6863222-nic-7-del-2023-estado-de-flujos-de-efectivo
## Fórmulas implementadas
Importes enteros en centavos; tasas decimales internamente. f = número de cuotas por año, n = cuotas, P = principal.
- TEA a tasa periódica: i = (1 + TEA)^(1/f) - 1.
- TEM: i = (1 + TEM)^(12/f) - 1.
- TNA convertible f veces: i = TNA/f. No confundir nominal y efectiva; seleccionar convención contractual.
- Base de días efectivos 360/365: i_j = (1 + TEA)^(d_j/base) - 1, d_j = días entre las fechas de cálculo, desembolso y pago. No presupone días 30/360. Para TNA/TEM se obtiene primero la TEA equivalente.
- Francés: C = P*i/(1-(1+i)^(-n)); para i=0, P/n. En periodos irregulares se calcula la cuota base como P dividido entre la suma de factores de descuento acumulados. Se admite carencia de principal, no capitalización automática de intereses.
- Alemán: principal de cada cuota = P/n, interés = saldo inicial de la cuota * i.
- Bullet: principal completo en la última cuota, intereses periódicos.
- Seguro fijo + seguro porcentual por periodo sobre el saldo inicial; comisión fija por cuota; mora manual según contrato.
- Total cuota = capital + interés + seguro + comisión + mora; se redondea cada componente en centavos y la última cuota ajusta el principal residual.
- Costo efectivo anual **estimado**, no TCEA contractual: resolver por bisección neto = suma(cuota sin mora futura / (1 + tasa)^(días/365)). No calcular si las fechas no permiten un resultado significativo; la TCEA oficial requiere aplicar las reglas del contrato y del marco pertinente (excluir partidas no aplicables, anualización según frecuencia). No usar TCEA como tasa de amortización.
- Saldo de capital = principal reconocido - capital efectivamente pagado. Intereses futuros no se suman al saldo de capital.
- Diferencia = saldo de capital - suma de capital de cuotas; impedir confirmación si no es cero.
- Porción corriente de control = principal vencido y a vencer en 12 meses; porción no corriente = principal restante. Si cronograma histórico sustituido o pendiente de reprogramar, capital por clasificar. La presentación contable formal requiere verificar exigibilidad, derechos contractuales y medición.
## Escenarios y movimientos
- Nuevo préstamo: contrato confirmado por desembolsar; el ingreso real se genera desde el modal de Movimientos al registrar el desembolso neto. Diferencia de principal contractual versus efectivo neto es información contractual (retención/cargos iniciales, no ingreso fantasma ni gasto automáticamente).
- Vigente: registrar principal original, capital pendiente al corte, cuotas pendientes incluyendo vencidas. No crear un ingreso histórico. Para historial previo se necesita migración y conciliación.
- Refinanciamiento directo: nuevo principal = saldo de origen + efectivo adicional + cargos capitalizados del contrato. Origen queda vinculado como refinanciado. No simular transferencias. Para desembolso bruto real, registrar nuevo ingreso y amortización/liquidación anterior como egreso separado.
- Pago: elegir cuota; desglosar capital/interés/seguro/comisión/mora, cada importe máximo saldo del componente. Pago parcial permitido. Continúa al mismo modal Egreso/Ingreso existente; moneda fija al contrato; banco/caja, fecha, voucher, referencia, tipo de cambio si USD. Cuenta del movimiento compartido, no duplicar libro; identificador de solicitud único.
- Amortización extraordinaria/liquidación: capital máximo saldo, cargos según banco. Bloquea nuevas cuotas hasta registrar cronograma real actualizado. Nueva revisión conserva histórico; no inventar recálculo de penalidades ni intereses ya devengados.
- Anular movimiento erróneo: conserva motivo e historial, excluye totales y reabre componente de cuota. Desembolso no se anula si tiene pagos, refinanciaciones y revisiones bloquean reversión incompatible. No es una devolución bancaria real.
- Borrador: editar, eliminar, confirmar; contrato confirmado: editar metadatos; cambios financieros mediante reprogramación/refinanciamiento.
## Conexiones
- Estado de contratos por empresa: orden.business.loans.v1.<company>. Dinero: ledger existente orden-funds-demo-v4; loanCompany + loanLink {loan,kind,installment,parts,revision,token}. Fuente de pago y saldo = movimientos activos unidos al contrato; evitar registros paralelos.
- Bancos y cajas: adición/reversión idempotente de movimientos a saldos e historial de cuentas existentes (Caja principal se proyecta en Caja general; cuenta USD adicional si no existe).
- Caja de turno: muestra movimientos de efectivo por fechas, no se imputan automáticamente a turno POS sin identificación de sesión.
- Cuentas por pagar: cuotas financieras visibles separadas de compras; pago directo mediante el mismo modal.
- Flujo de caja: categoría financiación; capital e intereses/costos, cuadro real por periodo/moneda y cuotas proyectadas. Matriz legacy PEN 2026 conserva datos demo y suma movimientos de préstamos reales del prototipo; panel separado muestra solo registros de préstamos. Cargos se muestran desglosados en panel. No tratar proyección como caja real.
- Balance operativo: separa deuda y flujo financiero de utilidad operativa; intereses pagados no son gastos devengados. Muestra pasivos financieros gerenciales y por clasificar; no constituye balance general completo.
## Producción (pendiente)
Backend MongoDB multi-tenant con aislamiento y permisos, transacciones, Decimal128/centavos, idempotencia de solicitudes, conciliación bancaria, control de periodos y eventos históricos, anexos privados e historial de ajustes sin sobreescritura. Identificadores de cuenta/banco y empresa canónicos, integración a caja por sesión, tasa y tipo de cambio de fecha real, moneda funcional, costo amortizado y devengo con marco contable vigente, comisiones contractuales y reclasificaciones. Importación XLSX/PDF, tasa variable y convenciones 30/360, prepagos con recalculo contractual, moras pactadas, préstamos con múltiples desembolsos y refinanciaciones parciales requieren ampliar el modelo. No prometer coincidencia con todos los bancos sin su cronograma y reglas.
