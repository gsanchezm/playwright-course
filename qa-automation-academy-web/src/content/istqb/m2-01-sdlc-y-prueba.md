# 1. El SDLC y su impacto en la prueba

> 📖 **Syllabus CTFL v4.0:** secciones 2.1.1 y 2.1.2 · objetivos FL-2.1.1 (K2) y FL-2.1.2 (K1)

Un equipo que sacaba una versión cada seis meses pasa a publicar cambios cada dos semanas. Son las mismas personas y el mismo producto, pero el plan de prueba (*test plan*) ya no encaja: en cada entrega hay menos novedades que probar y la regresión pesa más cada vez. Esa diferencia no viene de la herramienta. Viene del **ciclo de vida de desarrollo de software** (*software development lifecycle*, SDLC) que elige el equipo, y la prueba (*testing*) tiene que adaptarse a él.

## Qué es un modelo de ciclo de vida

Un modelo de ciclo de vida es una representación abstracta y de alto nivel del proceso de desarrollo. Describe cómo se relacionan entre sí las fases de desarrollo y los tipos de actividad que se hacen en cada una, tanto en orden lógico como en orden cronológico.

El syllabus menciona tres familias de modelos:

| Familia | Ejemplos que menciona el syllabus |
|---------|-----------------------------------|
| Modelo de desarrollo secuencial (*sequential development model*) | Cascada (*waterfall model*), modelo V (*V-model*) |
| Modelo de desarrollo iterativo (*iterative development model*) | Espiral (*spiral model*), prototipado (*prototyping*) |
| Modelo de desarrollo incremental (*incremental development model*) | Proceso Unificado (*Unified Process*) |

Algunas actividades de desarrollo también se describen con métodos y prácticas ágiles, como Scrum, Kanban o *Extreme Programming* (XP). El syllabus incluye además TDD, ATDD y BDD, que veremos en la [lección 2](/docs/istqb/m2-02-test-first-devops-shift-left).

## Cómo cambia la prueba según el modelo

El syllabus dice que la prueba tiene que adaptarse al SDLC para tener éxito. La elección del modelo influye en cinco aspectos:

| Aspecto que cambia | Qué significa en la práctica |
|--------------------|------------------------------|
| **Alcance y momento** de las actividades de prueba (por ejemplo, los niveles de prueba (*test levels*) y los tipos de prueba (*test types*)) | Qué se prueba y cuándo empieza. En modelos secuenciales la prueba dinámica (*dynamic testing*) no suele empezar pronto; en modelos iterativos, cada entrega puede probarse en todos los niveles. |
| **Nivel de detalle** de la documentación de prueba | Cuánto escribir. En proyectos ágiles se favorece la documentación ligera de los productos de trabajo. |
| **Técnicas de prueba** (*test techniques*) y **enfoque de prueba** (*test approach*) | Cómo se diseñan los casos y con qué estrategia general. |
| **Extensión de la automatización** de pruebas (*test automation*) | Cuánto se automatiza. En ágil se favorece una automatización amplia que haga más fácil la prueba de regresión (*regression testing*). |
| **Rol y responsabilidades** del probador (*tester*) | Qué hace el probador y cuándo. En modelos secuenciales, en las fases iniciales participa en revisiones de requisitos y en el diseño de prueba (*test design*). |

## Modelos secuenciales: la prueba dinámica llega tarde

En un modelo de desarrollo secuencial (*sequential development model*), en las fases iniciales los probadores suelen participar en las revisiones de requisitos, el análisis de prueba (*test analysis*) y el diseño de prueba (*test design*). El código ejecutable normalmente se crea en fases posteriores, así que la prueba dinámica no suele poder empezar temprano en el ciclo de vida.

Ejemplo: en una tienda en línea que sigue un modelo secuencial, el equipo revisa las reglas de cupones antes de programarlas. Pero no puede ejecutar el cupón en el carrito hasta que el código exista, y eso ocurre semanas después.

## Modelos iterativos e incrementales: probar en cada iteración

En algunos modelos de desarrollo iterativo (*iterative development model*) e incremental (*incremental development model*), cada iteración entrega un prototipo funcional o un incremento de producto. Eso implica que en cada iteración puede hacerse prueba estática (*static testing*) y prueba dinámica en todos los niveles de prueba (*test levels*). Como las entregas son frecuentes, se necesitan retroalimentación rápida y una prueba de regresión (*regression testing*) amplia.

