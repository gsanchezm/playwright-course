# 1. Plan de prueba y criterios

> 📖 **Syllabus CTFL v4.0:** sección 5.1.1 a 5.1.3 · objetivos FL-5.1.1 (K2), FL-5.1.2 (K1) y FL-5.1.3 (K2)

Lunes, nueve de la mañana. Planeación de la liberación de cupones de descuento. Alguien pregunta: "¿Cuándo podemos liberar?", y otra persona responde: "Cuando esté probado". Nadie define qué significa "probado", qué se va a probar, con qué entorno, quién lo hace ni hasta cuándo. Ese vacío es el que llenan el plan de prueba (*test plan*) y los criterios de entrada (*entry criteria*) y de salida (*exit criteria*).

## Qué es un plan de prueba

Un plan de prueba describe los objetivos de prueba (*test objectives*), los recursos y los procesos de un proyecto de **prueba** (*testing*). Dicho de forma práctica: documenta **cómo** y **cuándo** vas a lograr esos objetivos, y sirve para que todo el equipo hable de lo mismo. Un buen plan:

- Documenta los medios y el calendario para alcanzar los objetivos de prueba.
- Ayuda a asegurar que las actividades de prueba cumplan los criterios establecidos.
- Sirve como medio de comunicación con los miembros del equipo y con los demás interesados.
- Demuestra que la prueba seguirá la política de prueba (*test policy*) y la estrategia de prueba (*test strategy*) de la organización, o explica por qué se va a desviar de ellas.

Escribir el plan también tiene valor en sí mismo. Obliga a enfrentar los retos futuros: los riesgos (*risk*), los calendarios, las personas, las herramientas, los costes y el esfuerzo. Pensar todo eso por escrito es una buena forma de saber qué cuesta alcanzar los objetivos antes de comprometerse con una fecha.

## Qué contiene un plan de prueba

El syllabus describe un contenido típico. Los ejemplos son de una tienda en línea:

| Elemento | Qué incluye | Ejemplo en la tienda |
|----------|-------------|----------------------|
| **Contexto de la prueba** | Alcance, objetivos y base de prueba (*test basis*) | Alcance: cupones en el checkout. Base: las historias de cupones y sus criterios de aceptación (*acceptance criteria*). |
| **Supuestos y restricciones** | Lo que se da por cierto y los límites del proyecto | Supuesto: el proveedor de pagos tendrá un entorno de pruebas (*test environment*) disponible. Restricción: dos probadores (*testers*) de tiempo completo. |
| **Interesados** | Roles, responsabilidades, relevancia para la prueba, necesidades de contratación y de formación | Negocio aprueba las reglas de los cupones. Una probadora necesita formación en pagos. |
| **Comunicación** | Formas y frecuencia de comunicación, plantillas de documentos | Reporte diario en el canal del equipo y un informe semanal con la plantilla de la organización. |
| **Registro de riesgos** (*risk register*) | Riesgos de producto (*product risk*) y riesgos de proyecto (*project risk*) | Riesgo de producto: el cupón aplica un descuento incorrecto. Riesgo de proyecto: el proveedor de pagos entrega tarde. |
| **Enfoque de prueba** (*test approach*) | Niveles, tipos y técnicas de prueba (*test levels*, *test types*, *test techniques*), entregables, criterios de entrada y de salida, independencia de la prueba (*independence of testing*), métricas, datos y entorno, y desviaciones de la política | Pruebas de componente (*component testing*) y de sistema (*system testing*); técnica de tabla de decisión para los cupones; datos con cupones vigentes y vencidos; métricas de avance y de defectos (*defects*). |
| **Presupuesto y calendario** | Esfuerzo, costes y fechas | 12 persona-día de prueba; liberación el 15 de diciembre. |

> 💡 **Analogía QA:** el plan de prueba es como la hoja de ruta de un viaje. No garantiza que llegues sin contratiempos, pero sí que todos saben a dónde van, cuándo salen y qué hacen si se les cierra un camino.

## Tu aporte a la planificación de release e iteración

En los ciclos iterativos ocurren dos tipos de planificación. Las dos son trabajo del equipo, pero el **probador** (*tester*) tiene un papel concreto en cada una:

| | Planificación de release (*release planning*) | Planificación de iteración (*iteration planning*) |
|---|---|---|
| **Mira hacia** | La liberación del producto | El final de una sola iteración |
| **Trabaja sobre** | El backlog del producto, que se define y se vuelve a definir. Las historias grandes pueden dividirse en historias más pequeñas. | El backlog de la iteración |
| **Dónde aporta el probador** | Participa en escribir historias de usuario que se puedan probar y sus criterios de aceptación; participa en los análisis de riesgos de proyecto y de riesgos de calidad (*quality risk*); estima el esfuerzo de prueba de las historias; define el enfoque de prueba y planea la prueba de la liberación. | Participa en el análisis detallado del riesgo de cada historia; revisa la capacidad de ser probado (*testability*) de cada historia; divide las historias en tareas, sobre todo en tareas de prueba; estima el esfuerzo de todas las tareas de prueba; identifica y refina los aspectos funcionales y no funcionales del objeto de prueba (*test object*). |

