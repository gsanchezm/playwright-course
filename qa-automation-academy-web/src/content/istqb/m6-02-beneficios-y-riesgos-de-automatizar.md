# 2. Beneficios y riesgos de automatizar

> 📖 **Syllabus CTFL v4.0:** sección 6.2 · objetivo FL-6.2.1 (K1)

Imagina que el director compra una herramienta de automatización de prueba (*test automation*) y espera resultados en dos semanas. Dos meses después, el equipo tiene guiones que nadie sabe mantener, una licencia que está por vencer y una regresión que sigue tardando lo mismo. La herramienta no es el problema. El problema fue creer que comprarla bastaba.

El syllabus lo dice con más calma: **adquirir una herramienta no garantiza el éxito**. Cada herramienta nueva exige esfuerzo para lograr beneficios reales y duraderos, y ese esfuerzo aparece en tres frentes: la introducción, el mantenimiento y la capacitación. Además, los riesgos necesitan análisis y mitigación.

El glosario define la automatización de prueba como la conversión de las actividades de prueba (*test activities*) en operaciones automáticas. Lo que sigue es lo que aporta y lo que exige.

## Beneficios potenciales

El syllabus da seis beneficios potenciales. Cada uno va acompañado de un ejemplo ilustrativo de tu día a día.

| Beneficio potencial | Ejemplo ilustrativo |
|---------------------|---------------------|
| **Ahorro de tiempo** al reducir el trabajo manual repetitivo: ejecutar la prueba de regresión (*regression testing*), volver a introducir los mismos datos, comparar resultados esperados (*expected results*) contra resultados reales (*actual results*) y revisar el cumplimiento de estándares de codificación (*coding standards*). | Ejecutar cada noche la regresión del login, sin que nadie haga clic en cada caso. |
| **Prevención de errores humanos simples** (*simple human errors*) gracias a la consistencia y la repetibilidad: los casos se derivan de forma consistente de los requisitos, los datos de prueba (*test data*) se crean de forma sistemática y la herramienta ejecuta las pruebas en el mismo orden y con la misma frecuencia. | Un guion de checkout que siempre usa el mismo juego de datos, en lugar de cambiar algo sin darte cuenta cada vez. |
| **Evaluación más objetiva**, por ejemplo de la cobertura (*coverage*), y **medidas demasiado complejas para calcularlas a mano**. | El porcentaje de cobertura de código de cada ejecución, sin tener que contarlo a mano. |
| **Acceso más fácil a la información de la prueba** para apoyar la gestión de prueba (*test management*) y el suministro de información de prueba (*test reporting*): estadísticas y datos agregados sobre el avance de la prueba (*test progress*), las tasas de fallo (*failure*) y la duración de la ejecución. | Un panel de control (*dashboard*) con el avance de la regresión de la semana, sin armar el reporte a mano. |
| **Ejecución más rápida**: tiempos de ejecución reducidos que permiten detectar defectos (*defects*) antes, dar retroalimentación más rápida y acortar el tiempo de salida al mercado. | Una suite que antes tomaba una tarde y ahora termina antes de que el desarrollador cambie de tarea. |
| **Más tiempo para diseñar pruebas nuevas**, más profundas y más efectivas. | Las horas que antes dedicabas a repetir la regresión ahora se usan para explorar escenarios que nadie había escrito. |

> ⚠️ **Cuidado:** la lista habla de beneficios **potenciales**. Ninguno llega solo: hay que comprobarlo en tu equipo, con los datos de tu proyecto.

## Antes y después: un ejemplo ilustrativo

| Tarea | Antes, a mano | Después, con automatización |
|-------|---------------|-----------------------------|
| Regresión del checkout | Una persona la ejecuta antes de cada entrega, caso por caso. | Se ejecuta sola en cada cambio, y la persona revisa solo los fallos. |
| Datos de prueba | Cada quien teclea los suyos, y cambian de una corrida a otra. | Se crean de forma sistemática y siguen siempre el mismo patrón. |
| Reporte del sprint | Se arma el viernes con capturas de pantalla. | El panel de control (*dashboard*) muestra el avance, y solo falta leerlo. |

Lo que la tabla no muestra es el coste de después: los guiones también necesitan mantenimiento, y ese esfuerzo es el centro del riesgo de estimaciones imprecisas que verás en la siguiente sección.

## Riesgos potenciales

El syllabus lista ocho riesgos potenciales. Cada uno necesita análisis y mitigación. No son una lista de razones para no automatizar, sino de preguntas que hay que responder antes de hacerlo.

