# Reto - Módulo 2: Testing a lo largo del SDLC

Objetivo: comprobar que dominas el capítulo 2 del syllabus con 10 preguntas de opción múltiple al estilo del examen CTFL.

> 💡 **Cómo usar este reto:** contesta las 10 preguntas sin consultar las lecciones y anota tus respuestas. Después compáralas con la sección **Respuestas explicadas**, al final de la página. Cada pregunta tiene una sola opción correcta.

> ⚠️ **Importante:** son preguntas originales de práctica, escritas para esta guía. No son preguntas reales del examen.

En el examen real, este capítulo aporta 6 de las 40 preguntas, y se aprueba con el 65 %. Aquí la meta equivalente es **7 aciertos de 10**.

---

## Pregunta 2.1 — Impacto del SDLC en la prueba (K2)

Un equipo trabaja con un modelo de desarrollo secuencial y está en las fases iniciales del proyecto. ¿Qué afirmación describe mejor el papel típico de los probadores en esas fases?

- **a)** Ejecutan la prueba dinámica del código, porque el código ejecutable ya existe en las fases iniciales.
- **b)** Participan en las revisiones de requisitos y en el análisis y el diseño de la prueba.
- **c)** No intervienen hasta que el sistema está completo, para no interferir con el desarrollo.
- **d)** Diseñan únicamente pruebas de regresión, porque todavía no hay código nuevo.

---

## Pregunta 2.2 — Buenas prácticas de prueba (K1)

¿Cuál de las siguientes es una buena práctica de prueba que aplica a cualquier modelo de ciclo de vida de desarrollo?

- **a)** Concentrar toda la prueba en la fase final, para no distraer a los desarrolladores durante la implementación.
- **b)** Usar un único nivel de prueba para todo el sistema, de forma que se eviten redundancias.
- **c)** Limitar la participación de los probadores a la ejecución de pruebas, sin revisar productos de trabajo.
- **d)** Asociar a cada actividad de desarrollo una actividad de prueba correspondiente.

---

## Pregunta 2.3 — Enfoques de prueba primero (K1)

¿Cuál de las siguientes afirmaciones describe correctamente un enfoque de prueba primero?

- **a)** En TDD se escriben primero las pruebas, después el código que las satisface, y luego se refactorizan pruebas y código.
- **b)** En BDD las pruebas se escriben después del código, porque el comportamiento solo se puede describir cuando el software está terminado.
- **c)** En ATDD las pruebas se derivan de los resultados reales de la última liberación.
- **d)** Estos enfoques solo son compatibles con modelos de desarrollo secuenciales.

---

## Pregunta 2.4 — DevOps y la prueba (K2)

¿Cuál de las siguientes afirmaciones resume mejor cómo puede influir DevOps en la prueba?

- **a)** Elimina la necesidad de prueba manual, porque toda la prueba queda automatizada en el pipeline.
- **b)** Separa a los equipos de desarrollo y de operaciones, para que la prueba quede en manos de un tercero.
- **c)** Reúne a desarrollo, prueba y operaciones para lograr objetivos comunes, y favorece la retroalimentación rápida y la automatización a través de un pipeline de entrega.
- **d)** Hace innecesario el control de calidad, porque el pipeline garantiza que el software funciona.

---

## Pregunta 2.5 — Desplazamiento a la izquierda (K2)

Un equipo de la tienda en línea quiere aplicar desplazamiento a la izquierda (*shift left*). ¿Cuál de las siguientes acciones es un ejemplo de esta práctica, según el syllabus?

- **a)** Revisar la especificación desde la perspectiva de un probador, para detectar ambigüedades, omisiones e inconsistencias cuanto antes.
- **b)** Esperar a que todos los componentes estén integrados para empezar la prueba de sistema.
- **c)** Dejar las pruebas no funcionales para la fase final, cuando el entorno esté listo.
- **d)** Eliminar la prueba tardía, para que toda la prueba ocurra al principio.

---

