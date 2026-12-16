# Personal — especificación funcional y fórmulas (Perú)

Versión: PE-2026-12 · revisión 16/12/2026 · sector privado común y especial MYPE. Diseño operativo, no contabilidad avanzada.

> El prototipo no es una planilla certificada ni valida REMYPE, T-Registro, AFPnet, EsSalud o SUNAT. Las bases, historial y elegibilidad deben ser revisados por el responsable de nómina. Los regímenes especiales (agrario, construcción civil, hogar, etc.) deben implementarse como plugins de reglas independientes, no como un porcentaje global.

## 1. Arquitectura de módulos

| Módulo | Fuente y salida | Efecto en caja/banco |
| --- | --- | --- |
| Empresa / Configuración | RUC, historial de régimen, REMYPE, calendario, cobertura salud y tasas vigentes | Ninguno |
| Trabajador / Contrato | Identificador estable, alta/cese, sede, jornada, régimen heredado y derechos conservados | Ninguno |
| Remuneraciones | Vigencia, sueldo, pensión, asignaciones, conceptos recurrentes y variables | Ninguno |
| Asistencia | Marcaciones originales; jornada de cada fecha; incidencias aprobadas y minutos | Ninguno |
| Vacaciones y permisos | Solicitud, acuerdo, aprobación, goce, reclasificación de días | Ninguno al aprobar |
| Adelantos / préstamos | Capital, autorización, cuota, saldo, desembolsos y recuperaciones | Egreso al entregar, ingreso al devolver directamente |
| Planilla mensual | Obligación individual, ingresos/descuentos/aportes, revisión, aprobación, boleta | Egreso al pagar individual / lote |
| Beneficios / liquidación | CTS, gratificaciones, utilidades y obligaciones de cese separadas de sueldo mensual | Egreso al depositar/pagar |
| Movimientos | Única fuente financiera; tipo, método, caja/cuenta, referencia, fecha, comprobante y asignación | Solo registra efectivo real |
| PLAME / AFPnet | Declaración por devengo y retenciones; obligaciones a instituciones distintas del neto del trabajador | Egreso al pagar a la institución (pendiente de implementación) |

### Flujo y estados

Planilla: Borrador → revisión de cada trabajador → Aprobada → pagos parciales → Pagada. Pago masivo selecciona trabajadores con saldo y genera un egreso con asignación individual; permite un único lote cuando la constancia bancaria es común. Pagos individuales admiten importes parciales. Mantener boleta y constancia por trabajador. Una planilla aprobada no se modifica; se anula con motivo y sólo si no tiene cobros/pagos activos. La reversión de un egreso restaura saldos; no implica que la transferencia bancaria se haya revertido. Si el pago es real, hacer una devolución/reversa bancaria antes de corregir el registro.

Préstamo: Borrador/Por desembolsar → desembolso → saldo activo → recuperado. No descontar si no se entregó el dinero. Cuota = mínimo(saldo, cuota pactada); adelanto = saldo pendiente. Registrar autorización y cuotas; nunca descontar importes negativos o superiores a saldo/neto disponible. Descuento en nómina es una compensación de la obligación, NO otro ingreso de caja. Devolución en efectivo/transferencia sí es ingreso. Si se anula planilla se liberan sus deducciones; no se anula el desembolso con deducciones o devoluciones existentes sin reversión previa. No se incluyen intereses automáticos; si se requiere, nuevo modelo de capital e interés conforme al acuerdo.

Beneficios: Borrador → Aprobado → Pagado (o parcial) → anulación con motivo y sin egresos activos. Históricos previos sin enlace financiero se concilian, no se duplican. CTS depositada no es sueldo mensual. Gratificación puede pagarse en proceso especial, no volver a agregar a sueldo mensual. Vacaciones gozadas son remuneración ordinaria; anticipos deben compensarse contra el mismo concepto, no pagarse dos veces. Gratificación es gravada en quinta según corresponda; CTS y liquidación tienen tratamiento por componente, nunca gravar todo igual.

## 2. Matriz de régimen laboral

