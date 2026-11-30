# 5. Técnicas basadas en la experiencia

> 📖 **Syllabus CTFL v4.0:** sección 4.4 · objetivos FL-4.4.1 (K2), FL-4.4.2 (K2) y FL-4.4.3 (K2)

Las técnicas de las lecciones 2, 3 y 4 se apoyan en la especificación o en el código. Estas se apoyan en lo que sabe el probador (*tester*). El syllabus indica que su **efectividad** (*effectiveness*) depende mucho de la habilidad del probador, y que pueden encontrar defectos (*defects*) que las técnicas de caja negra y de caja blanca dejan pasar.

| Técnica | Se apoya en | Resultado |
|---------|-------------|-----------|
| Predicción de errores (*error guessing*) | Lo que ha fallado antes, los errores típicos de los desarrolladores y los fallos (*failures*) de aplicaciones parecidas | Casos dirigidos a los errores anticipados |
| Prueba exploratoria (*exploratory testing*) | El conocimiento del probador mientras explora el objeto de prueba (*test object*) | Pruebas diseñadas y ejecutadas al mismo tiempo |
| Prueba basada en lista de comprobación (*checklist-based testing*) | Una lista de elementos que hay que revisar | Casos que cubren las condiciones de la lista |

## Predicción de errores (*error guessing*)

Es una técnica para anticipar la aparición de **errores** (*error*), defectos y fallos (*failures*) a partir del conocimiento del probador. Ese conocimiento incluye:

- cómo ha funcionado la aplicación en el pasado,
- qué tipos de error tienden a cometer los desarrolladores y qué defectos producen,
- qué tipos de fallo han ocurrido en aplicaciones parecidas.

En general, los errores, defectos y fallos pueden estar relacionados con la entrada, la salida, la lógica, el cálculo, las interfaces o los datos. Estos son ejemplos en la tienda:

| Categoría | Ejemplo en la tienda |
|-----------|----------------------|
| Entrada | Un cupón válido con espacios al final se rechaza. Falta un parámetro |
| Salida | El total se muestra con decimales de más |
| Lógica | Falta un caso, o el operador está mal: `>` donde debía ser `>=` en el umbral de envío gratis |
| Cálculo | El descuento se aplica sobre el total con envío en lugar de sobre el subtotal |
| Interfaces | El servicio de pagos recibe el monto en centavos y espera pesos |
| Datos | El contador de intentos fallidos no se reinicia tras un inicio de sesión correcto |

**Ataques de defecto** (*fault attacks*). Son una forma de aplicar la predicción de errores. Creas, o consigues, una lista de posibles errores, defectos y fallos, y diseñas pruebas para identificar los defectos asociados, exponerlos o provocar los fallos. La lista sale de tu experiencia, de datos de defectos y fallos, o del conocimiento común sobre por qué falla el software.

> 💡 **Analogía QA:** para el bloqueo de cuenta tras tres intentos fallidos de inicio de sesión, una lista de ataques de defecto podría incluir: ¿el contador se reinicia al entrar bien?, ¿el bloqueo se aplica también si cambio de navegador?, ¿el mensaje revela si el usuario existe?, ¿el bloqueo expira o solo lo quita soporte?

> ⚠️ **Cuidado:** la predicción de errores depende de quién la hace. Dos probadores anticipan cosas distintas. Por eso el syllabus la considera complementaria a las otras técnicas, no un sustituto.

## Prueba exploratoria (*exploratory testing*)

En la prueba exploratoria, las pruebas se diseñan, se ejecutan y se evalúan **al mismo tiempo** que el probador aprende sobre el objeto de prueba. Sirve para:

- aprender más sobre el objeto de prueba,
- explorarlo más a fondo con pruebas enfocadas,
- crear pruebas para las áreas que aún no se han probado.

**Prueba basada en sesiones** (*session-based testing*). La exploración se organiza en sesiones:

- Cada sesión tiene un tiempo fijo, una caja de tiempo (*time box*).
- Un **contrato de prueba** (*test charter*) con los objetivos de prueba (*test objectives*) guía la sesión.
- Los objetivos pueden tratarse como condiciones de prueba (*test conditions*) de alto nivel. Los elementos de cobertura (*coverage items*) se identifican y se ejercitan durante la sesión.
- Al terminar, hay una reunión posterior con los interesados que discuten los resultados.
- Las **hojas de sesión de prueba** (*test session sheets*) documentan los pasos seguidos y los descubrimientos.