## Pregunta 2.6 — Retrospectivas (K2)

¿Cómo puede usarse una retrospectiva como mecanismo de mejora de procesos?

- **a)** Como reunión en la que solo el equipo de prueba evalúa el trabajo de los desarrolladores, para asignar responsabilidades.
- **b)** Como espacio en el que los participantes discuten qué funcionó y debe conservarse, qué no funcionó y podría mejorar, y cómo incorporar las mejoras.
- **c)** Solo al cerrar el proyecto, porque es el único momento en que pueden registrarse lecciones.
- **d)** Como sustituto del informe de compleción de prueba, que deja de ser necesario cuando hay retrospectivas.

---

## Pregunta 2.7 — Niveles de prueba (K2)

Un equipo verifica la conexión entre el sistema de la tienda en línea y el proveedor externo de pagos, incluidos los mensajes que intercambian. ¿Qué nivel de prueba corresponde a esta actividad?

- **a)** Prueba de componente.
- **b)** Prueba de integración de componentes.
- **c)** Prueba de aceptación.
- **d)** Prueba de integración de sistemas.

---

## Pregunta 2.8 — Tipos de prueba (K2)

¿Cuál de las siguientes afirmaciones sobre los tipos de prueba es correcta?

- **a)** La prueba funcional evalúa qué tan bien se comporta el sistema, por ejemplo su tiempo de respuesta.
- **b)** La prueba de caja negra deriva sus casos de la estructura interna del código.
- **c)** La prueba de caja blanca deriva sus casos de la implementación o de la estructura interna (código, arquitectura, flujos de trabajo y de datos), y busca cubrir esa estructura hasta un nivel aceptable.
- **d)** La prueba no funcional comprueba que las funciones hacen lo que deben, sin evaluar atributos como la fiabilidad.

---

## Pregunta 2.9 — Confirmación y regresión (K2)

El equipo de la tienda corrigió el cálculo del envío, que cobraba envío a compras de $500 exactas cuando debían tenerlo gratis. Después ejecutó el caso del carrito de $500, que ahora pasa, y también los casos del carrito de $499, del cálculo de impuestos y del pago. ¿Qué afirmación es correcta?

- **a)** El caso del carrito de $500 es prueba de regresión, y los demás casos son prueba de confirmación.
- **b)** El caso del carrito de $500 es prueba de confirmación, y los demás casos son prueba de regresión.
- **c)** Ambos grupos son prueba de confirmación, porque los dos ocurren después de un cambio.
- **d)** Ambos grupos son prueba de regresión, porque los dos ocurren después de un cambio.

---

## Pregunta 2.10 — Prueba de mantenimiento (K2)

Una tienda en línea migra sus pedidos del sistema antiguo al sistema nuevo, y los datos deben convertirse al formato del nuevo sistema. Según el syllabus, ¿qué debe incluir la prueba de mantenimiento de esta migración?

- **a)** Pruebas del nuevo entorno y del software modificado, y pruebas de la conversión de los datos migrados.
- **b)** Solo pruebas de las funciones nuevas que se incluyen en la migración, porque el resto del sistema no cambió.
- **c)** Únicamente pruebas del archivado de datos, porque es el único disparador que exige probar la recuperación.
- **d)** Ninguna prueba, porque una migración no es mantenimiento al no modificar el software.

---

## ✅ Respuestas explicadas

| Pregunta | 2.1 | 2.2 | 2.3 | 2.4 | 2.5 |
|----------|:---:|:---:|:---:|:---:|:---:|
| **Respuesta** | b | d | a | c | a |

| Pregunta | 2.6 | 2.7 | 2.8 | 2.9 | 2.10 |
|----------|:---:|:---:|:---:|:---:|:----:|
| **Respuesta** | b | d | c | b | a |

### 2.1 — Respuesta: b

En las fases iniciales de un modelo secuencial, los probadores participan en revisiones de requisitos, en el análisis de prueba y en el diseño de prueba. El código ejecutable suele aparecer en fases posteriores.

