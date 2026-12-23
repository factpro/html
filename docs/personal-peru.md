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
| Sueldo mínimo jornada completa (RMV) | S/ 1,230 desde 01/10/2026 | S/ 1,230 desde 01/10/2026 | S/ 1,230 desde 01/10/2026 |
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
| Asignación familiar | 10% de RMV = S/ 123 desde octubre 2026 si corresponde y se acredita; incluir en bases que correspondan |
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


## 9. V72.26 — Motor ejecutable y casos para el desarrollador

- Fuente de parámetros: personal-payroll-engine.js (módulo puro JS); personal-payroll-ui.js integra ficha, novedades, cortes migrados, cálculo, beneficios y validación. No copia el Excel privado ni depende de macros. personal-rules.js valida las asignaciones de tesorería y personal-report.js expone datos reales vinculados.
- DS 015-2026-TR: RMV S/ 1,130 hasta septiembre 2026; S/ 1,230 desde octubre. El segundo incremento de S/ 70 requiere norma de vigencia en 2027. UIT 2026 S/ 5,500 según DS 301-2025-EF. La UIT 2027 y AFP por mes no confirmados no se rellenan por extrapolación; Configuración > Tablas legales permite registrarlos con fuente, bloqueando aprobación si faltan. Las tasas AFP nov/dic 2026 son las de referencia SBS. No guardar información del contador en Git.
- Remuneración ordinaria: salario por vigencia y días comerciales del período, remunerativos fijos, asignación familiar acreditada; remuneración mensual normalizada a 30 días. Horas extras por día, 25% primeras dos y 35% posteriores, valor hora según salario vigente en la fecha. Feriado o DSO trabajado sin sustitución: dos remuneraciones adicionales a la ya incluida en sueldo, según tiempo revisado. Distinguir descanso compensado. Complemento para jornada íntegramente nocturna hasta RMV x 1.35; turnos mixtos, nocturnos que cruzan medianoche, jornadas atípicas y reglas DSO requieren revisión específica. No convertir falta de marcación en falta.
- Novedades por trabajador/mes: comisiones, bono remunerativo, no remunerativo afecto o no a quinta, subsidio, feriados, DSO, retención judicial, EPS. El usuario documenta la clasificación y los importes que no se pueden inferir automáticamente. No se graban egresos por una novedad.
- Pensión: ONP 13% de base afecta; AFP fondo 10%, prima hasta tope asegurable, comisión flujo según administradora; sobre saldo no se descuenta la comisión anual del sueldo. Confirmar edad, cobertura y excepciones previsionales con contador. Salud: EsSalud 9% a cargo del empleador, mínimo referencial; SIS exige afiliación y monto confirmado, EPS exige costo/crédito revisados, Vida Ley y SCTR se registran con valores sustentados.
- Quinta: ingreso ordinario anual proyectado + gratificaciones y acumulados + variable extraordinaria, menos 7 UIT y escala progresiva. La retención se divide según el corte SUNAT; los pagos extraordinarios se calculan por diferencia de impuesto anual. En ejercicio iniciado a mitad de año importar acumulados y retenciones al corte, incluidos otros empleadores, sin recontar planillas anteriores. Revisar devolución, otros empleadores, subsidios, faltantes de historial y beneficios extraordinarios.
- Cuarta categoría: simulador separado de planilla. 8% sobre recibo bruto superior a S/ 1,500 si el pagador es agente y no hay suspensión válida. Primera (rentas de predios) y tercera (renta empresarial) no se descuentan como impuestos salariales. No crear contabilidad ni declaración PLAME/AFPnet en esta etapa. Recibos se registran en el módulo de gastos/compras aplicable y se paga por Movimientos; no simular contratación laboral mediante honorarios.
- CTS: base al cierre del semestre + fijos + asignación familiar + promedio separado de variables regulares (al menos tres meses según concepto) + 1/6 de gratificación efectivamente percibida. Días comerciales menos faltas/ausencias no computables, factor 100% general, 50% pequeña y no aplicable micro; tope pequeña 90 días remunerativos acumulados. Mes mínimo y jornada se validan de forma referencial; confirmar incapacidades, derechos conservados y acumulados del semestre previo.
- Gratificación: base al cierre, meses completos y descuento de días no computables (base/180 por día dentro de meses completos) x factor de régimen; bonificación 9% EsSalud o 6.75% EPS. No volver a incluir en planilla si se paga como beneficio separado.
- Liquidación: propuesta de sueldo no planillado, CTS y gratificación truncas, bono, vacaciones pendientes/truncas; excluye beneficios ya reconocidos. No presume indemnización por despido; el motor incluye fórmula solo con procedencia acreditada, separar indemnización vacacional. El responsable confirma períodos, récord, ausencias, base por concepto, deducciones y obligaciones previas; el prototipo no resuelve todos los supuestos de cese ni impuestos especiales sobre liquidación.
- Aprobación: congelar base, jornadas, tasas y resultado; no modificar conceptos calculados directamente, cambiar novedades y regenerar borrador. Las retenciones/afiliaciones pendientes bloquean la aprobación cuando faltan parámetros; las alertas de casos especiales requieren revisión. Los pagos netos y aportes/retenciones se registran como obligaciones distintas usando el modal compartido de Egreso. Anular planilla requiere previamente anular/reconciliar ambos tipos de movimientos. Adelanto al entregar = egreso, descuento en planilla = compensación sin otro ingreso.
- Informes: flujo de caja lista exclusivamente egresos/ingresos reales de Personal según fecha de movimiento; por pagar muestra saldo neto, beneficios y obligaciones a terceros; balance operativo muestra costo devengado de planilla y beneficios. Se muestran en paneles vinculados separados de las cifras de ejemplo existentes, no se mezclan ni duplican. Pendiente integrar las cifras de demostración de todos los módulos en un único reporte y las obligaciones a terceros de liquidaciones/beneficios especiales.

