# 3. Pirámide y cuadrantes de prueba

> 📖 **Syllabus CTFL v4.0:** sección 5.1.6 y 5.1.7 · objetivos FL-5.1.6 (K1) y FL-5.1.7 (K2)

Un equipo tiene 900 pruebas (*tests*) automatizadas que tardan dos horas en correr completas. Cuando algo falla, nadie sabe de inmediato si el problema está en el cálculo del envío, en la conexión con la API o en el botón del navegador. Dos modelos ayudan a ordenar esa decisión. La **pirámide de prueba** (*test pyramid*) dice cuántas pruebas conviene tener en cada capa. Los **cuadrantes de prueba** (*testing quadrants*) dicen para qué sirve cada grupo de pruebas.

## La pirámide de prueba

La pirámide es un modelo que muestra que las pruebas tienen distinta **granularidad** (*granularity*). Sirve de apoyo para dos decisiones: cuánta automatización hacer en cada capa y cómo repartir el esfuerzo de prueba. Las capas representan grupos de pruebas, y cada una responde a objetivos distintos con un nivel distinto de automatización.

Cuanto más alta la capa, menor es la granularidad de sus pruebas, menor su aislamiento (la dependencia de otros elementos del sistema) y mayor su tiempo de ejecución. Así se ven las dos capas de los extremos:

| | Capa inferior | Capa superior |
|---|---|---|
| **Granularidad** | Alta: cada prueba revisa una pieza pequeña | Baja: cada prueba revisa una parte grande de la funcionalidad |
| **Aislamiento** | Alto: depende poco de otras partes del sistema | Bajo: depende de muchos elementos del sistema |
| **Tiempo de ejecución** | Corto | Largo |
| **Cuántas se necesitan** | Muchas, para lograr una cobertura (*coverage*) razonable | Pocas, para lograr un nivel razonable de cobertura |
| **Ejemplo en la tienda** | Prueba unitaria de la función que calcula el coste de envío | Prueba de extremo a extremo: desde la búsqueda hasta la confirmación de un pedido |

En palabras simples: arriba hay **pocas** pruebas, grandes, lentas y muy dependientes del resto del sistema; abajo hay **muchas** pruebas, pequeñas, aisladas y rápidas. El glosario lo resume así: la pirámide representa la cantidad de pruebas por nivel, con más en la parte inferior que en la superior.

> 💡 **Analogía QA:** es como el mantenimiento de un coche. Revisas cada tuerca y cada filtro muchas veces (abajo), y haces una prueba de manejo completa pocas veces (arriba). Si solo haces la prueba de manejo, tardas mucho y no sabes qué pieza se rompió.

### Modelos y nombres de las capas

El número y el nombre de las capas pueden cambiar de un modelo a otro:

- El modelo original de Cohn (2009) define tres capas: pruebas unitarias, pruebas de servicio y pruebas de interfaz de usuario.
- Otro modelo muy usado define pruebas de componente (*component testing*), de integración de componentes (*component integration testing*) y de extremo a extremo.
- Otros niveles de prueba (*test levels*) también pueden usarse dentro de la pirámide.

Lo que no cambia es la proporción: muchas pruebas abajo, pocas arriba.

> 🎯 **En el examen:** FL-5.1.6 es K1, así que te pedirán **recordar** los conceptos de la pirámide. Memoriza la regla: cuanto más arriba, menos granularidad, menos aislamiento, más tiempo de ejecución y menos pruebas.

> ⚠️ **Cuidado:** la pirámide no fija el número de capas. Si tu modelo tiene cuatro capas o le pone otros nombres, sigue siendo la pirámide. Lo que debe respetarse es que la cantidad de pruebas sea mayor abajo que arriba.

## Los cuadrantes de prueba

Los cuadrantes de prueba fueron definidos por Brian Marick. Agrupan los niveles de prueba con los tipos de prueba (*test types*), las actividades, las técnicas y los productos de trabajo apropiados en el desarrollo ágil. El modelo sirve para visualizar que estén incluidos todos los tipos y niveles adecuados en el ciclo de vida, y para describir los tipos de prueba a todos los interesados: desarrolladores, probadores (*testers*) y representantes de negocio.

Cada prueba se ubica en dos ejes:

- **Orientación:** hacia el negocio (*business facing*) o hacia la tecnología (*technology facing*).
- **Propósito:** apoyar al equipo, es decir, guiar el desarrollo, o criticar el producto, es decir, medir su comportamiento contra las expectativas.

