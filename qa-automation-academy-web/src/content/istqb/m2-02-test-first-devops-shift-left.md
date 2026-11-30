# 2. Test-first, DevOps y shift left

> 📖 **Syllabus CTFL v4.0:** secciones 2.1.3 a 2.1.6 · objetivos FL-2.1.3 (K1), FL-2.1.4 (K2), FL-2.1.5 (K2) y FL-2.1.6 (K2)

Las cuatro ideas de esta lección tienen algo en común: adelantan la prueba (*testing*) o la meten en el flujo diario del equipo. Primero, las pruebas se escriben antes que el código. Después, DevOps integra la prueba en la entrega. Luego, el desplazamiento a la izquierda (*shift left*) la lleva a etapas tempranas. Y al final, las retrospectivas (*retrospectives*) sirven para mejorar el proceso.

## Test-first: las pruebas guían el desarrollo

El syllabus describe tres enfoques en los que las pruebas se definen como una forma de dirigir el desarrollo. Son enfoques de prueba primero (*test-first approach*): las pruebas se definen antes de que se escriba el código. Por eso cumplen el principio de la prueba temprana (*early testing*) y siguen el desplazamiento a la izquierda. Además, dan soporte a un modelo de desarrollo iterativo (*iterative development model*).

| Enfoque | Qué lo guía | Cómo funciona, según el syllabus |
|---------|-------------|----------------------------------|
| Desarrollo guiado por pruebas (*test-driven development*, TDD) | Casos de prueba (*test cases*), en lugar de un diseño de software extenso | Primero se escriben las pruebas, luego el código que las satisface, y después se refactorizan pruebas y código. |
| Desarrollo guiado por prueba de aceptación (*acceptance test-driven development*, ATDD) | Criterios de aceptación (*acceptance criteria*), que se usan como parte del diseño del sistema | Las pruebas se escriben antes de la parte de la aplicación que debe satisfacerlas. |
| Desarrollo guiado por el comportamiento (*behavior-driven development*, BDD) | El comportamiento esperado de la aplicación, descrito en un lenguaje natural sencillo | Los casos se escriben en formato *Given/When/Then* (dado, cuando, entonces) y después se traducen a pruebas ejecutables. |

> 💡 **Sobre los términos:** el syllabus usa las siglas TDD, ATDD y BDD. El glosario oficial en español las abrevia de otra forma: DGPP, DGPA y DGC. Conviene reconocer las dos.

Ejemplos en la tienda en línea:

- **TDD:** antes de programar el envío gratis, la desarrolladora escribe las pruebas del cálculo, escribe el código que las satisface y, al final, limpia pruebas y código.
- **ATDD:** el negocio y el equipo acuerdan que el envío es gratis desde $500 inclusive. Ese acuerdo se vuelve criterio de aceptación, y la prueba que lo verifica se escribe antes de desarrollar la función.
- **BDD:** *Dado que el carrito suma $500, cuando el cliente confirma la compra, entonces el envío aparece como gratis.* Esa frase es tanto la especificación como la base de la prueba automatizada.

Estas pruebas no tienen que desecharse después. El syllabus indica que, en los tres enfoques, las pruebas pueden quedar como pruebas automatizadas para cuidar la calidad (*quality*) del código en futuras adaptaciones o refactorizaciones.

> 🎯 **En el examen:** este objetivo es K1, así que debes *recordar* ejemplos de enfoques de prueba primero. Asocia cada uno con lo que lo guía: TDD con casos de prueba, ATDD con criterios de aceptación y BDD con descripciones de comportamiento en *Given/When/Then*.

## DevOps y la prueba

DevOps es un enfoque organizacional que busca sinergia: que desarrollo (incluida la prueba) y operaciones trabajen juntos para lograr objetivos comunes. Requiere un cambio cultural que cierre la brecha entre ambas áreas, tratándolas con el mismo valor. Impulsa la autonomía de los equipos, la retroalimentación rápida, cadenas de herramientas integradas y prácticas técnicas como la integración continua (*continuous integration*, CI) y la entrega continua (*continuous delivery*, CD). A través de un pipeline de entrega (*delivery pipeline*), los equipos construyen, prueban y liberan código de alta calidad más rápido.

Para la prueba, los beneficios y los desafíos se ven así:

| ✅ Beneficios para la prueba | ⚠️ Desafíos |
|------------------------------|-------------|
| Retroalimentación rápida sobre la calidad del código y sobre si un cambio afecta lo que ya funcionaba. | Hay que definir y establecer el pipeline de entrega. |
| La CI empuja el desplazamiento a la izquierda: los desarrolladores envían código con pruebas de componente (*component testing*) y análisis estático (*static analysis*). | Las herramientas de CI/CD hay que introducirlas y mantenerlas. |
| Los procesos automatizados (CI/CD) facilitan entornos de prueba (*test environments*) estables. | La automatización de pruebas (*test automation*) requiere recursos adicionales y puede ser difícil de establecer y mantener. |
| Aumenta la visibilidad de las características no funcionales, como la eficiencia de desempeño (*performance efficiency*) o la fiabilidad (*reliability*). | |
| La automatización del pipeline reduce la necesidad de prueba manual repetitiva. | |
| El riesgo de que un cambio rompa lo que ya funcionaba baja, porque hay un conjunto amplio de pruebas automatizadas. | |

> ⚠️ **Cuidado:** DevOps trae un alto nivel de automatización, pero la prueba manual, sobre todo desde la perspectiva del usuario, sigue siendo necesaria. No la elimines pensando que el pipeline lo cubre todo.