| Riesgo potencial | Cómo se ve en un equipo (ejemplo) |
|------------------|-----------------------------------|
| **Expectativas poco realistas** sobre los beneficios de la herramienta, incluidas su funcionalidad y su facilidad de uso. | "Con la herramienta ya no necesitamos probar a mano." |
| **Estimaciones imprecisas** del tiempo, el coste y el esfuerzo para introducir la herramienta, mantener los guiones de prueba (*test scripts*) y cambiar el proceso manual existente. | El plan dice dos semanas y la adopción dura dos meses. |
| **Usar una herramienta cuando la prueba manual es más apropiada.** | Automatizar una revisión de usabilidad que necesita criterio humano. |
| **Depender demasiado de la herramienta**, por ejemplo ignorando la necesidad del pensamiento crítico humano. | "Está en verde, así que no hace falta revisar nada." |
| **Depender del proveedor** de la herramienta, que puede cerrar, retirarla, venderla a otro proveedor o dar mal soporte (respuestas a consultas, actualizaciones y correcciones de defectos). | El proveedor anuncia el fin de la herramienta y el equipo tiene que migrar con prisa. |
| **Usar software de código abierto** que puede quedar abandonado, sin más actualizaciones, o cuyos componentes internos pueden necesitar actualizaciones bastante frecuentes. | El proyecto no recibe cambios desde hace un año y su última versión no funciona con tu navegador. |
| **Una herramienta de automatización que no es compatible** con la plataforma de desarrollo. | La herramienta no soporta el lenguaje o el sistema operativo que usa el equipo. |
| **Elegir una herramienta inadecuada**, que no cumple los requisitos regulatorios o las normas de seguridad física (*safety standards*). | Adoptar una herramienta en un proyecto regulado sin revisar si cumple la normativa del sector. |

> 💡 **Tip:** según el syllabus, los beneficios reales y duraderos exigen esfuerzo de introducción, mantenimiento y capacitación. Cuando leas un beneficio, pregúntate quién va a hacer ese esfuerzo y cuándo.

## Cómo memorizar las dos listas

Esta agrupación es una ayuda de estudio que propone esta guía; el syllabus no la usa. Sirve para recordar los listados completos:

- **Beneficios de tiempo:** ahorro de trabajo manual, ejecución más rápida y más tiempo para diseñar pruebas.
- **Beneficios de consistencia y objetividad:** prevención de errores humanos y evaluación más objetiva.
- **Beneficios de información:** acceso más fácil a la información de la prueba.
- **Riesgos de planeación:** expectativas poco realistas y estimaciones imprecisas.
- **Riesgos de uso:** usar una herramienta donde la prueba manual es más apropiada, y depender demasiado de ella.
- **Riesgos de proveedor y plataforma:** dependencia del proveedor, código abierto abandonado e incompatibilidad con la plataforma.
- **Riesgo regulatorio:** elegir una herramienta que no cumple los requisitos o las normas.

## Práctica: ¿beneficio o riesgo?

Tapa la columna de la derecha e intenta responder antes de leerla.

| Situación | Clasificación |
|-----------|---------------|
| "Compramos la herramienta y el director espera ver resultados en dos semanas." | Riesgo: expectativas poco realistas |
| "La regresión de 300 casos corre sola cada noche y el reporte está listo al llegar." | Beneficio: ahorro de tiempo |
| "El proveedor anunció que dejará de dar soporte a la herramienta el próximo año." | Riesgo: dependencia del proveedor |
| "La librería de código abierto que usamos no recibe actualizaciones desde hace un año." | Riesgo: software de código abierto abandonado |
| "Como la herramienta sale en verde, nadie revisa ya el flujo de pago a mano, y se nos escapa un problema visual." | Riesgo: depender demasiado de la herramienta |
| "Los datos de prueba (*test data*) se crean siempre de forma sistemática, así que no hay variaciones por descuido." | Beneficio: prevención de errores humanos |
| "Los guiones tardaron el triple de lo planeado, porque nadie estimó el mantenimiento." | Riesgo: estimaciones imprecisas |
| "El panel de control (*dashboard*) muestra el avance y las tasas de fallo sin que nadie arme el reporte a mano." | Beneficio: acceso más fácil a la información de la prueba |

> 🎯 **En el examen:** el objetivo es *recordar* (K1): reconocer los beneficios y los riesgos tal como aparecen en el syllabus. Conviene aprender los dos listados completos, seis beneficios y ocho riesgos, y no solo los que te parecen más importantes. Una opción falsa puede sonar razonable, como "la herramienta garantiza el éxito": revisa si contradice la idea de que adquirir una herramienta no garantiza nada.

**Moraleja:** automatizar ahorra trabajo y aporta información, pero exige esfuerzo para introducirla, mantenerla y usarla con criterio. Lo que ganas con la automatización hay que pagarlo en esfuerzo.