## Ágil: el cambio forma parte del proyecto

El desarrollo ágil de software (*Agile software development*) asume que el cambio puede ocurrir en cualquier momento del proyecto. Por eso se favorecen la documentación ligera de los productos de trabajo y una automatización amplia, que facilite la prueba de regresión. Además, buena parte de la prueba manual se hace con técnicas de prueba basadas en la experiencia (*experience-based test techniques*), que no requieren un análisis y diseño de prueba extensos previos.

> 💡 **Analogía QA:** un plan de prueba escrito para una liberación de seis meses se vuelve un problema cuando a mitad de sprint cambian las reglas de cupones. Con entregas frecuentes, lo que más ayuda es una suite de regresión automatizada que corra sola en cada entrega.

> ⚠️ **Cuidado:** que el ágil favorezca la documentación ligera no significa que la prueba se haga sin análisis. Lo que dice el syllabus es que la prueba manual suele usar técnicas basadas en la experiencia que no necesitan un análisis y diseño extensos previos.

## Mismo cupón, dos modelos

Supón que el equipo tiene que entregar un cupón de 10 % para una categoría de productos. Así cambia la prueba según el modelo:

| | Modelo secuencial | Modelo iterativo |
|---|---|---|
| **Cuándo aparece el código ejecutable** | En fases posteriores. | En los modelos iterativos que lo asumen, cada iteración entrega un prototipo funcional o un incremento de producto. |
| **Qué puede hacer el probador al principio** | Participar en las revisiones de requisitos y en el diseño de prueba. | Puede hacer prueba estática y dinámica en cada iteración, en todos los niveles de prueba. |
| **Qué exige la frecuencia de entregas** | — | Retroalimentación rápida y una prueba de regresión amplia. |

El cupón es el mismo. Lo que cambia es cuándo puede empezar la prueba y qué necesita el equipo para sostener el ritmo de entregas.

## Buenas prácticas que valen para cualquier SDLC

Sin importar el modelo, el syllabus recomienda cuatro buenas prácticas de prueba:

| Buena práctica | Qué asegura | Ejemplo en la tienda en línea |
|----------------|-------------|-------------------------------|
| **A cada actividad de desarrollo le corresponde una actividad de prueba** | Que todas las actividades de desarrollo estén sujetas a control de la calidad (*quality control*). | Si el equipo diseña el cálculo de envíos, también define cómo se va a verificar. |
| **Los niveles de prueba tienen objetivos específicos y distintos** | Que la prueba sea lo bastante completa sin repetirse innecesariamente. | La prueba de componente (*component testing*) revisa el cálculo; la prueba de sistema (*system testing*) revisa el flujo completo de compra. |
| **El análisis y el diseño de prueba de un nivel empiezan en la fase de desarrollo correspondiente** | Aplicar el principio de la prueba temprana (*early testing*). Ver el [principio 3 del Módulo 1](/docs/istqb/m1-03-siete-principios). | Los casos del checkout empiezan a escribirse cuando se diseña el checkout, no cuando ya está en producción. |
| **Los probadores revisan los productos de trabajo en cuanto hay borradores** | Que los defectos (*defects*) se detecten pronto y eso apoye el desplazamiento a la izquierda (*shift left*). | Un probador lee la historia de envíos apenas se escribe y detecta que "mayores a $500" no coincide con lo que pidió el negocio. |

> 🎯 **En el examen:** este objetivo es K1, así que se trata de *recordar* las buenas prácticas. Memoriza la idea de cada una: control de la calidad para toda actividad, niveles con objetivos distintos, análisis y diseño que empiezan temprano y revisión de borradores desde el principio.

> 🎯 **En el examen:** este objetivo es K2, así que debes *explicar* el impacto del SDLC elegido en la prueba. Usa la tabla de cinco aspectos: para cada modelo, pregúntate qué cambia en el alcance y el momento, en la documentación, en las técnicas, en la automatización y en el papel del probador.

**Moraleja:** la prueba tiene que adaptarse al modelo de ciclo de vida para tener éxito. Lo que cambia es cuándo empieza, cuánta documentación necesita, qué técnicas usas, cuánto automatizas y qué hace el probador.
