# 1. Fundamentos de la prueba estática

> 📖 **Syllabus CTFL v4.0:** sección 3.1 · objetivos FL-3.1.1 (K1), FL-3.1.2 (K2) y FL-3.1.3 (K2)

Un lunes, antes del sprint, el equipo tiene la historia "Como clienta quiero guardar mi tarjeta para el próximo pedido". Su único criterio dice "el sistema debe ser rápido". Nadie lo cuestiona en la junta y el desarrollo empieza. Dos semanas después, QA descubre que para negocio "rápido" significa menos de dos segundos, y para el equipo significa "que no se caiga".

Nadie ejecutó nada, pero el **defecto** (*defect*) ya estaba en la historia desde el lunes. Encontrarlo antes de programar es el trabajo de la **prueba estática** (*static testing*).

## Sin ejecutar el software

En la **prueba dinámica** (*dynamic testing*) el software se ejecuta. En la prueba estática no hace falta: el código, la especificación de un proceso, la arquitectura del sistema o cualquier otro producto de trabajo (*work product*) se evalúan de dos formas:

| Forma | Quién o qué la hace | Ejemplo en tu equipo |
|-------|---------------------|----------------------|
| **Revisión** (*review*) | Personas, leyendo el producto | Leer las historias antes del sprint y preguntar hasta que cada criterio sea comprobable. |
| **Análisis estático** (*static analysis*) | Una herramienta | Un linter marca una variable que se usa sin haberse declarado. |

Los objetivos de la prueba estática incluyen mejorar la calidad (*quality*), detectar defectos y evaluar características como la legibilidad, la completitud, la corrección, la capacidad de ser probado (*testability*) y la consistencia.

El análisis estático puede identificar problemas antes de la prueba dinámica y, como no necesita casos de prueba (*test cases*), suele requerir menos esfuerzo. Normalmente se usa una herramienta, y con frecuencia se integra en la integración continua (*continuous integration*, CI), que ves en el [Módulo 2](/docs/istqb/m2-00-overview). No se limita a buscar defectos de código: también se usa para evaluar la mantenibilidad y la seguridad. Los correctores ortográficos y las herramientas de legibilidad son otros ejemplos.

Mira cómo se aplica en el día a día. Probadores (*testers*), representantes de negocio (como el Product Owner o el analista de negocio) y desarrolladores trabajan juntos en sesiones de *example mapping*, en la redacción colaborativa de historias de usuario y en el refinamiento del *backlog* del producto. Ahí se busca que las historias cumplan la *Definition of Ready*, que el syllabus menciona en su capítulo 5. Las técnicas de revisión sirven para comprobar que la historia esté completa, se entienda y tenga criterios de aceptación (*acceptance criteria*) comprobables. Con las preguntas correctas, el probador explora, cuestiona y ayuda a mejorar la historia propuesta.

> 💡 **Analogía QA:** el corrector ortográfico de la documentación de tu equipo es análisis estático: revisa el texto sin publicarlo ni ejecutarlo.

## Qué productos de trabajo se pueden examinar

Casi cualquier producto de trabajo puede examinarse con prueba estática. El syllabus da como ejemplos los documentos de especificación de requisitos, el código fuente, los planes de prueba (*test plans*), los casos de prueba, los elementos del *backlog* del producto, los contratos de prueba (*test charters*), la documentación del proyecto, los contratos y los modelos.

Cualquier producto que se pueda leer y entender puede ser objeto de una revisión. El análisis estático necesita algo más: una estructura contra la que comparar, como un modelo, código o texto con sintaxis formal.

No todo es apto. Quedan fuera los productos difíciles de interpretar por personas y que no deben analizarse con herramientas. El syllabus pone como ejemplo un ejecutable de un tercero cuyo código no se puede examinar por razones legales.

## Qué aporta la prueba estática

La prueba estática puede aplicarse tanto a la **verificación** (*verification*) como a la **validación** (*validation*); si necesitas repasar la diferencia, está en [¿Qué es el testing?](/docs/istqb/m1-01-que-es-el-testing). Su valor se ve en varios frentes:

- **Defectos en las fases más tempranas del ciclo de vida.** Así se cumple el principio de la prueba temprana (*early testing*), que ves en los [siete principios](/docs/istqb/m1-03-siete-principios).
- **Defectos que la prueba dinámica no ve.** Por ejemplo, código inalcanzable, patrones de diseño que no se implementaron como se quería o defectos en productos que no se pueden ejecutar.
- **Confianza y entendimiento compartido.** Al verificar los requisitos documentados, los interesados (*stakeholders*) confirman que describen lo que de verdad necesitan. Hacerlo temprano crea un entendimiento común y mejora la comunicación. Por eso el syllabus recomienda involucrar a una gran variedad de interesados.
- **Menos costo total.** Las revisiones cuestan, pero el costo total del proyecto suele ser mucho menor que sin revisiones, porque se gasta menos tiempo y esfuerzo corrigiendo defectos después.
- **Menos esfuerzo en ciertos defectos de código.** Algunos se detectan con análisis estático de forma más eficiente que con prueba dinámica. Eso suele traducirse en menos defectos de código y en menos esfuerzo de desarrollo en total.

> 💡 **Analogía QA:** en un *pull request*, una función que ningún flujo llama puede ser código inalcanzable. Nadie la ejecutó y aun así la revisión la detecta. Una prueba dinámica no la encontraría, porque ningún test llega hasta ella.

## Prueba estática frente a prueba dinámica

Son complementarias. Tienen objetivos parecidos, como apoyar la detección de defectos en los productos de trabajo, pero se diferencian en varios puntos:

| Aspecto | Prueba estática (*static testing*) | Prueba dinámica (*dynamic testing*) |
|---------|------------------------------------|-------------------------------------|
| ¿Se ejecuta el software? | No | Sí |
| ¿Cómo llega al defecto? | Lo encuentra directamente | Provoca fallos (*failures*) y, con un análisis posterior, se determina el defecto |
| ¿Qué productos examina? | También los no ejecutables, como requisitos o diseños | Solo los ejecutables |
| Caminos poco ejecutados | Puede detectar defectos en ellos con más facilidad | Suelen ser difíciles de alcanzar |
| Características de calidad (*quality characteristics*) que mide | Las que no dependen de ejecutar código, como la mantenibilidad (*maintainability*) | Las que dependen de ejecutarlo, como la eficiencia de desempeño (*performance efficiency*) |

Algunos defectos solo los encuentra una de las dos. Según el syllabus, son más fáciles o más baratos de encontrar con prueba estática:

- en los requisitos: inconsistencias, ambigüedades, contradicciones, omisiones, inexactitudes y duplicaciones;
- en el diseño: estructuras de base de datos ineficientes o mala modularización;
- en el código: variables con valores no definidos, variables sin declarar, código inalcanzable o duplicado, y complejidad excesiva;
- en los estándares: nombres que no siguen la convención de codificación;
- en las interfaces: parámetros con distinto número, tipo u orden;
- en la seguridad: ciertas vulnerabilidades, como los desbordamientos de búfer;
- en la cobertura (*coverage*) de la base de prueba (*test basis*): por ejemplo, falta una prueba para un criterio de aceptación.

> 💡 **Analogía QA:** en una tienda en línea, una historia dice "envío gratis desde $500" y otra, de la campaña de fin de año, dice "envío gratis desde $400". Ninguna se ejecutó, pero en la revisión la contradicción salta a la vista. Con prueba dinámica, en cambio, habría que ejecutar el flujo para ver si algo falla, y luego rastrear el requisito que lo causó.

### Practica: ¿estática o dinámica?

Tapa la columna de la derecha e intenta responder antes de leerla.

| Situación | ¿Estática o dinámica? |
|-----------|:--------------:|
| La historia de usuario no dice qué pasa si el carrito está vacío al pagar. | Estática |
| El checkout falla solo cuando el usuario aplica un cupón vencido y tiene dos tarjetas guardadas. | Dinámica |
| Un corrector ortográfico marca una palabra mal escrita en la política de devoluciones. | Estática |
| Medimos el tiempo de respuesta del buscador con 500 usuarios simultáneos. | Dinámica |
| El plan de prueba no tiene ningún caso para el criterio de aceptación de pagos. | Estática |

> 🎯 **En el examen:** esta lección tiene tres objetivos: reconocer tipos de productos de trabajo (K1), explicar el valor de la prueba estática (K2) y comparar la prueba estática con la dinámica (K2). Para comparar, quédate con la pareja clave: la estática **encuentra** el defecto directamente; la dinámica **provoca fallos** y el defecto se deduce después.

> 💡 **Tip:** la prueba estática es la familia; el análisis estático es una de sus dos formas, la que usa una herramienta. Una revisión también es prueba estática, aunque no use ninguna herramienta.

**Moraleja:** la prueba estática examina productos de trabajo sin ejecutar nada. Encuentra defectos temprano, incluidos algunos que la prueba dinámica no puede ver, y complementa a la prueba dinámica en lugar de reemplazarla.