### Casos verificables (sin descuentos o conceptos no indicados)

| Caso | Entrada | Resultado |
| --- | --- | --- |
| General, sueldo S/ 1,500, ONP y EsSalud | Mes completo | Neto 1,305; ONP 195; EsSalud 135; costo 1,635 |
| General, asignación familiar acreditada | S/ 1,500 + S/ 123 y ONP | Neto 1,412.01 |
| AFP Habitat flujo (nov/dic 2026) | Base S/ 1,500 | Fondo 150, prima 20.55, comisión 22.05 |
| Horas extra en dos días | 3 h día 1 y 1 h día 2, hora S/ 6.25 | 3 h al 25% + 1 h al 35% = 31.88 |
| CTS general | Base 1,750, 6 meses | 875 |
| CTS pequeña | Base 1,625, 6 meses | 406.25 antes del tope |
| Gratificación general / pequeña / micro | Base 1,500, semestre completo, EsSalud | 1,635 / 817.50 / 0 |
| Vacaciones truncas | Base 1,500, seis meses, general / micro | 750 / 375, sujeto a récord y elegibilidad |
| Honorarios | Recibo 2,000, agente, sin suspensión | Retención 160, neto 1,840 |
| Movimiento | Neto 1,305 y luego ONP 195 y EsSalud 135 | Tres obligaciones, egresos reales acumulados 1,635, mismo costo devengado 1,635 |

Fuentes contrastadas al 17/12/2026:
- RMV: https://busquedas.elperuano.pe/dispositivo/EX/2559163-1
- UIT: https://www.gob.pe/institucion/mef/normas-legales/7540449-301-2025-ef
- Quinta: https://personas.sunat.gob.pe/trabajador-dependiente/como-me-deben-hacer-retencion-impuesto
- Cuarta: https://personas.sunat.gob.pe/trabajador-independiente/declaracion-pago
- AFP: https://www.sbs.gob.pe/app/spp/empleadores/comisiones_spp/paginas/comision_prima.aspx
- MYPE: https://cdn.www.gob.pe/uploads/document/file/2248797/guia_micro_pequena_empresa.pdf
- Liquidación (referencia oficial): https://www.gob.pe/72288

Pruebas: node pos-build.cjs; node personal-payroll.test.cjs; además las siete suites existentes. No es una planilla legal certificada; falta validar con contador casos específicos y parámetros nuevos de 2027. No se ejecutan macros ni se incluyen datos del archivo de referencia.

