# 5. Monitorización, control y compleción

> 📖 **Syllabus CTFL v4.0:** sección 5.3.1 a 5.3.3 · objetivos FL-5.3.1 (K1), FL-5.3.2 (K2) y FL-5.3.3 (K2)

Viernes, cuatro de la tarde. La **prueba** (*testing*) de cupones va tres días atrasada, el entorno de staging llegó tarde y el **riesgo** (*risk*) de cobro duplicado ya se materializó. Ninguna de esas cosas se resuelve con una prueba más. Se resuelven midiendo lo que pasa (monitorización), decidiendo qué cambiar (control) y, al final, cerrando bien lo que se hizo (compleción).

## Tres actividades, tres preguntas

- **Monitorización de prueba** (*test monitoring*): registra el estado de las actividades de prueba, identifica las desviaciones frente a lo planeado o esperado, e informa del estado a los interesados. Mide si se cumplen los criterios de salida (*exit criteria*) o las tareas asociadas a ellos, por ejemplo las metas de **cobertura** (*coverage*) de los **riesgos de producto** (*product risk*), de los requisitos o de los **criterios de aceptación** (*acceptance criteria*).
- **Control de prueba** (*test control*): usa la información de la monitorización para dar directivas de control, orientación y acciones correctivas, con el fin de lograr una prueba lo más efectiva y eficiente posible.
- **Compleción de prueba** (*test completion*): recolecta datos de las actividades ya terminadas para consolidar la experiencia, el producto de prueba (*testware*) y cualquier otra información relevante.

| Actividad | Pregunta que responde | Ejemplo en la tienda |
|-----------|----------------------|----------------------|
| Monitorización | ¿Dónde estamos frente al plan? | La regresión de cupones va 30 % atrasada en su ejecución. |
| Control | ¿Qué hacemos al respecto? | Movemos la regresión de cupones a la siguiente iteración. |
| Compleción | ¿Qué cerramos y qué dejamos listo para después? | Archivamos los casos de cupones, documentamos las lecciones y escribimos el informe de compleción. |

> 💡 **Sobre los términos:** "monitorización" y "compleción" son los términos del glosario oficial. En un equipo en Latinoamérica oirás "monitoreo" y "cierre de pruebas". Si el examen está en español, usa los términos oficiales.

## Control: directivas que da el syllabus

El control se traduce en **directivas de control** (*control directives*). El syllabus da estos ejemplos:

| Directiva de control | Ejemplo en la tienda |
|----------------------|----------------------|
| Repriorizar las pruebas cuando un riesgo identificado se convierte en problema | El riesgo de cobro duplicado se materializa: los casos de cobro suben al frente del calendario. |
| Volver a evaluar si un objeto de prueba (*test object*) cumple los criterios de entrada (*entry criteria*) o de salida, por retrabajo | Tras un retrabajo de cupones, el criterio de entrada "build estable" deja de cumplirse, así que la regresión se pospone. |
| Ajustar el calendario ante un retraso en la entrega del entorno de prueba (*test environment*) | Staging llegó dos días tarde: se mueven las pruebas que necesitan staging y se adelantan las que no. |
| Agregar recursos donde y cuando hagan falta | Un probador (*tester*) de otro equipo apoya los últimos tres días de la regresión. |

> 🎯 **En el examen:** esta sección trata la monitorización y el control. Distingue: la monitorización **mide** y el control **actúa**. "Vamos 30 % atrasados" es monitorización; "movemos la regresión" es control.

## Métricas de prueba

Las métricas de prueba (*test metrics*) se reúnen para tres cosas: mostrar el avance frente al calendario y al presupuesto planeados, mostrar la calidad (*quality*) actual del objeto de prueba y medir la efectividad (*effectiveness*) de las actividades de prueba frente a los objetivos de prueba (*test objectives*) o a la meta de la iteración. La monitorización reúne métricas para apoyar el control y la compleción.

| Categoría | Ejemplos que da el syllabus |
|-----------|-----------------------------|
| Proyecto | Avance de tareas, uso de recursos y esfuerzo de prueba |
| Avance de la prueba (*test progress*) | Avance en la implementación de casos, avance en la preparación del entorno, casos ejecutados y no ejecutados, aprobados y fallidos, tiempo de ejecución |
| Calidad del producto | Disponibilidad, tiempo de respuesta y tiempo medio hasta fallo (*mean time to failure*) |
| Defectos (*defects*) | Número y prioridades (*priority*) de los defectos encontrados y corregidos, densidad de defectos (*defect density*), porcentaje de detección de defectos (*defect detection percentage*) |
| Riesgo | Nivel de riesgo (*risk level*) residual |
| Cobertura (*coverage*) | Cobertura de requisitos y cobertura de código |
| Coste | Coste de la prueba y coste de la calidad de la organización (*cost of quality*) |

> 🎯 **En el examen:** FL-5.3.1 es K1, así que te pedirán **recordar** las métricas. Agrúpalas por categoría: si la medida habla del avance, es de avance; si habla de defectos, es de defectos. Por ejemplo, el tiempo de respuesta es una métrica de calidad del producto, no de defectos.

## Informes de prueba

El informe de prueba (*test report*) resume y comunica la información de prueba durante y después de la prueba. El syllabus distingue dos tipos:

