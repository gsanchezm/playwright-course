# 2. Feedback y proceso de revisión

> 📖 **Syllabus CTFL v4.0:** sección 3.2 · objetivos FL-3.2.1 (K1) y FL-3.2.2 (K2)

Un equipo pasa tres meses construyendo el módulo de envíos sin enseñárselo a negocio. Cuando por fin lo muestra, el flujo no es el que el cliente tenía en mente: hay que rehacer buena parte, la fecha de salida se mueve y, en la reunión de cierre, nadie quiere decir quién se equivocó.

El syllabus lo advierte con claridad: si hay poca participación de los **interesados** (*stakeholders*) durante el ciclo de vida, el producto puede no cumplir su visión original ni la actual. Entregar lo que el interesado no quiere puede traer retrabajo costoso, fechas incumplidas, búsqueda de culpables y, en el peor caso, el fracaso total del proyecto.

## Feedback temprano y frecuente

La retroalimentación (*feedback*) temprana permite comunicar cuanto antes los posibles problemas de calidad (*quality*). La frecuente, además, tiene tres efectos:

| Efecto | Qué cambia |
|--------|-----------|
| **Menos malentendidos** sobre los requisitos | Los cambios de requisitos se entienden e implementan antes. |
| **Mejor comprensión** de lo que se construye | El equipo de desarrollo entiende mejor el producto que está haciendo. |
| **Foco en lo que más vale** | Se priorizan las funciones con más valor para los interesados y con más impacto en los riesgos identificados. |

> 💡 **Analogía QA:** mostrar el flujo de checkout en la demo de cada sprint, con el área de negocio mirando, es feedback frecuente. Mostrarlo la última semana antes de producción es el mismo trabajo, pero con el riesgo de tener que rehacer buena parte.

> 🎯 **En el examen:** el objetivo es K1: **identificar** los beneficios del feedback temprano y frecuente. Piensa en lo que permite (comunicar problemas a tiempo, entender lo que se construye, enfocarse en el valor y en los riesgos) y en lo que evita (malentendidos y retrabajo).

## El proceso de revisión

El estándar ISO/IEC 20246 define un proceso genérico de **revisión** (*review*): un marco estructurado, pero flexible, que se adapta a cada situación. Cuanto más formal es la revisión, más tareas de cada actividad hacen falta. Como muchos productos de trabajo son demasiado grandes para una sola revisión, el proceso puede invocarse varias veces hasta cubrirlos completos.

Son cinco actividades, que el syllabus lista en este orden:

```
Planificación → Inicio de la revisión → Revisión individual → Comunicación y análisis → Corrección e informe
```

| Actividad | Qué ocurre |
|-----------|------------|
| **Planificación** (*planning*) | Se define el alcance: el propósito de la revisión, el producto de trabajo a revisar, las características de calidad (*quality characteristics*) a evaluar y las áreas en las que enfocarse. También los criterios de salida (*exit criteria*), la información de apoyo como los estándares, el esfuerzo y los plazos. |
| **Inicio de la revisión** (*review initiation*) | Se asegura de que todo y todos estén listos: cada participante tiene acceso al producto de trabajo, entiende su rol y sus responsabilidades, y recibe lo que necesita para revisar. |
| **Revisión individual** (*individual review*) | Cada revisor (*reviewer*) evalúa la calidad del producto y anota anomalías (*anomalies*), recomendaciones y preguntas. Puede usar una o más técnicas, como la revisión basada en lista de comprobación (*checklist-based reviewing*) o la revisión basada en escenarios (*scenario-based reviewing*). Todo lo que encuentra se registra. |
| **Comunicación y análisis** (*communication and analysis*) | Se analizan y discuten todas las anomalías. Para cada una se decide su estado, quién es responsable y qué acciones hacen falta. Normalmente esto ocurre en una reunión de revisión, donde también se decide el nivel de calidad del producto y las acciones de seguimiento. Puede hacer falta una revisión de seguimiento. |
| **Corrección e informe** (*fixing and reporting*) | Por cada defecto (*defect*) se crea un informe de defecto (*defect report*) para dar seguimiento a las acciones correctivas. Cuando se alcanzan los criterios de salida, el producto de trabajo puede aceptarse. Los resultados de la revisión se informan. |

> ⚠️ **Cuidado:** las anomalías que aparecen en una revisión no son necesariamente defectos. Por eso no se corrigen automáticamente: primero se analizan y se discuten todas.

> 💡 **Sobre los términos:** el glosario oficial usa **hallazgo** (*finding*) para el resultado de una evaluación que identifica un problema, una oportunidad o una cuestión importante. El capítulo 3 no usa esa palabra: habla de anomalías (*anomalies*).

> 💡 **Tip:** las cinco actividades son un esqueleto, no un ritual. Ajusta cada una al tamaño y a la formalidad de lo que revisas, porque el syllabus describe el proceso como un marco que se adapta a cada situación.

### Un ejemplo: revisar una historia antes del sprint

Imagina la historia "Como clienta quiero que el cupón de bienvenida funcione 30 días". Así se mueve por las cinco actividades:

- **Planificación.** El equipo decide revisarla en la refinación del jueves, con foco en las fechas y los casos límite. Define los criterios de salida, por ejemplo que todas las anomalías tengan responsable y estado.
- **Inicio de la revisión.** Todos tienen la historia y saben qué les toca: el analista la escribió, QA la revisa y negocio confirma las reglas.
- **Revisión individual.** QA anota tres cosas: una pregunta ("¿los 30 días son naturales o hábiles?"), una anomalía ("el criterio no dice qué pasa si el cupón vence durante una compra en curso") y una recomendación ("conviene aclarar si se puede combinar con otra promoción").
- **Comunicación y análisis.** En la reunión, negocio responde la pregunta y el equipo confirma que la omisión es un defecto del requisito. La recomendación pasa a la siguiente iteración. Cada anomalía recibe su estado, su responsable y su acción.
- **Corrección e informe.** Se abre un informe de defecto para la omisión, el analista actualiza la historia y puede hacer falta una revisión de seguimiento. Cuando se cumplen los criterios de salida, la historia se acepta.

Fíjate en que no todo lo anotado es un defecto: la pregunta y la recomendación también pasan por la reunión, pero solo la omisión termina en un informe de defecto.

### Practica: ¿en qué actividad ocurre cada situación?

Tapa la columna de la derecha e intenta responder antes de leerla.

| Situación | Actividad |
|-----------|-----------|
| Antes de empezar, cada participante ya tiene el documento y sabe qué le toca. | Inicio de la revisión |
| Todavía no se decide qué parte del documento se revisará ni cuánto tiempo tomará. | Planificación |
| Cada revisor anota por su cuenta sus dudas y las anomalías que encuentra. | Revisión individual |
| El equipo decide qué hacer con cada anomalía: su estado, quién la atiende y qué sigue. | Comunicación y análisis |
| Se abre un informe de defecto por cada problema para darle seguimiento. | Corrección e informe |

> 🎯 **En el examen:** el objetivo es K2: **resumir** las actividades. Aprende el orden y qué deja cada una: la revisión individual deja anomalías, la comunicación y análisis deja decisiones sobre cada anomalía, y la corrección e informe deja informes de defecto para seguimiento.

**Moraleja:** el feedback temprano evita construir lo que nadie pidió. En la revisión, cada anomalía pasa por un análisis antes de convertirse en una acción.