## 10. V72.27 — Probar aprobación y pagos con datos de demostración

En Planillas, generar un borrador en noviembre/diciembre 2026. Si un ejemplo guardado de versiones anteriores tiene AFP incompleta o marcas de tablero pendientes, pulsar Preparar ejemplo y confirmar la propuesta visible. Solo se completan datos faltantes demo; las marcas precargadas deben ser completas, sin edición, evidencia real ni horas extra autorizadas automáticamente. Las tasas vigentes y todos los bloqueos del motor permanecen intactos. Para datos reales usar Editar ficha, Revisar asistencia y Tablas legales, después Recalcular borrador. Aprobar explícitamente. En el detalle aprobado, Pagar en cada fila o Pago masivo para el lote; ninguno crea un egreso hasta confirmar en Movimientos.


## 11. V72.28 — Editor de conceptos y refresco automático de borrador

- La pantalla Conceptos usa exclusivamente `payrollCalc` / `PersonalPayroll.payroll`. Se editan entradas (base del período, remunerativos fijos, comisiones, bonos, novedades, afiliación, modalidad, salud, horas manuales autorizadas por tramo). Las bases pensionaria/salud, tasas, UIT, impuesto, importes de descuentos/empleador y neto son resultados automáticos; no existe una segunda planilla manual. El botón Guardar conserva los datos de entrada, no importes calculados arbitrariamente. La vista muestra el resultado en cada cambio sin guardar.
- `payInputs`: clave (empresa, workerId, month), campos opcionales base y diferencias de profile frente a la ficha, manual25/manual35. Un ajuste de base se limita al devengo: valor mensual equivalente = base ajustada × 30 / días de servicio computados; valor hora y faltas del mes usan ese equivalente. La base histórica por segmentos y el sueldo contractual se conservan para períodos futuros. Si es aumento permanente, registrar vigencia en Remuneraciones. Usar datos de ficha restablece campos de base/afiliación. La proyección de meses futuros para quinta sigue usando la remuneración contractual registrada, no una excepción puntual. Las novedades monetarias comparten `payNovelties` con la vista Novedades. Descuentos judiciales, subsidios y ajustes especiales requieren sustento antes de aprobar.
- Asistencia: modo Asistencia calcula exclusivamente extras aprobadas por día; modo Manual permite totales autorizados ya clasificados en los tramos 25% y 35%, sin sumar las marcas. Al cambiar fuente se conserva el dato manual pero se aplica solo en Manual. Horas/tramos se documentan con registros de soporte; no se fabrican marcaciones. Las cuotas de adelantos/préstamos y retenciones legales se recalculan desde obligaciones vinculadas. No se puede editar directamente el neto o la tasa por persona.
- El motor toma la tabla AFP del mes: aporte 10%, prima 1.37% hasta S/ 12,732.70 en diciembre 2026; comisiones flujo Habitat 1.47%, Integra 1.55%, Prima 1.60%, Profuturo 1.69%; saldo anual Habitat 1.25%, Integra 0.78%, Prima 1.25%, Profuturo 0.68%. Saldo informa la tasa anual que la AFP cobra al fondo; la comisión sobre remuneración es 0%, no se calcula como sueldo × tasa anual ni se descuenta de la boleta. El fondo y el seguro se retienen en ambos esquemas. Fuente oficial: https://www.sbs.gob.pe/app/spp/empleadores/comisiones_spp/Paginas/comision_prima.aspx (devengo diciembre 2026, consultado 17/12/2026). Para nuevas modalidades y vigencias posteriores de afiliación, no asumir cambio de régimen de comisión sin confirmación del afiliado.
- Ejemplo aislado, sin quinta, préstamos ni otras deducciones: base S/ 5,000 con AFP Habitat flujo: fondo 500 + seguro 68.50 + comisión 73.50 = descuento 642; neto 4,358. Modalidad saldo: fondo 500 + seguro 68.50 = descuento 568.50; neto 4,431.50. EsSalud del empleador 450. Si hay otros ingresos afectos, se recalcula la base y los importes; la prima se limita a la remuneración asegurable, el fondo y flujo no se limitan con ese tope.
- Cada guardado de ficha/asistencia/remuneraciones/novedades/tablas/préstamos refresca los borradores desde las fuentes, y la lista/detalle vuelve a calcular antes de mostrar. Conserva observaciones y reinicia revisión si cambian resultados/supuestos. Aprobación actualiza y pide revisar si el cálculo cambió; bloquea únicamente datos necesarios incompletos, importes inválidos o revisiones reales pendientes. Las líneas aprobadas, obligaciones de terceros, egresos y reversión no se recalculan por ediciones posteriores. La demo local no reemplaza el control concurrente de producción.