En la tienda, cada *pull request* puede disparar la CI, que corre las pruebas de componente del cálculo de envíos en pocos minutos. Pero si el checkout se ve confuso en un celular, ninguna prueba automatizada lo va a notar por sí sola: alguien tiene que usarlo como lo haría un cliente.

> 🎯 **En el examen:** este objetivo es K2, así que debes *resumir* cómo puede influir DevOps en la prueba. Un buen resumen tiene tres partes: lo que mejora (retroalimentación, automatización y visibilidad), lo que cuesta (el pipeline, las herramientas y mantener la automatización) y lo que no desaparece (la prueba manual desde la perspectiva del usuario).

## Shift left: probar antes, sin dejar de probar después

El principio de la prueba temprana a veces se llama **desplazamiento a la izquierda** (*shift left*), porque es un enfoque en el que la prueba se hace antes en el ciclo de vida del software. En la práctica significa no esperar a que el código esté implementado, o a que los componentes se integren, para empezar a probar. Pero no significa descuidar la prueba que ocurre más tarde.

El syllabus propone cinco prácticas que muestran cómo lograrlo:

| Práctica | Qué aporta | Ejemplo |
|----------|------------|---------|
| Revisar la especificación desde la perspectiva de un probador (*tester*) | Encuentra ambigüedades, omisiones e inconsistencias, que suelen ser defectos (*defects*) potenciales. | Leer "envío gratis en compras mayores a $500" y preguntar si el negocio quiso decir "$500 o más". |
| Escribir los casos de prueba antes del código, y ejecutar el código en un arnés de prueba (*test harness*) mientras se implementa | Que el código se pruebe mientras se escribe. | Los casos del cálculo de impuestos están listos antes de que la función exista. |
| Usar CI y, mejor aún, CD, con pruebas de componente automatizadas que acompañen al código cuando se envía al repositorio | Retroalimentación rápida con cada envío. | Cada commit corre las pruebas de componente del módulo de pedidos. |
| Hacer el análisis estático del código antes de la prueba dinámica (*dynamic testing*), o como parte de un proceso automatizado | Detectar problemas sin ejecutar nada. | El linter marca una variable sin uso antes de correr la suite de Playwright. |
| Empezar la prueba no funcional desde el nivel de componente, cuando sea posible | Las pruebas no funcionales (*non-functional testing*) suelen hacerse tarde, cuando ya hay un sistema completo y un entorno representativo. | Medir el tiempo de respuesta de la función de búsqueda desde su componente, sin esperar a la prueba del sistema completo. |

Implementar shift left puede traer más formación, esfuerzo o coste al principio del proceso. Se espera que ese gasto ahorre esfuerzo o coste más adelante. Por eso es importante que los interesados (*stakeholders*) estén convencidos del concepto.

> 💡 **Sobre los términos:** el glosario oficial traduce *shift left* como **desplazamiento a la izquierda**. En los equipos de Latinoamérica se dice simplemente *shift left*. En el examen en español, reconoce ambos.

> 🎯 **En el examen:** este objetivo es K2, así que debes *explicar* el desplazamiento a la izquierda. Tu explicación tiene dos ideas: probar antes, sin esperar a que el código o la integración estén listos, y no abandonar la prueba tardía. Una opción que diga que shift left reemplaza la prueba tardía es incorrecta.

## Retrospectivas: mejorar el proceso

Una retrospectiva (*retrospective*) es una reunión en la que el equipo revisa cómo trabajó y decide qué cambiar. El syllabus indica que suele hacerse al final de un proyecto o de una iteración, en un hito de liberación, o cuando haga falta. Cuándo se hace y cómo se organiza depende del modelo de ciclo de vida que se siga.

En la reunión participan no solo los probadores, sino también desarrolladores, arquitectos, el *product owner* y los analistas de negocio. Se discuten tres preguntas:

1. ¿Qué funcionó y debe conservarse?
2. ¿Qué no funcionó y podría mejorarse?
3. ¿Cómo incorporar las mejoras y conservar los aciertos en el futuro?

Los resultados deben registrarse y, normalmente, forman parte del informe de compleción de prueba (*test completion report*). El syllabus subraya que las mejoras recomendadas deben tener seguimiento, porque las retrospectivas son clave para la mejora continua.

Para la prueba, el syllabus señala estos beneficios:

- Más **efectividad** (*effectiveness*) y eficiencia de la prueba, por ejemplo aplicando las sugerencias de mejora del proceso.
- Mayor calidad del producto de prueba (*testware*), por ejemplo revisando juntos los procesos de prueba (*test processes*).
- Unión y aprendizaje del equipo, porque hay espacio para plantear problemas y proponer mejoras.
- Mejor calidad de la base de prueba (*test basis*), porque las carencias en el alcance y en la calidad de los requisitos pueden atenderse.
- Mejor cooperación entre desarrollo y prueba, porque la colaboración se revisa y se optimiza con regularidad.

Ejemplo: al cerrar una iteración, el equipo de la tienda nota que los defectos de integración del checkout aparecen demasiado tarde. Propone dos cambios: que los probadores revisen las historias antes de planear, y que la integración del checkout corra en cada merge. En la siguiente retrospectiva revisan si se cumplieron.

> 🎯 **En el examen:** este objetivo es K2, así que debes *explicar* cómo las retrospectivas funcionan como mecanismo de mejora de procesos. Recuerda el ciclo: qué conservar, qué mejorar, cómo incorporar las mejoras, registrar lo acordado y dar seguimiento.

**Moraleja:** test-first, DevOps y shift left apuntan a lo mismo: que la prueba empiece antes y forme parte del flujo diario. La retrospectiva cierra el círculo, porque el equipo revisa cómo trabaja y ajusta la prueba para la siguiente iteración.