- **a)** Es lo contrario: en las fases iniciales el código ejecutable normalmente todavía no existe, por eso la prueba dinámica no suele empezar pronto.
- **c)** Contradice la idea de prueba temprana: en modelos secuenciales los probadores participan desde las fases iniciales.
- **d)** El syllabus no limita a los probadores a las pruebas de regresión en esas fases.

Repasa: [El SDLC y su impacto en la prueba](/docs/istqb/m2-01-sdlc-y-prueba)

### 2.2 — Respuesta: d

Asociar una actividad de prueba a cada actividad de desarrollo hace que todas queden sujetas a control de la calidad. Es una buena práctica que aplica a cualquier modelo.

- **a)** Va en contra del principio de la prueba temprana: el análisis y el diseño de prueba de un nivel empiezan en la fase de desarrollo correspondiente.
- **b)** Los niveles de prueba tienen objetivos específicos y distintos, y eso permite que la prueba sea completa sin repetirse.
- **c)** El syllabus indica que los probadores revisan los productos de trabajo en cuanto hay borradores disponibles.

Repasa: [El SDLC y su impacto en la prueba](/docs/istqb/m2-01-sdlc-y-prueba)

### 2.3 — Respuesta: a

En TDD, las pruebas se escriben primero, luego el código que las satisface, y al final se refactorizan pruebas y código.

- **b)** En BDD las pruebas se definen antes del código, no después. El comportamiento se expresa en lenguaje natural sencillo y luego se traduce a pruebas ejecutables.
- **c)** En ATDD las pruebas se derivan de los criterios de aceptación, no de la última liberación.
- **d)** El syllabus indica que estos enfoques dan soporte a un modelo de desarrollo iterativo.

Repasa: [Test-first, DevOps y shift left](/docs/istqb/m2-02-test-first-devops-shift-left)

### 2.4 — Respuesta: c

DevOps busca que desarrollo, prueba y operaciones trabajen juntos. La retroalimentación rápida y la automatización a través del pipeline son beneficios para la prueba.

- **a)** DevOps trae un alto nivel de automatización, pero la prueba manual, sobre todo desde la perspectiva del usuario, sigue siendo necesaria.
- **b)** Es lo contrario: DevOps busca cerrar la brecha entre desarrollo, prueba y operaciones, y trata sus funciones con el mismo valor.
- **d)** El syllabus no dice que DevOps garantice nada. Sus propios desafíos (definir el pipeline, mantener las herramientas y la automatización) muestran que hay trabajo que hacer.

Repasa: [Test-first, DevOps y shift left](/docs/istqb/m2-02-test-first-devops-shift-left)

### 2.5 — Respuesta: a

Revisar la especificación desde la perspectiva de un probador es una práctica de desplazamiento a la izquierda. Suele encontrar ambigüedades, omisiones e inconsistencias, que son defectos potenciales.

- **b)** Shift left sugiere probar antes, sin esperar a que todo esté integrado. Esperar es justo lo que se quiere evitar.
- **c)** El syllabus sugiere empezar la prueba no funcional desde el nivel de prueba de componente, cuando sea posible.
- **d)** Shift left no significa descuidar la prueba que ocurre más tarde en el ciclo de vida.

Repasa: [Test-first, DevOps y shift left](/docs/istqb/m2-02-test-first-devops-shift-left)

### 2.6 — Respuesta: b

La retrospectiva reúne a los participantes, no solo a los probadores, para analizar qué conservar, qué mejorar y cómo incorporar las mejoras.

- **a)** Participan desarrolladores, arquitectos, *product owner* y analistas de negocio. El propósito es la mejora del proceso.
- **c)** Se realiza al final de un proyecto o de una iteración, en hitos de liberación, o cuando haga falta. No solo al cerrar el proyecto.
- **d)** Sus resultados normalmente forman parte del informe de compleción de prueba. No lo sustituyen.

Repasa: [Test-first, DevOps y shift left](/docs/istqb/m2-02-test-first-devops-shift-left)