| | Informe del avance de la prueba (*test progress report*) | Informe de compleción de prueba (*test completion report*) |
|---|---|---|
| **Propósito** | Sostener el control continuo. Debe dar información suficiente para modificar el calendario, los recursos o el plan cuando hay desviaciones o cambian las circunstancias. | Resumir una actividad concreta (un nivel de prueba (*test level*), un ciclo o una iteración) y dar información para pruebas posteriores. |
| **Cuándo se hace** | Con regularidad, por ejemplo cada día o cada semana, durante la monitorización y el control. | Al completar un proyecto, un nivel o un tipo de prueba (*test type*), idealmente cuando se cumplieron sus criterios de salida. |
| **Audiencia y formalidad** | Frecuente e informal dentro del mismo equipo; se usa para mantener informados a los demás interesados. | Sigue una plantilla fija y se hace una sola vez. |

Lo que contiene cada uno, según el syllabus:

- **Informe de avance:** el periodo de prueba; el avance (adelantado o atrasado frente al calendario), con sus desviaciones notables; los impedimentos y sus soluciones alternativas (*workarounds*); las métricas; los riesgos nuevos o cambiados dentro del periodo; y la prueba planeada para el siguiente periodo.
- **Informe de compleción:** un resumen de la prueba; la evaluación de la prueba y de la calidad del producto frente al plan original (sus objetivos y criterios de salida); las desviaciones del plan (calendario, duración y esfuerzo); los impedimentos y soluciones alternativas; las métricas basadas en los informes de avance; los riesgos no mitigados y los defectos sin corregir; y las lecciones aprendidas que son relevantes para la prueba.

Un ejemplo corto de informe de avance:

> **Avance de cupones, semana 2 (23 al 27 de noviembre de 2026)**
> - **Avance:** 3 días atrasados en la regresión por el retraso de staging.
> - **Impedimento:** staging llegó dos días tarde. *Solución alternativa:* usar el simulador del proveedor de pagos para los casos de cobro.
> - **Métricas:** 120 casos planeados, 95 ejecutados (88 aprobados y 7 fallidos).
> - **Riesgos nuevos o cambiados:** el proveedor de pagos anunció un cambio de API para diciembre.
> - **Siguiente periodo:** ejecutar los 25 casos pendientes y repetir los 7 fallidos.

El estándar ISO/IEC/IEEE 29119-3 incluye plantillas y ejemplos de estos informes, a los que llama *test status reports* y *test completion reports*.

> 🎯 **En el examen:** FL-5.3.2 es K2, así que te pedirán **resumir** el propósito, el contenido y la audiencia de los informes. Ubica cada elemento en su informe: los riesgos nuevos y la prueba del siguiente periodo son de avance; los riesgos no mitigados y las lecciones aprendidas son de compleción.

## Comunicar el estado de la prueba

La mejor forma de comunicar el estado depende de las preocupaciones de la gestión de la prueba, de la estrategia de prueba (*test strategy*) de la organización, de las normas regulatorias o, en equipos autoorganizados, de lo que decida el propio equipo. Se puede usar una o varias de estas opciones:

| Medio | Cuándo puede encajar | Ejemplo en la tienda |
|-------|---------------|----------------------|
| Comunicación verbal | Con los miembros del equipo y con otros interesados, cuando se está en el mismo lugar | Diez minutos en la reunión diaria sobre el avance de cupones. |
| Paneles de control (*dashboards*), como los de CI/CD, los tableros de tareas o las gráficas de *burn-down* | Para ver el estado en cualquier momento, sin esperar a un informe | Un panel de CI/CD con el resultado de cada corrida de regresión. |
| Canales electrónicos (correo, chat) | Para avisos rápidos y comunicación a distancia | Un mensaje en el canal del equipo cuando la regresión termina con fallos (*failures*). |
| Documentación en línea | Para información que se consulta después | La página de la release con el estado de cada criterio de salida. |
| Informes formales de prueba | Para equipos distribuidos, donde no siempre es posible hablar cara a cara por la distancia o la diferencia de horario | Un informe semanal de avance para un equipo repartido en tres zonas horarias. |

Un equipo distribuido puede necesitar medios más formales. Y como cada interesado busca información distinta, la comunicación debe adaptarse a cada uno.

> 🎯 **En el examen:** FL-5.3.3 es K2, así que te pedirán **dar ejemplos** de cómo comunicar el estado. Un buen ejemplo une el medio con la situación: un panel para ver el avance en vivo, un informe formal para un equipo distribuido o una charla corta para un equipo que comparte el mismo espacio.

## Compleción de prueba

La compleción de prueba ocurre en los hitos del proyecto: cuando se completa un nivel de prueba, termina una iteración de desarrollo ágil, se completa o se cancela un proyecto de prueba, se libera el sistema o se completa una liberación de mantenimiento.

En cada cierre se recolectan los datos de lo terminado para consolidar la experiencia, el producto de prueba y otra información relevante. Esa compleción termina con un **informe de compleción de prueba**, que compara lo logrado con el plan original y se comunica a los interesados.

> ⚠️ **Cuidado:** el informe de compleción no es "el último informe de avance". Se hace una vez, con plantilla, al cerrar la actividad. Los informes de avance se hacen durante la prueba, y su función es que el equipo pueda corregir a tiempo.

**Moraleja:** monitorizar es medir, controlar es actuar sobre lo que mediste y completar es cerrar bien para aprender y para no perder lo construido. Un informe bien hecho, en el momento correcto y para la persona correcta, vale más que diez mensajes de última hora.