### Contrato técnico de actualización de tablas legales (backend futuro)

El frontend no debe pedir porcentajes de AFP a cada operador ni consultar SBS desde el navegador por trabajador. Programar una tarea backend periódica que consulte publicaciones oficiales por mes de devengo, extraiga las cuatro administradoras con fondo, prima, tope, comisión flujo y saldo anual, y valide identidad del mes, unidades, vigencias, completitud y variaciones antes de publicar una versión. Guardar `month, sourceUrl, fetchedAt, effectiveFrom, verifiedAt, version, rows` (tasas en decimales) con historial y revisión de cambios. UIT/RMV y demás parámetros también por vigencia y fuente oficial. Exponer un catálogo versionado a `PM.params(month, tables)` en la forma actual `{[month]: {rmv, uit, verified, source, afp:{aporte, prima, tope, flujo:{...}, saldo:{...}}}}`; si tasas difieren por AFP en una publicación futura normalizar filas por administradora en una nueva versión del motor. No copiar la última tasa a meses sin evidencia, ni sustituir datos faltantes por cero. La ausencia del catálogo genera estado pendiente de actualización central; permite guardar un borrador provisional pero no una obligación errónea. Conservar versión y entradas exactas de cálculos aprobados. Importación del catálogo automatizada en backend queda pendiente: este HTML usa las tablas verificadas precargadas de nov/dic 2026 y registro central de meses adicionales, no scraper ni servicio online de SBS. Validar con responsable de planilla antes de producción.

V72.29: la aprobación explícita de la planilla confirma las líneas sin incidencias automáticamente validadas. Las líneas con advertencias exigen revisión y las de datos necesarios pendientes bloquean; se elimina el checkbox obligatorio de la revisión de la interfaz anterior para líneas limpias. No se aprueba ni paga automáticamente un borrador.


## 12. Implementación por etapas: trabajadores, remuneración y pago sin Asistencia (propuesta 23/12/2026)

Estado: especificación de continuidad acordada en alcance de análisis; pendiente de implementar y validar con el usuario. Base revisada: V72.47, commit 975a8812f51c400a549a519b9d08bde950a2daeb. No reemplazar el HTML, no eliminar módulos existentes ni subir cambios funcionales en esta etapa. La interfaz de producción/test observada ya separa alta de trabajador, historial de remuneración (vigencia), periodicidad de pago, método preferido, jornada, costo y centro de costo.

