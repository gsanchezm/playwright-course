# 1. Herramientas de soporte a la prueba

> 📖 **Syllabus CTFL v4.0:** sección 6.1 · objetivo FL-6.1.1 (K2)

Imagina un jueves cualquiera. La suite de regresión tarda cuarenta minutos, alguien copia a mano los resultados a una hoja de cálculo y el reporte del sprint se arma el viernes con capturas de pantalla. Ninguna de esas tareas es, por sí sola, la prueba (*testing*), pero todas la sostienen.

Las **herramientas de prueba** (*test tools*) apoyan y facilitan muchas actividades de prueba. El syllabus no intenta listar todos los productos que existen. Los agrupa por **tipo**, según la actividad que ayudan a realizar, y aclara que su lista no es exhaustiva: son ejemplos, y no se limita a ellos.

Lo que tienes que saber explicar es para qué sirve cada tipo, no cómo se llama el producto que lo implementa.

> 💡 **Analogía:** un carpintero no usa el mismo instrumento para medir, cortar y unir. Un equipo de QA tampoco necesita una sola herramienta para todo: cada tipo responde a una parte del trabajo.

## Las nueve categorías

Cada fila muestra qué facilita un tipo de herramienta y un ejemplo de producto que lo implementa. Los productos son **solo ilustraciones**: el syllabus no nombra ninguno.

| Categoría | Qué facilita | Ejemplo ilustrativo |
|-----------|--------------|---------------------|
| **Herramientas de gestión de prueba** (*test management tools*) | Hace más eficiente el proceso de prueba (*test process*) al facilitar la gestión del ciclo de vida del desarrollo de software (SDLC), de los requisitos, de las pruebas, de los defectos (*defects*) y de la configuración. | TestRail o Xray, donde cada caso se enlaza con su requisito. |
| **Herramientas de prueba estática** (*static testing tools*) | Apoyan al probador (*tester*) en las revisiones y en el análisis estático (*static analysis*): encontrar problemas en los productos de trabajo sin ejecutar el código. | ESLint, que marca código sospechoso antes de ejecutar nada. |
| **Herramientas de diseño e implementación de prueba** (*test design and test implementation tools*) | Facilitan la generación de casos de prueba (*test cases*), datos de prueba (*test data*) y procedimientos de prueba (*test procedures*). | Faker, un generador de datos ficticios como nombres, correos y direcciones. |
| **Herramientas de ejecución de prueba y de cobertura** (*test execution and test coverage tools*) | Facilitan la ejecución automatizada de las pruebas y la medición de la cobertura (*coverage*). | Playwright para ejecutar la suite, y una herramienta como Istanbul para medir la cobertura de código. |
| **Herramientas de prueba no funcional** (*non-functional testing tools*) | Permiten hacer pruebas no funcionales que son difíciles o imposibles de hacer a mano. | Simular miles de usuarios concurrentes para medir tiempos de respuesta con una herramienta como k6 o JMeter. |
| **Herramientas de DevOps** (*DevOps tools*) | Dan soporte al pipeline de entrega, al seguimiento del flujo de trabajo, a la construcción automatizada y a la integración continua (*continuous integration*, CI) y la entrega continua (*continuous delivery*, CD). | GitHub Actions, que corre la suite en cada pull request. |
| **Herramientas de colaboración** (*collaboration tools*) | Facilitan la comunicación entre las personas del equipo. | Un canal de Slack o Teams donde se discute un defecto con su trace de Playwright adjunto. |
| **Herramientas que dan soporte a la escalabilidad y a la estandarización del despliegue** (*tools supporting scalability and deployment standardization*) | Dan soporte a la escalabilidad y a la estandarización del despliegue, con máquinas virtuales y herramientas de contenedores. | Docker, para que cada integrante y el pipeline ejecuten las pruebas en un entorno idéntico. |
| **Cualquier otra herramienta que ayude a la prueba** (*any other tool that assists in testing*) | Cualquier herramienta que ayude a la prueba y no encaje en las categorías anteriores. | Una hoja de cálculo. |