| Concepto | General privado | Pequeña empresa REMYPE | Microempresa REMYPE |
| --- | --- | --- | --- |
| Sueldo mínimo jornada completa (RMV) | S/ 1,130 | S/ 1,130 | S/ 1,130 |
| Jornada ordinaria máxima | 8h/día o 48h/semana | Igual | Igual |
| Vacaciones estándar (año y récord cumplidos) | 30 días calendario | 15 días calendario | 15 días calendario |
| CTS | 1 remuneración computable por año aprox. | 15 días remuneración/año; tope 90 días | No prevista por régimen especial |
| Gratificación legal (julio/diciembre) | 1 remuneración computable por semestre completo | 1/2 remuneración por semestre | No prevista por régimen especial |
| Salud | EsSalud o EPS (según afiliación) | EsSalud o EPS según afiliación | SIS o EsSalud según cobertura acreditada |
| Aporte ONP, si afiliado | 13% de base afecta | Igual | Igual |
| AFP, si afiliado | Fondo 10% + seguro + comisión aplicable | Igual | Igual |
| Utilidades | Si corresponde | Si corresponde | No prevista por régimen especial |
| Despido arbitrario indeterminado | 1.5 remuneraciones mensuales/año; tope 12 meses | 20 remuneraciones diarias/año, tope 120 días | 10 remuneraciones diarias/año, tope 90 días |

No existe un factor 50% que reduzca todo en microempresa. El factor de media remuneración aplica a CTS y gratificación de pequeña empresa, y la duración vacacional de micro y pequeña es de 15 días. Aplicar normas, historial REMYPE y mejores derechos por trabajador, incluyendo cambios de régimen y supuestos legales de conservación; no modificar retroactivamente contratos ni beneficios obtenidos. Verificar jornada parcial, remuneración integral anual, jornadas atípicas y regímenes sectoriales antes del cálculo. Asignación familiar, seguros y utilidades tienen reglas propias; no asumirlos por salario ni régimen sin verificar.

## 3. Fórmulas de planilla mensual

**Convenciones:** PEN, dinero en centavos; redondear al centavo al emitir cada concepto, no durante el cómputo de minutos o días. Usar fecha del devengo en Lima. Congelar versión de regla, sueldo, jornada, base de cada aporte, vigencias e incidencias. Si hay cambio de sueldo o jornada dentro del mes, segmentar por vigencia; en prototipo revisar manualmente el prorrateo.

| Concepto | Fórmula / criterio |
| --- | --- |
| Sueldo diario | Remuneración mensual ordinaria / 30 |
| Hora ordinaria | Remuneración diaria / horas ordinarias pactadas (incluye remunerativos computables) |
| Base mes completo | Remuneración mensual; días calendario de mes completo se normalizan a 30 |
| Base mes parcial | Salario / 30 × días remunerables verificados; considerar alta/cese y vigencias |
| Asignación familiar | 10% de RMV = S/ 113 si corresponde y se acredita; incluir en bases que correspondan |
| Minutos de tardanza/retiro | Minutos efectivos no trabajados × valor hora / 60; evitar solapamiento con falta y refrigerio |
| Falta injustificada | Día no trabajado × valor día; revisar también pérdida proporcional DSO según semana y calendario |
| Permiso sin goce | Días de suspensión dentro del período × valor día; no duplicar faltas |
| Refrigerio | Registrar salida/retorno; no sumar tiempo de descanso no remunerado a horas trabajadas; revisar pactos |
| Horas extra | Por cada jornada: primeras 2h × valor hora × 1.25; restantes × valor hora × 1.35 (mínimos legales) |
| Feriado/descanso trabajado sin sustituto | Remuneración de trabajo realizado + sobretasa 100%; descanso remunerado ya incluido si corresponde |
| Comisiones/bonos | Valor devengado validado; naturaleza por concepto define afectación CTS, gratificación, AFP/ONP, quinta y salud |
| ONP | 13% de remuneración afecta; no reducir base previsional por descuento de préstamo |
| AFP | 10% fondo + comisión flujo según AFP/tipo de comisión + prima de seguro sobre base limitada por remuneración máxima asegurable |
| EsSalud | 9% base afecta a cargo del empleador, mínimo legal según caso; no es descuento del trabajador; EPS crédito con reglas propias |
| Quinta | Proyectar ingresos gravables anuales + gratificaciones, restar 7 UIT; aplicar escala progresiva y reglas mensuales SUNAT; incluir ingresos anteriores / otros empleadores |
| Neto | Base + ingresos − descuentos y retenciones − recuperación de adelantos/préstamos |
| Costo empresa | Remuneraciones + aportes patronales + provisiones de beneficios (si se muestran, no confundir con egreso) |