### Etapa 1 — datos maestros y pago manual operativo
- Exponer Trabajadores y Remuneraciones; mantener las rutas y submódulos existentes. Ficha: identificación validada por tipo y única dentro de empresa, contacto, alta/cese, cargo/área/sede, vínculo y régimen heredado por vigencia de empresa (con excepciones sustentadas según modelo existente), usuario opcional, centro de costo y clasificación. Operaciones predeterminadas solo si Producción está habilitada. No borrar trabajadores con historial; cesar/inactivar. Tras alta, ofrecer configurar primera remuneración sin obligar a hacerlo. Mostrar estado Sin remuneración / Vigente / Cesado. No mostrar campos vacíos que solo anuncian secciones futuras.
- Remuneración es un acuerdo versionado, no un pago: importe, unidad (mensual, diaria, horaria u otra admitida; si no mensual requiere unidades verificadas de período), moneda, vigencia, frecuencia de pago, calendario/fecha de vencimiento y método habitual. Guardar la jornada/horario como información con vigencia propia aunque se capture en la misma experiencia. Registrar pensión/salud y datos necesarios para cálculo en configuración según vínculo; no simular neto válido con datos faltantes ni usar cero como carga real. Diferenciar base, neto estimado, cargas patronales, costo laboral estimado/devengado y costo por hora MRP. El costo por hora de producción no es el valor hora de descuento de planilla. No editar vigencias históricas que afecten períodos cerrados.
- Remuneraciones sirve como entrada a pago: botón Preparar pago por trabajador o selección, que reutiliza la vista existente de Planilla (rrhh-nomina) con fuente Manual, simplificada para esta etapa, no crea otra planilla ni otra pantalla financiera. Seleccionar período, traer remuneraciones vigentes (incluyendo altas, ceses y cambios dentro del período), revisar conceptos y obligaciones, aprobar y pagar. No generar pagos al guardar la remuneración. Si sólo está disponible el módulo maestro, no autorizar pago calculado hasta contar con una obligación aprobada o importe validado por el responsable; un egreso no sustituye la planilla ni comprobantes legales.
- Sin Asistencia: el responsable registra y confirma novedades manuales por trabajador/período (sin incidencias, días/fechas de faltas, minutos de tardanza/retiro, horas extra autorizadas por día o tramo, permisos, comisiones/bonos y otros conceptos con sustento). Registrar cantidades y fechas; motor único calcula y permite revisar las bases/importe. El modo Manual actual ya permite horas extra por tramo, no expone faltas/tardanzas manuales estructuradas; ampliar payNovelties / payInputs y personal-payroll-engine.js, no crear marcas ficticias ni otro motor. Jornada configurada se usa como referencia; no marcar automáticamente ausencias ni asistencias. Antes de aprobar, confirmación explícita de novedades (incluida ausencia de incidencias) y validaciones de vínculo, vigencias y parámetros. Si se manejan prestadores independientes, separar sus honorarios del cálculo laboral y alimentar gastos/egresos desde su documento válido, no forzar planilla.
- Reutilizar ciclo Borrador → Aprobada → Pago parcial → Pagada / Anulada, un único devengo ordinario por empresa/mes/trabajador y snapshots aprobados. La obligación u orden de pago tiene identificador, trabajador/período, monto neto aprobado, saldo, vencimiento y origen; no es una salida de dinero ni otro libro. No crear módulo independiente de órdenes. Calendario mensual/quincenal/semanal genera vencimientos o pagos a cuenta asociados a una sola obligación; no multiplicar el sueldo mensual. Si se paga antes del cierre/cálculo final, registrar pago a cuenta/anticipo remunerativo vinculado y aplicarlo al cierre sin duplicar egreso ni confundir con préstamo. No asumir que siempre se paga 50% del bruto en cada quincena. Si no se puede calcular la frecuencia corta correctamente, empezar mensual + pagos a cuenta revisados, sin publicar cifras automáticas ficticias.
- Pagar/Registrar pago abre el mismo Nuevo egreso de Movimientos mediante OrdenHRFinance.open → OrdenOpenAccountMovement (personal-finance.cjs), con hrCompany y hrLinks (personal-integracion.js/personal-rules.js). Prefijar trabajador(es), concepto, período, obligación, saldo, centro de costo y referencia; elegir fecha efectiva, método, caja/banco de salida, importe parcial o total dentro del saldo, número de operación y voucher. La cuenta bancaria/caja es distinta del concepto del catálogo de cuentas. No simular transferencias bancarias; confirmar solamente cuando el dinero realmente salió. Permitir desde Personal y, en una siguiente mejora, desde Cuentas por pagar/Nuevo egreso seleccionando obligaciones de Personal pendientes, no duplicar un registro suelto. Lote para una constancia bancaria común con asignación individual, si son operaciones distintas registrar sus referencias/egresos; aceptar saldo restante aun tras pagos parciales. Registrar importe y asignación en centavos con idempotencia y ámbito de empresa; anular/revertir manteniendo auditoría y reabrir saldo, sin afirmar reversa bancaria automática.
- Catálogo de cuentas: no inventar códigos ni un catálogo adicional. El código V72.47 fija los conceptos a etiquetas de Personal y deshabilita el selector; aún no persiste un identificador de cuenta de clasificación existente en cada asignación. Propuesta: en Personal > Configuración mapear una vez concepto/tipo de obligación al ID ya existente (remuneraciones, honorarios, aportes/retenciones, beneficios, adelantos/préstamos según clasificación aprobada). Sugerir cuenta por defecto contextual, permitir elegir entre cuentas existentes al pagar si no hay mapeo o usuario autorizado corrige clasificación, mantener el enlace de obligación y no alterar importes. Capturar id y nombre histórico para reportes, empresa/centro de costo y clasificación (administración/ventas/producción u otra asignada). No confundir pagos al trabajador con aportes a entidades ni capital de préstamo con gasto laboral. Para pagos masivos y centros de costo distintos conservar distribución por asignación.
- Reportes: Cuentas por pagar registra obligación/saldo y vencimiento aprobado; Flujos muestran salida efectiva una sola vez por fecha de Egreso y pendientes como proyección por vencimiento (no duplicar al pagar); Bancos/Cajas usa el movimiento efectivo; Balance operativo/Estado de resultados usa costo devengado según clasificación y centro de costo, no neto pagado como gasto adicional; en producción validar imputación a inventario/costo de venta sin duplicar gasto. Remuneraciones muestra devengado, pagado, saldo y próxima fecha. Aportes/retenciones por pagar y sus egresos van separados del neto. Mostrar filtro Origen Personal (y trabajador/sede/centro de costo conforme a permisos) y categoría del catálogo, con acceso a Egreso y documento origen. El panel actual personal-report.js tiene flujo real, saldo y costo devengado separados de cifras demo; falta integrar los pendientes, categorías y reportes unificados sin doble conteo.
- Alcance inicial sugerido: sueldo mensual con calendario y pago individual/masivo/parcial desde Planilla manual; alta de trabajador y remuneración vigente, novedades manuales, revisión de neto y obligaciones por responsable, mapeo a catálogo, trazabilidad a egreso y reportes. Sin cálculo certificado ni banca real; datos faltantes se explican y bloquean aprobación cuando son necesarios.