> 💡 **Ejemplo de contrato:** "Explorar el cálculo del total del carrito combinando cupones y cambios de cantidad, para descubrir totales inconsistentes. Tiempo: 60 minutos."

| Hora | Acción | Descubrimiento |
|------|--------|----------------|
| 0:10 | Aplicar un cupón de 10 % y luego bajar la cantidad de 3 a 1 | El descuento se mantiene, pero el total de la línea no se recalcula |
| 0:25 | Quitar el cupón con el carrito ya descontado | Aparece un total negativo: no hay un mínimo de cobro |

La prueba exploratoria es útil cuando hay pocas especificaciones o especificaciones inadecuadas, cuando hay mucha presión de tiempo, y para complementar técnicas más formales. También puede incorporar otras técnicas, como la [partición de equivalencia (*equivalence partitioning*)](/docs/istqb/m4-02-particion-y-valores-frontera) durante la sesión.

Su efectividad crece con la experiencia del probador, su conocimiento del dominio y sus habilidades analíticas, su curiosidad y su creatividad (ver las [habilidades esenciales](/docs/istqb/m1-05-habilidades-y-buenas-practicas) de M1).

> ⚠️ **Cuidado:** "exploratoria" no significa "sin plan". El contrato de prueba existe justamente para guiar la sesión.

## Prueba basada en lista de comprobación (*checklist-based testing*)

El probador diseña, implementa y ejecuta pruebas para cubrir las **condiciones de prueba** (*test conditions*) que vienen de una **lista de comprobación** (*checklist*). Las listas se construyen a partir de la experiencia, de lo que es importante para el usuario o de la comprensión de por qué y cómo falla el software.

Según el syllabus, una lista **no debe** incluir:

1. elementos que se puedan comprobar automáticamente,
2. elementos que se adaptan mejor como [criterios de entrada (*entry criteria*)](/docs/istqb/m5-00-overview) o [criterios de salida (*exit criteria*)](/docs/istqb/m5-00-overview),
3. elementos demasiado generales.

Además, los ítems suelen formularse como preguntas, y cada uno debe poder comprobarse por separado y de forma directa. Pueden referirse a requisitos, propiedades de la interfaz, características de calidad (*quality characteristics*) u otras condiciones, y sirven tanto para verificar la funcionalidad como para características no funcionales.

| Ítem | ¿Sirve? | Motivo |
|------|:-------:|--------|
| ¿El checkout funciona? | ❌ | Demasiado general |
| ¿El total suma bien los precios? | ❌ | Se puede comprobar automáticamente |
| ¿Están aprobados los criterios de entrada de la prueba? | ❌ | Pertenece a los criterios de entrada |
| ¿El mensaje de tarjeta rechazada se entiende sin ayuda? | ✅ | Pregunta concreta y comprobable de forma directa |

**Mantenimiento.** Algunas entradas pierden efectividad con el tiempo, porque los desarrolladores aprenden a evitar esos errores. Por eso la lista se actualiza a partir del análisis de defectos, y se añaden ítems cuando aparecen defectos de severidad alta. Eso sí: la lista no debe crecer tanto que se vuelva inmanejable.

**Consistencia.** Sin casos detallados, la lista da pautas y cierta consistencia. Si la lista es de alto nivel, hay más variabilidad en lo que el probador hace: puede dar más **cobertura** (*coverage*), pero menos repetibilidad.

> 🎯 **En el examen:** los tres objetivos piden **explicar** (K2). Para la predicción de errores, explica qué la alimenta (experiencia, historial, errores típicos) y qué la concreta (categorías y ataques de defecto). Para la exploratoria, explica cómo se diseña y ejecuta a la vez, y qué guía la sesión. Para la lista, explica qué ítems no deben incluirse y por qué.

**Moraleja:** predecir errores, explorar con un objetivo y revisar con una lista son formas de aprovechar lo que sabes. Ninguna reemplaza a las técnicas formales; todas las complementan.