UIT 2026 S/ 5,500. Deducción anual 7 UIT = S/ 38,500. Sobre renta neta: primeros 5 UIT 8%, siguientes 15 UIT 14%, siguientes 15 UIT 17%, siguientes 10 UIT 20%, exceso 30%. Retención ordinaria: enero-marzo impuesto proyectado / 12; abril (menos retenciones enero-marzo) / 9; mayo-julio (menos enero-abril) / 8; agosto (menos enero-julio) / 5; septiembre-noviembre (menos enero-agosto) / 4; diciembre regularización (menos enero-noviembre). Calcular retención adicional por pago extraordinario según SUNAT. No descontar automáticamente por una tasa plana.

SBS, devengo diciembre 2026, verificar cada mes: fondo 10%; prima 1.37%, tope asegurable S/ 12,732.70; flujo Habitat 1.47%, Integra 1.55%, Prima 1.60%, Profuturo 1.69%. Si comisión sobre saldo, no retener esa comisión anual de la remuneración. Versionar tabla y modalidad; no deducir AFP si no constan administradora y modalidad.

### Ejemplo simple, microempresa
Sueldo S/ 1,500, jornada 8h, mes completo, ONP, sin incidencias, SIS y sin otros descuentos: sueldo diario 50; hora 6.25; ONP 195; neto 1,305. Si se desembolsó adelanto de 300 y corresponde recuperar todo, neto 1,005; caja ya registró egreso 300 en entrega y registra egreso 1,005 al pagar planilla. No hay ingreso adicional por el descuento. Verificar afiliación de salud y otros conceptos.

## 4. Beneficios y liquidaciones

### CTS
Semestres nov–abr (depósito mayo) y may–oct (depósito noviembre), dentro de los primeros 15 días naturales correspondientes, sujeto a regla de día inhábil. Base = sueldo computable + asignaciones computables + variables regulares según norma + 1/6 gratificación percibida cuando aplique. General = base × (meses completos / 12 + días adicionales / 360). Pequeña = 50% de esa fórmula, respetando tope acumulado 90 remuneraciones diarias. Micro = no CTS legal del régimen especial. Verificar al menos un mes de servicio, jornada y exclusiones legales. No usar el monto del neto de sueldo. Ejemplo base CTS S/ 1,750 (1,500 + 250), 6 meses: general S/ 875; pequeña con su propia base y gratificación real, factor 0.5. Base pequeña con grat de 750: 1,625 × 6/12 × 0.5 = S/ 406.25, antes de tope.

### Gratificaciones
Semestres enero–junio y julio–diciembre, pago primera quincena de julio y diciembre. General = remuneración computable × meses calendario completos computables / 6. Pequeña = resultado × 0.5. Micro = no gratificación legal del régimen especial. Restar días no computables conforme a ley; los períodos subsidiados aplicables se consideran según norma. Base vigente al 30/06 o 30/11, variables computables según regularidad. Bonificación extraordinaria = gratificación × 9% (EsSalud) o 6.75% (EPS). No afecta a pensión/EsSalud en los términos legales; revisar quinta. Ejemplo sueldo 1,500 y 6 meses completos: general S/ 1,500 + 135 = 1,635; pequeña 750 + 67.50 = 817.50; micro S/ 0 por ese concepto.

### Vacaciones y cese
Derecho anual estándar según matriz. Récord general 260 días para jornada de 6 días, 210 para 5, reglas especiales para otras jornadas. No equivaler días sin marcación a inasistencia. Fraccionamiento y adelanto con acuerdo escrito (DL 1405 y reglamento privado); respetar mínimos de cada régimen y llevar períodos anuales separados. Saldo confirmado = días adquiridos − gozados − reservas aprobadas; días en formación = días por año × (meses / 12 + días / 360). El saldo en formación no equivale a vacaciones aprobadas. Vacaciones truncas = remuneración computable × (días anuales / 30) × (meses / 12 + días / 360), sujeto a requisitos. Evaluar vacaciones vencidas no gozadas e indemnización vacacional por separado; no confundirla con despido.

Liquidación al cese: sueldo pendiente no incluido en planilla + CTS trunca/pending + gratificación trunca y bonificación + vacaciones adquiridas/truncas + indemnizaciones legalmente procedentes + otros conceptos − pagos previos − retenciones/descuentos autorizados. Revisión detallada y pago oportuno (referencia legal: 48 horas según beneficio y supuestos). No crear baja por pagar la liquidación; baja contractual primero, calcular después y evitar duplicar sueldo/beneficios. Indemnización por despido arbitrario sólo si procede: indeterminado según matriz y antigüedad computable; plazo fijo general: remuneración y media por cada mes pendiente hasta el vencimiento contractual, máximo 12 remuneraciones; validar causal, protección y período de prueba. No aplicar automáticamente por renuncia o terminación válida.