### Etapas siguientes — activar módulos existentes gradualmente
2. Asistencia: habilitar Asistencia/PersonalPRO; incorporar marcación y horario por vigencia, aprobaciones e incidencias. Normalizar a la misma entrada del motor por trabajador, fecha y concepto que usan novedades manuales; fuente explícita por período/fecha (Manual o Asistencia aprobada). Migrar y conciliar sin sumar dos veces faltas/horas extra/tardanzas; cambiar fuente solo en borradores, conservar períodos cerrados. Ausencia de una marcación no es automáticamente una falta.
3. Vacaciones/permisos: solicitudes aprobadas aportan días/horas y clasificación con goce/sin goce/subsidio a esa misma entrada; no duplicar con incidencias manuales o asistencia; reservas/reprogramaciones y saldos por aniversario. Adelantos/préstamos: reutilizar desembolso Egreso y eventual devolución Ingreso, deducción en planilla únicamente si desembolsado/autorizado, sin crear ingreso ficticio por compensación. Beneficios/liquidaciones: obligaciones diferenciadas con reglas vigentes y pagos por el mismo Egreso. Planilla completa: tablas legales verificadas por vigencia y obligaciones de entidades, declaraciones/integraciones como fase independiente.
4. Configuración: habilitación progresiva por empresa y permisos (personal prepara; responsable aprueba; tesorería registra pago; administración autorizada puede cumplir varios roles); documentos y datos salariales restringidos. Mantener integración común, versionar datos y no recalcular aprobados con cambios futuros.

### Verificación y criterios de aceptación futuros
La lectura del video y del repositorio confirma historial remunerativo, selección Manual/Asistencia, motor común, pagos vinculados y paneles parciales de reportes. La fase 1 aquí es propuesta, no implementación. Probar: trabajador sin marcaciones y novedades confirmadas, incidencia manual con sustento, cambio de sueldo a mitad de mes, cese, pago parcial y posterior, lote y reversión, calendario quincenal con pago a cuenta, cuenta sin mapear, clasificación/centros de costo distintos, paso de manual a asistencia sin duplicados, empresa y permisos, repetición de clic, reportes por devengo vs fecha efectiva. Consultar fuentes legales oficiales antes de habilitar cálculos reales. No se ejecutaron build ni pruebas en esta revisión exclusivamente documental.