### 2.7 — Respuesta: d

La conexión entre el sistema de la tienda y un servicio externo es una interfaz entre sistemas y servicios externos. Eso es la prueba de integración de sistemas.

- **a)** La prueba de componente se concentra en componentes individuales, probados de forma aislada.
- **b)** La prueba de integración de componentes se concentra en las interacciones entre componentes. Aquí el otro extremo es un proveedor externo, no un componente del sistema.
- **c)** La prueba de aceptación se enfoca en la validación y en demostrar que el sistema cubre las necesidades de negocio del usuario.

Repasa: [Niveles de prueba](/docs/istqb/m2-03-niveles-de-prueba)

### 2.8 — Respuesta: c

La prueba de caja blanca deriva sus casos de la estructura interna (código, arquitectura, flujos de trabajo y de datos) y busca cubrir esa estructura hasta un nivel aceptable.

- **a)** Está invertido: la prueba funcional evalúa qué funciones debe realizar el sistema; la no funcional evalúa qué tan bien se comporta.
- **b)** La prueba de caja negra se basa en la especificación, no en la estructura interna.
- **d)** La prueba no funcional sí evalúa atributos distintos de las características funcionales, como la fiabilidad.

Repasa: [Tipos de prueba, confirmación y regresión](/docs/istqb/m2-04-tipos-de-prueba)

### 2.9 — Respuesta: b

El caso que había fallado por el defecto se ejecuta para confirmar que el defecto se corrigió: eso es prueba de confirmación. Los demás casos comprueban que el cambio no causó consecuencias adversas en otras partes: eso es prueba de regresión.

- **a)** Está invertido: la confirmación verifica el defecto original, y la regresión verifica las partes que no se modificaron.
- **c)** No todo lo que ocurre después de un cambio es confirmación. La diferencia está en el propósito.
- **d)** El caso que falló por el defecto no es de regresión: su propósito es confirmar la corrección.

Repasa: [Tipos de prueba, confirmación y regresión](/docs/istqb/m2-04-tipos-de-prueba)

### 2.10 — Respuesta: a

La migración es un disparador de la prueba de mantenimiento. El syllabus indica que puede requerir pruebas del nuevo entorno y del software modificado, y pruebas de conversión de datos cuando se migran datos de otra aplicación.

- **b)** La prueba de mantenimiento también revisa posibles regresiones en las partes que no cambiaron, que suelen ser la mayor parte del sistema.
- **c)** El archivado de datos corresponde al retiro del sistema, no a una migración.
- **d)** El syllabus incluye las actualizaciones y migraciones del entorno operativo como disparadores de mantenimiento.

Repasa: [Prueba de mantenimiento](/docs/istqb/m2-05-prueba-de-mantenimiento)

---

## ✅ Checklist de salida del Módulo 2

- [ ] Acerté al menos 7 de las 10 preguntas, y entiendo por qué fallé las demás.
- [ ] Puedo explicar cómo cambia la prueba según el modelo de ciclo de vida: secuencial, iterativo e incremental, y ágil.
- [ ] Sé nombrar buenas prácticas de prueba que aplican a cualquier SDLC.
- [ ] Puedo describir TDD, ATDD y BDD, y distinguir qué guía a cada uno.
- [ ] Puedo explicar DevOps, el desplazamiento a la izquierda y el papel de las retrospectivas en la mejora del proceso.
- [ ] Sé distinguir los cinco niveles de prueba con sus atributos.
- [ ] Distingo los cuatro tipos de prueba del syllabus, y conozco las ocho características no funcionales de la clasificación ISO/IEC 25010.
- [ ] Sé distinguir la prueba de confirmación de la prueba de regresión.
- [ ] Puedo resumir la prueba de mantenimiento y sus disparadores: modificaciones, actualizaciones o migraciones del entorno, y retiro.

Si marcaste todo ✅, pasa al [Módulo 3: Testing estático](/docs/istqb/m3-00-overview).