Utilidades: sujeto a elegibilidad empresarial (actividad generadora, renta, más de 20 trabajadores y excepciones). Tasa sectorial vigente sobre renta distribuible; distribución 50% por días computables y 50% por remuneración computable, tope individual 18 remuneraciones; requerir cálculo aprobado y regularización, no porcentaje fijo de sueldo. Otros beneficios: bonos/vínculos convencionales, vida ley, SCTR y otros aportes según cobertura y naturaleza.

## 5. Vacaciones, permisos, licencias

| Tipo | Efecto en asistencia | Efecto en planilla / control |
| --- | --- | --- |
| Vacaciones | No marcar falta; reservar días calendario al aprobar | Sueldo ordinario; validar récord y saldo por aniversario, reprogramar con acuerdo |
| Permiso con goce | Ausencia justificada | Mantiene remuneración según acuerdo |
| Permiso sin goce | Ausencia autorizada | Descontar sólo días/horas de suspensión, revisar DSO y bases de beneficios |
| Descanso médico | Ausencia certificada | Para asegurado EsSalud: primeros 20 días acumulados/año empleador; desde día 21 subsidio sujeto a acreditación/CITT; cálculo separado y reembolso |
| Maternidad | 98 días, extensión 30 supuestos legales | Subsidio según cobertura, revisar requisitos y base; no asumir automáticamente |
| Paternidad | 10 días calendario; 20 o 30 supuestos especiales | Con goce, verificar duración y ampliaciones |
| Fallecimiento familiar | 5 días calendario y extensión por distancia si corresponde | Con goce según Ley 31602 y reglamento |
| Adopción | 30 días calendario según Ley 27409 y requisitos | Con goce sujeto al supuesto legal |
| Lactancia / permisos por horas | Franja específica sin duplicar descuento | Derecho remunerado según normativa; modelar intervalos, pendiente de implementación |
| Otros | Según causa documentada (enfermedad grave familiar, citación, sindical, violencia, etc.) | Catálogo extensible con goce/no goce/subsidio, requisitos y límites versionados |

Aprobaciones: Pendiente → Programado (aprobado) → Gozado; rechazar con motivo, anular antes del inicio, reprogramar previa aprobación con historial y liberación de reserva original. No editar un período cerrado; rectificación formal. Los permisos legales son derechos, no discrecionalidad de un supervisor. No autoaprobar vacaciones por saldo teórico; sí calcular referencia y sugerir programación. El prototipo comprueba cruces y cierres, fechas y sustentos; revisión humana del récord y de vacaciones adelantadas, sin automatizar validación legal. Los subsidios, licencias especiales por horas, pagos anticipados de vacaciones y reglas de fraccionamiento quedan para una implementación por caso.

## 6. Modelo escalable, sin contabilidad pesada

- Cada entidad usa companyId + id estable. Registro de régimen por vigencia (desde/hasta), fuente normativa, fecha de validación. Contratos y remuneraciones versionados. Tablas de calendario, horario e incidencia con fecha efectiva.
- Concepto de planilla: clave, tipo ingreso/descuento/aporte, flags computables por beneficio, tributo y pensión, vigencia, fuente, fórmula. Parámetros (RMV, UIT, AFP por devengo, salud, feriados) versionados. Guardar : regla, entradas, resultado, redondeo, revisión, actor y motivo.
- Planilla: run + líneas(workerId, período, conceptos, versión), asignaciones de préstamos, status e historial. Único run normal activo por empresa y período; ajustes/beneficios/cese en procesos separados. Revisar cambios de inputs antes de aprobar, no modificar aprobados.
- Beneficio: workerId + tipo + inicio/fin del período o cese, componentes/estado, base y días, obligación neta, snapshot y adjuntos. Evitar doble devengo y doble pago. Recálculo sólo en borrador.
- Vacation ledger: entitlement por aniversario/regla, récord confirmado, días reservados, gozados, adelantados, vencidos, compensados; mantener auditoría y reprogramaciones. No sumar automáticamente todos los años usando el régimen actual cuando cambió.
- Movimiento único: dirección, moneda, total en centavos, cuenta, fecha, referencia, originType, originId, batchId, allocation[{workerId, obligationId, cents}], estado, voucher y reversión. Restricción única por transacción/idempotency key; guardar el saldo derivado de asignaciones activas. Revalidar empresa y saldo al guardar. Un lote sólo agrupa una constancia común. No ejecutar transferencias desde este prototipo.
- Backend recomendado: transacción DB por aprobación, desembolso, recuperación, pago y anulación; fila/version lock, validación servidor, auth por empresa/rol, idempotencia, auditoría inmutable y adjuntos privados. La demo local guarda en el navegador; no garantiza concurrencia, contabilidad ni integridad fiscal en producción.
- Separar devengo de pago. Planilla aprobada crea obligación, no asiento ni salida automática. Los aportes y retenciones de terceros son obligaciones independientes; pago a instituciones genera egreso distinto del neto. Reporte gerencial: devengado / pagado / saldo, costo por sede y flujo real. No confundir capital de préstamo con gasto salarial.
- Migración: conservar históricos de pagos sin movimiento marcado para conciliación, no inventar egresos. Conciliar saldos iniciales al migrar. Nunca recalcular aprobados al actualizar tasas. Usar pruebas por régimen, alta/cese, año bisiesto, jornada parcial, cambio de sueldo, feriado, subsidio, reprogramación, múltiples pagos, doble click, reversión, empresa distinta, cuotas y saldo insuficiente.