### Avance V72.48 — primera entrega de interfaz (23/12/2026)

Implementados en el prototipo: registro de trabajador sin remuneración obligatoria; la ficha ofrece registrar primera remuneración y conserva historial; un único editor desde listado/ficha, base mensual (PEN), frecuencia, método y datos de pago, vigencia editable solo al crear y protección de períodos aprobados. La lista distingue remuneraciones vigentes de futuras, filtra faltantes, y no contabiliza una remuneración futura como presente. Preparar pago navega a la Planilla Manual existente con mes y trabajador seleccionados (o todos), sin generar ni pagar automáticamente. Los modales comparten tamaños adaptables y scroll interno. Se preservan demás rutas y conexiones. Las reglas legales y el motor de V72.47 no se modifican. Si se requiere editar una futura vigencia ya guardada, está pendiente exponer edición específica de registro futuro; no sobrescribir con una nueva fecha duplicada.

Pendiente: completar incidencias manuales fechadas, confirmación sin novedades, calendario de cuotas/pago a cuenta, selección/mapeo de identificadores reales del catálogo de Egresos, obligaciones inversas y reportes unificados. El modo Manual actual conserva las horas extra y novedades admitidas, y las ausencias/tardanzas por marcaciones aprobadas funcionan en modo Asistencia. No confundir los campos base mensual y frecuencia con una liquidación neta automática. No cambiar datos de producción a partir de la grabación.

### V72.49 — modales compartidos responsive

Para todas las vistas de Personal, usar el diálogo nativo existente. No aplicar flex:1 con base cero al cuerpo de un diálogo auto-height, porque en WebKit/tablet puede quedar sin contenido visible. El componente usa layout de bloque y limita el alto del cuerpo con pLayoutModal (viewport real menos bordes, encabezado y pie); reacciona a resize, visualViewport y ResizeObserver de cabecera/pie. Los botones envuelven sin recortar el formulario; scroll interno con respaldo del scroll del diálogo, CSS de pantalla separado de impresión. Validación automática de todas las rutas y cálculos de altura; comprobación en iPad físico pendiente. No afecta los cálculos ni la integración de Egresos.

### V72.50 — Pagos al personal

El menú Pagos ocupa el tercer lugar tras Trabajadores y Remuneraciones; subtabs Planillas y Honorarios. Ruta nueva #/personal/pagos, alias histórico #/personal/planillas; se mantiene rrhh-nomina en navegación interna y se reinicia a Planillas al invocar Preparar pago desde Remuneraciones. No crear planilla para prestadores independientes. Usar catálogo de Proveedores existente en RH, con nuevo proveedor mediante el modal original. Registro manual exige recibo único por RUC/número, fechas, importe bruto, retención confirmada, servicio y declaración de no duplicidad con Compras/Gastos. Guarda solo la obligación; neto es bruto menos retención confirmada, sin cálculo fiscal nuevo. El simulador de cuarta anterior permanece disponible como referencia. El pago individual total/parcial usa PersonalRules.validate y OrdenHRFinance.open con kind honorarios; el ledger vinculado es fuente única de saldo. Editar/anular solo sin egresos activos; reversión del movimiento reabre saldo. Reporte separado de costo de planilla y honorarios registrados, neto pendiente y flujo por fecha efectiva. Pendientes: sincronización de comprobantes y retenciones ante entidad, clasificación por cuenta contable real, frecuencia/calendario, vínculo maestro unificado según necesidad. No cambiar reglas legales ni automatizar declaraciones.

V72.51: filtrar prestadores persona con RUC del catálogo, no empresa (compatibilidad con registros anteriores sin personKind y RUC prefijo 10; el RUC y comprobante siguen sujetos a verificación externa). Normalizar el correlativo al comparar, sin alterar el número mostrado.