La combinación de los dos ejes da cuatro cuadrantes:

| Cuadrante | Orientación | Propósito | Qué contiene | Cómo suelen ejecutarse |
|-----------|-------------|-----------|--------------|------------------------|
| **Q1** | Tecnología | Apoyar al equipo | Pruebas de componente (*component testing*) y de integración de componentes (*component integration testing*) | Automatizadas, dentro del proceso de integración continua (*continuous integration*, CI) |
| **Q2** | Negocio | Apoyar al equipo | Pruebas funcionales (*functional testing*), ejemplos, pruebas de historias de usuario, prototipos de experiencia de usuario (*user experience*), pruebas de API y simulaciones | Pueden ser manuales o automatizadas; comprueban los criterios de aceptación (*acceptance criteria*) |
| **Q3** | Negocio | Criticar el producto | Pruebas exploratorias (*exploratory testing*), de usabilidad (*usability testing*) y de aceptación de usuario (*user acceptance testing*) | Están orientadas al usuario y, a menudo, son manuales |
| **Q4** | Tecnología | Criticar el producto | Pruebas de humo (*smoke tests*) y pruebas no funcionales (*non-functional testing*), excepto las de usabilidad | A menudo, automatizadas |

### Cómo se relacionan con los niveles y los tipos de prueba

El modelo agrupa **niveles de prueba** con los tipos de prueba que les corresponden. El syllabus señala que algunos tipos son más relevantes para ciertos niveles que para otros. Lo que asigna explícitamente cada cuadrante es:

- **Q1** agrupa los niveles de prueba de componente y de integración de componentes.
- **Q2** agrupa tipos como las pruebas funcionales, las de API y las basadas en historias de usuario, y se enfoca en los criterios de aceptación.
- **Q3** agrupa las pruebas exploratorias, de usabilidad y de aceptación de usuario, que son las más orientadas al usuario.
- **Q4** agrupa las pruebas de humo y las no funcionales, con la excepción de la usabilidad.

Úsalos para revisar que tu estrategia incluya los tipos y niveles adecuados, no como un mapa cerrado.

> ⚠️ **Cuidado:** la usabilidad está en **Q3**, aunque sea una prueba no funcional. Es la trampa típica: Q4 tiene las pruebas no funcionales, pero no las de usabilidad.

**Cómo leerlo con ejemplos de la tienda:**

- ¿Un cliente nuevo entiende el checkout sin ayuda? Es **negocio** y **critica** el producto: **Q3**, **prueba de usabilidad** (*usability testing*).
- ¿La función que calcula impuestos sigue bien después de cambiar una línea? Es **tecnología** y **apoya** al equipo: **Q1**, prueba de componente, automatizada en CI.
- ¿El tiempo de respuesta del carrito aguanta una carga alta? Es **tecnología** y **critica** el producto: **Q4**, prueba no funcional.

> 🎯 **En el examen:** FL-5.1.7 es K2, así que te pedirán **resumir** los cuadrantes y su relación con los niveles y los tipos de prueba. Memoriza los dos ejes, orientación (negocio o tecnología) y propósito (apoyar o criticar), y ubica cada tipo con ellos.

## Practica: ¿dónde va cada prueba?

Tapa la columna de la derecha e intenta responder antes de leerla.

| Prueba | Cuadrante |
|--------|:---------:|
| Sesión exploratoria, sin guion, del flujo de devoluciones. | Q3 |
| Prueba automatizada de integración entre el carrito y el cálculo de impuestos. | Q1 |
| Medición del tiempo de respuesta de la búsqueda con carga alta. | Q4 |
| Comprobar que un cliente nuevo entiende el checkout sin ayuda. | Q3 |

| Prueba | Capa de la pirámide |
|--------|:-------------------:|
| Prueba unitaria que valida el redondeo del coste de envío. | Inferior |
| Prueba de extremo a extremo: comprar un libro desde el catálogo hasta la confirmación. | Superior |

**Moraleja:** la pirámide te dice cuánto automatizar en cada capa; los cuadrantes te dicen para qué sirve cada grupo de pruebas. Juntos evitan dos errores: llenar la suite solo de pruebas de extremo a extremo, y olvidar que algunas pruebas, como las de usabilidad, son sobre todo manuales.