## Cosas que conviene notar

- **La lista no es exhaustiva.** Si una herramienta ayuda a la prueba pero no encaja en las ocho primeras filas, entra en la novena.
- **Una hoja de cálculo también cuenta.** El syllabus la menciona como ejemplo de herramienta de prueba en ese contexto.
- **La categoría dice para qué sirve, no cómo se llama.** Cuando corres tu suite con Playwright, estás usando una herramienta de ejecución de prueba. En este objetivo lo que importa es la función: qué actividad apoya cada tipo.
- **Ya conoces parte de esto.** En la [lección 1 del módulo 1](/docs/istqb/m1-01-que-es-el-testing) viste que la prueba estática no ejecuta nada. Por eso las herramientas de prueba estática sirven para revisar el código sin correrlo.

## Cómo clasificar herramientas que ya conoces

| Herramienta (ejemplo) | Qué hace en tu día a día | Categoría |
|-----------------------|--------------------------|-----------|
| Playwright | Ejecuta la suite y genera el reporte. | Ejecución de prueba y cobertura |
| ESLint | Revisa el código sin ejecutarlo. | Prueba estática |
| GitHub Actions | Corre la suite en cada pull request. | DevOps |
| TestRail | Guarda los casos de prueba y su estado. | Gestión de prueba |
| Docker | Ejecuta las pruebas en un entorno igual para todo el equipo. | Escalabilidad y estandarización |
| Slack | Lleva la conversación sobre un defecto en un canal del equipo. | Colaboración |
| Faker | Genera datos ficticios con el mismo formato cada vez. | Diseño e implementación de prueba |

Algunas herramientas reales cubren más de una categoría. Cuando clasifiques, decide por la función que necesitas explicar.

### Dudas frecuentes al clasificar

- **"¿Playwright es de DevOps porque corre en el pipeline?"** No: Playwright ejecuta las pruebas, y el pipeline (por ejemplo, GitHub Actions) es lo que las dispara en cada cambio. Son dos categorías distintas que trabajan juntas.
- **"¿Una hoja de cálculo es una herramienta de prueba?"** Según el syllabus, sí, en el contexto de la prueba. Por eso aparece en la última fila, como cualquier otra herramienta que ayude a probar.

## Práctica: ¿qué categoría responde a cada necesidad?

Tapa la columna de la derecha e intenta responder antes de leerla.

| Necesidad del equipo | Categoría |
|----------------------|-----------|
| "Queremos que cada pull request dispare la construcción y la suite de forma automática." | DevOps |
| "Queremos saber qué líneas de código no están cubiertas por ninguna prueba." | Ejecución de prueba y cobertura |
| "Necesitamos comprobar cómo responde la aplicación cuando miles de personas entran a la vez." | Prueba no funcional |
| "Queremos detectar código sospechoso en un pull request sin ejecutar nada." | Prueba estática |
| "Hace falta un lugar donde se vean los requisitos, las pruebas, los defectos y la configuración de cada versión." | Gestión de prueba |
| "Dos personas en distintas ciudades necesitan discutir un defecto con capturas y pasos." | Colaboración |

> 🎯 **En el examen:** el objetivo es *explicar* (K2): dada una necesidad, relacionarla con el tipo de herramienta que la facilita y justificar por qué. Practica con la tabla de arriba: clasifica tú cada necesidad y compara después.

> ⚠️ **Cuidado:** que una herramienta ejecute, revise o guarde algo no significa que alguien haya decidido qué vale la pena probar. Esa decisión sigue siendo humana: confiar demasiado en la herramienta e ignorar el pensamiento crítico es uno de los riesgos que verás en la [lección 6.2](/docs/istqb/m6-02-beneficios-y-riesgos-de-automatizar).

**Moraleja:** las herramientas cambian todo el tiempo, pero las categorías del syllabus dan una forma estable de ubicarlas. Si sabes qué actividad apoya cada tipo, sabrás dónde encaja una herramienta nueva antes de aprender a usarla.