> 🎯 **En el examen:** FL-5.1.2 es de nivel K1, así que te pedirán **reconocer** cómo aporta valor el probador en la planificación. Fíjate en el horizonte: la release mira hacia la liberación completa, y la iteración, hacia el final de la iteración.

## Criterios de entrada y criterios de salida

Los **criterios de entrada** (*entry criteria*) son el conjunto de condiciones para iniciar oficialmente una tarea definida. Son precondiciones (*preconditions*): si no se cumplen, es probable que la actividad sea más difícil, más lenta, más costosa y más riesgosa.

Los **criterios de salida** (*exit criteria*) son el conjunto de condiciones para completar formalmente una tarea definida. Definen lo que debe lograrse para declarar terminada la actividad.

Ambos se definen para cada **nivel de prueba** (*test level*), y su contenido cambia según los objetivos de prueba de ese nivel.

### Ejemplos típicos de criterios de entrada

- **Disponibilidad de recursos:** personas, herramientas, entornos, datos de prueba (*test data*), presupuesto y tiempo.
- **Disponibilidad de producto de prueba** (*testware*): base de prueba, requisitos que se puedan probar, historias de usuario y casos de prueba (*test cases*).
- **Calidad (*quality*) inicial del objeto de prueba:** por ejemplo, que todas las pruebas de humo (*smoke tests*) hayan pasado.

### Ejemplos típicos de criterios de salida

- **Medidas de exhaustividad:** el nivel de cobertura (*coverage*) alcanzado, el número de defectos (*defects*) sin resolver, la densidad de defectos (*defect density*) y el número de casos de prueba fallidos.
- **Criterios binarios de sí o no:** las pruebas planeadas se ejecutaron, se hizo la prueba estática (*static testing*), se reportaron todos los defectos encontrados, todas las pruebas de regresión (*regression testing*) están automatizadas.

> 💡 **Tip:** quedarse sin tiempo o sin presupuesto también puede ser un criterio de salida válido, aunque no se hayan cumplido los demás, si los interesados revisaron y aceptaron el riesgo de salir a producción sin más prueba.

### Comparar uno con otro

| | Criterios de entrada | Criterios de salida |
|---|---|---|
| **Pregunta que responden** | ¿Puedo empezar esta actividad? | ¿Puedo declararla terminada? |
| **Qué pasa si no se cumplen** | La actividad probablemente será más difícil, lenta, costosa y riesgosa. | La actividad no se puede declarar completada. |
| **Ejemplo en la tienda** | La regresión de cupones no empieza hasta que staging esté listo y los cupones de prueba estén cargados. | La regresión de cupones termina cuando se ejecutaron los casos planeados y no quedan defectos críticos sin resolver. |

En desarrollo ágil, los criterios de salida suelen llamarse *Definition of Done*: las métricas objetivas del equipo para considerar algo liberable. Los criterios de entrada que una historia de usuario debe cumplir para empezar a desarrollarse o probarse se llaman *Definition of Ready*.

> 🎯 **En el examen:** FL-5.1.3 es K2. Te pedirán **comparar y contrastar**, así que aprende la pregunta de cada criterio (¿puedo empezar? / ¿puedo terminar?) y recuerda que ambos se definen por nivel de prueba.

> ⚠️ **Cuidado:** no confundas los **criterios de aceptación** (*acceptance criteria*) con los criterios de salida. Los de aceptación describen cuándo un producto de trabajo, por ejemplo una historia, es aceptado por los interesados. Los de salida describen cuándo una actividad o un nivel de prueba está completo. Uno habla de un producto y el otro de una actividad.

## Practica: ¿qué tipo de criterio es?

Tapa la columna de la derecha e intenta responder antes de leerla.

| Situación | Tipo de criterio |
|-----------|:----------------:|
| La regresión de cupones no puede empezar porque el entorno de staging todavía no está listo. | Entrada |
| La prueba de cupones se da por terminada: se ejecutaron los casos planeados y no quedan defectos críticos sin resolver. | Salida |
| Se libera sin terminar la prueba de cupones porque se acabó el tiempo, y los interesados aceptaron el riesgo. | Salida |
| Una historia no entra a prueba hasta que cumple las condiciones de inicio que acordó el equipo (*Definition of Ready*). | Entrada |

**Moraleja:** el plan de prueba dice cómo vas a probar y por qué; los criterios de entrada y de salida dicen cuándo empezar y cuándo parar. Sin ellos, "probado" no significa nada.