## 7. Alcance de esta versión y siguientes pasos

Implementado en el prototipo: cálculo referencial CTS/gratificación por base y tiempo revisado, registro desglosado de liquidación, aprobación y anulación, egresos vinculados (planilla individual/lote, beneficios, préstamos), ingreso por devolución directa, saldo y reversión del movimiento, permisos y reprogramación, descuento de licencia sin goce y alerta de revisión de subsidios. Se requiere revisar cada trabajador antes de aprobar planilla. No hay banca, declaración ni cálculo integral automático certificado. Faltan motor completo de quinta y AFP, aportes SIS/EPS, conceptos por afectación, feriados/DSO, segmentación de vigencias, subsidios y labor parcial/sectorial, provisiones, AFPnet/PLAME real, vacaciones por aniversario y conciliación histórica. La guía indica cómo desarrollarlos sin perder integridad.

## 8. Fuentes oficiales y fecha de revisión

- Ley 32353, publicada 27/05/2025: https://busquedas.elperuano.pe/dispositivo/NL/2403115-3 (verificar vigencia, reglamento y transitoriedad).
- SUNAT, régimen laboral MYPE: https://www.sunat.gob.pe/orientacion/mypes/regimenLaboral.html
- SUNAFIL, derechos MYPE: https://www.gob.pe/institucion/sunafil/noticias/1159072
- SUNAFIL, RMV 2026: https://www.gob.pe/institucion/sunafil/noticias/1364909
- MTPE, guía CTS (TUO DS 001-97-TR): https://cdn.www.gob.pe/uploads/document/file/8050277/6757898-guia_compensacion_tiempo_servicios.pdf
- MTPE, manual laboral (gratificación, jornada, vacaciones, licencias): https://cdn.www.gob.pe/uploads/document/file/5859785/5193674-13-mdpf-actualizado-2023-2-firmado-1-f-oom-ogpp-dpflcnl-y-dgppflit.pdf
- MTPE, calculadora referencial de liquidaciones: https://www.gob.pe/72288
- SUNAFIL, vacaciones: https://www.gob.pe/institucion/sunafil/noticias/1092181
- EsSalud, incapacidad: https://www.gob.pe/415-subsidio-para-el-trabajador-con-incapacidad-temporal-otorgado-por-essalud
- EsSalud, maternidad: https://www.gob.pe/291-subsidio-por-maternidad-essalud
- SUNAFIL, paternidad: https://www.gob.pe/institucion/sunafil/noticias/1407863
- MTPE, fallecimiento: https://www.gob.pe/institucion/mtpe/informes-publicaciones/5340926
- SUNAT UIT: https://www.sunat.gob.pe/indicestasas/uit.html
- SUNAT cálculo quinta: https://personas.sunat.gob.pe/trabajador-dependiente/como-me-deben-hacer-retencion-impuesto
- SBS prima/comisión por devengo: https://www.sbs.gob.pe/app/spp/empleadores/comisiones_spp/paginas/comision_prima.aspx

- MTPE, gratificaciones: https://cdn.www.gob.pe/uploads/document/file/3321103/guia_gratificaciones.pdf
- SUNAFIL, utilidades 2026: https://www.gob.pe/institucion/sunafil/noticias/1366244
- MTPE, utilidades: https://www.gob.pe/1044-que-son-las-utilidades
