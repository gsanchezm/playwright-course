# Reto - Módulo 1: Fundamentos del testing

Objetivo: comprobar que dominas el capítulo 1 del syllabus con 12 preguntas de opción múltiple al estilo del examen CTFL.

> 💡 **Cómo usar este reto:** contesta las 12 preguntas sin consultar las lecciones y anota tus respuestas. Después compáralas con la sección **Respuestas explicadas**, al final de la página. Cada pregunta tiene una sola opción correcta.

> ⚠️ **Importante:** son preguntas originales de práctica, escritas para este curso. No son preguntas reales del examen.

En el examen real, este capítulo aporta 8 de las 40 preguntas, y se aprueba con el 65 %. Aquí la meta equivalente es **8 aciertos de 12**.

---

## Pregunta 1.1 — Objetivos de prueba (K1)

¿Cuál de las siguientes opciones es un objetivo de prueba típico?

- **a)** Demostrar que el objeto de prueba no contiene defectos.
- **b)** Corregir los defectos que provocan los fallos observados.
- **c)** Proporcionar información a los interesados para que tomen decisiones fundamentadas.
- **d)** Garantizar que el equipo siga correctamente el proceso de desarrollo.

---

## Pregunta 1.2 — Prueba y depuración (K2)

Un test automatizado del flujo de checkout falla. ¿Cuál de las siguientes actividades es prueba y **no** depuración?

- **a)** Reproducir el fallo en el entorno local para aislarlo.
- **b)** Localizar en el código la condición incorrecta que origina el fallo.
- **c)** Modificar el código para eliminar el defecto.
- **d)** Volver a ejecutar el caso que falló para comprobar que la corrección resolvió el problema.

---

## Pregunta 1.3 — Por qué es necesaria la prueba (K2)

¿Cuál de las siguientes situaciones es un ejemplo de cómo la prueba contribuye al éxito de un proyecto?

- **a)** Los resultados de la prueba de sistema se usan para decidir si el producto puede liberarse.
- **b)** La prueba mejora directamente el código, porque elimina los defectos que encuentra.
- **c)** La prueba garantiza que los usuarios quedarán satisfechos si se cumplen todos los requisitos.
- **d)** La prueba hace innecesario definir y mejorar los procesos de desarrollo.

---

## Pregunta 1.4 — Prueba y aseguramiento de la calidad (K1)

¿Qué afirmación describe correctamente la relación entre la prueba y el aseguramiento de la calidad (QA)?

- **a)** Son dos nombres para la misma actividad.
- **b)** La prueba es un enfoque preventivo orientado al proceso; QA es un enfoque correctivo orientado al producto.
- **c)** La prueba es una forma de control de la calidad orientada al producto; QA es un enfoque preventivo orientado al proceso.
- **d)** QA es responsabilidad exclusiva del equipo de prueba.

---

## Pregunta 1.5 — Error, defecto, fallo y causa raíz (K2)

Con prisa por cerrar el sprint, un analista escribe en una historia de usuario que el descuento aplica a "mayores de 60 años", cuando el negocio había pedido "60 años o más". El desarrollador implementa `edad > 60`. En producción, una clienta de exactamente 60 años no recibe el descuento.

¿Qué opción clasifica correctamente la situación?

- **a)** La presión de tiempo es la causa raíz; la equivocación del analista es el error; la condición `edad > 60` es un defecto; el descuento no aplicado es el fallo.
- **b)** La presión de tiempo es el error; la historia mal redactada es la causa raíz; la condición `edad > 60` es el fallo; el descuento no aplicado es el defecto.
- **c)** La equivocación del analista es el defecto; la condición `edad > 60` es el error; el descuento no aplicado es el fallo; no hay causa raíz.
- **d)** La presión de tiempo es el fallo; la equivocación del analista es la causa raíz; la condición `edad > 60` es el defecto; el descuento no aplicado es el error.

---

## Pregunta 1.6 — Principios de la prueba (K2)

Un equipo ejecuta la misma suite de regresión manual, sin cambios, desde hace dos años. La suite pasa siempre, pero los usuarios siguen reportando fallos en producción. ¿Qué principio explica mejor la situación?

- **a)** La prueba exhaustiva es imposible.
- **b)** Las pruebas se desgastan.
- **c)** Los defectos se agrupan.
- **d)** La prueba temprana ahorra tiempo y dinero.

---

## Pregunta 1.7 — Principios de la prueba (K2)

Un equipo verificó todos los requisitos especificados y corrigió todos los defectos encontrados. Tras el lanzamiento, los usuarios abandonan la aplicación porque el flujo de compra les resulta más lento y confuso que el de la competencia. ¿Qué principio ilustra este caso?

- **a)** La prueba muestra la presencia de defectos, no su ausencia.
- **b)** La prueba depende del contexto.
- **c)** Los defectos se agrupan.
- **d)** La falacia de la ausencia de defectos.

---

## Pregunta 1.8 — Actividades de prueba (K2)

¿En qué actividad del proceso de prueba se identifican las condiciones de prueba a partir de la base de prueba y se priorizan según el riesgo?

- **a)** Planificación de prueba.
- **b)** Análisis de prueba.
- **c)** Diseño de prueba.
- **d)** Implementación de prueba.

---

## Pregunta 1.9 — Testware (K2)

¿Cuál de los siguientes productos de trabajo es resultado de la implementación de prueba?

- **a)** Los contratos de prueba (*test charters*).
- **b)** El registro de riesgos.
- **c)** El calendario de ejecución de prueba.
- **d)** La bitácora de prueba.

---

## Pregunta 1.10 — Trazabilidad (K2)

¿Cuál de los siguientes es un beneficio de mantener la trazabilidad entre la base de prueba y el testware?

- **a)** Elimina la necesidad de elaborar informes del avance de la prueba.
- **b)** Garantiza que los requisitos cubiertos no contienen defectos.
- **c)** Sustituye a la gestión de la configuración del testware.
- **d)** Permite determinar qué casos de prueba se ven afectados cuando cambia un requisito.

---

## Pregunta 1.11 — Roles en la prueba (K2)

En un equipo ágil pequeño, la misma persona define el enfoque de prueba de la iteración y, además, diseña y ejecuta los casos de prueba. Según el syllabus, ¿qué afirmación es correcta?

- **a)** Es incorrecto: el rol de gestión de prueba y el rol de prueba deben recaer en personas distintas.
- **b)** Es válido: una misma persona puede asumir el rol de gestión de prueba y el rol de prueba al mismo tiempo.
- **c)** Solo es válido si esa persona tiene el puesto de jefe de prueba.
- **d)** Es incorrecto: en el desarrollo ágil no existen tareas de gestión de prueba.

---

## Pregunta 1.12 — Independencia de la prueba (K2)

¿Cuál de las siguientes es una desventaja potencial de un alto grado de independencia de la prueba?

- **a)** Los desarrolladores pueden perder el sentido de responsabilidad por la calidad.
- **b)** Los probadores independientes tienden a compartir los mismos sesgos que los autores.
- **c)** Los probadores independientes no pueden cuestionar los supuestos de los interesados.
- **d)** Se reduce la variedad de fallos y defectos que se detectan.

---

## ✅ Respuestas explicadas

| Pregunta | 1.1 | 1.2 | 1.3 | 1.4 | 1.5 | 1.6 |
|----------|:---:|:---:|:---:|:---:|:---:|:---:|
| **Respuesta** | c | d | a | c | a | b |

| Pregunta | 1.7 | 1.8 | 1.9 | 1.10 | 1.11 | 1.12 |
|----------|:---:|:---:|:---:|:----:|:----:|:----:|
| **Respuesta** | d | b | c | d | b | a |

### 1.1 — Respuesta: c

Dar información a los interesados para que decidan con fundamento es uno de los objetivos de prueba típicos.

- **a)** Es imposible: la prueba muestra la presencia de defectos, no su ausencia (principio 1).
- **b)** Corregir defectos es depuración, no prueba.
- **d)** Cuidar que el proceso se siga correctamente es propio del aseguramiento de la calidad.

Repasa: [¿Qué es el testing?](/docs/istqb/m1-01-que-es-el-testing)

### 1.2 — Respuesta: d

Volver a ejecutar el caso que falló es la **prueba de confirmación**, y es una actividad de prueba. Las otras tres opciones son los pasos típicos de la depuración: reproducir el fallo (a), diagnosticar (b) y corregir el defecto (c).

Repasa: [¿Qué es el testing?](/docs/istqb/m1-01-que-es-el-testing)

### 1.3 — Respuesta: a

La prueba permite evaluar directamente la calidad del objeto de prueba, y esas mediciones alimentan decisiones del proyecto como la de liberar.

- **b)** La contribución es **indirecta**: la prueba detecta los defectos, y es la depuración la que los elimina.
- **c)** Cumplir todos los requisitos no garantiza usuarios satisfechos (principio 7).
- **d)** Mejorar los procesos es el terreno del aseguramiento de la calidad, y la prueba no lo sustituye.

Repasa: [¿Por qué es necesario el testing?](/docs/istqb/m1-02-por-que-es-necesario)

### 1.4 — Respuesta: c

La prueba es una forma de control de la calidad: se orienta al producto y es correctiva. QA se orienta al proceso y es preventivo.

- **a)** Se usan como sinónimos en el día a día, pero no son lo mismo.
- **b)** Tiene las definiciones intercambiadas.
- **d)** QA es responsabilidad de todas las personas del proyecto.

Repasa: [¿Por qué es necesario el testing?](/docs/istqb/m1-02-por-que-es-necesario)

### 1.5 — Respuesta: a

La presión de tiempo es la situación que llevó a la equivocación (causa raíz). La equivocación de la persona es el error. La condición incorrecta en el código es un defecto. El comportamiento incorrecto que se observa en producción es el fallo.

Un detalle extra: la historia de usuario mal redactada también es un defecto, porque es un producto de trabajo con una imperfección. El defecto del código se derivó de ese.

Las opciones b, c y d asignan al menos dos de los cuatro términos al eslabón equivocado. Recuerda la regla: el error lo comete una persona, el defecto está en un artefacto y el fallo se observa al ejecutar.

Repasa: [¿Por qué es necesario el testing?](/docs/istqb/m1-02-por-que-es-necesario)

### 1.6 — Respuesta: b

Repetir las mismas pruebas una y otra vez las vuelve cada vez menos efectivas para detectar defectos nuevos. Hace falta modificar las pruebas y los datos de prueba, y escribir pruebas nuevas.

- **a)** Habla de que no se puede probar todo, no de repetir siempre lo mismo.
- **c)** Habla de dónde se concentran los defectos.
- **d)** Habla de cuándo conviene empezar a probar.

Repasa: [Los siete principios de la prueba](/docs/istqb/m1-03-siete-principios)

### 1.7 — Respuesta: d

El equipo verificó, pero no validó. Probar todos los requisitos y corregir todos los defectos encontrados no garantiza un sistema que cubra las necesidades de los usuarios ni que sea mejor que los de la competencia.

- **a)** Trata de que no se puede demostrar que no quedan defectos; aquí el problema no son defectos sin descubrir.
- **b)** Trata de adaptar la forma de probar a cada situación.
- **c)** Trata de la concentración de defectos en pocos componentes.

Repasa: [Los siete principios de la prueba](/docs/istqb/m1-03-siete-principios)

### 1.8 — Respuesta: b

El análisis de prueba responde "¿qué probar?": analiza la base de prueba y define y prioriza las condiciones de prueba.

- **a)** La planificación define los objetivos de prueba y el enfoque.
- **c)** El diseño convierte las condiciones en casos de prueba ("¿cómo probar?").
- **d)** La implementación crea el testware necesario para ejecutar.

Repasa: [Actividades de prueba, testware y roles](/docs/istqb/m1-04-actividades-testware-roles)

### 1.9 — Respuesta: c

En la implementación los procedimientos de prueba se priorizan y se ordenan en un calendario de ejecución de prueba.

- **a)** Los contratos de prueba salen del diseño de prueba.
- **b)** El registro de riesgos sale de la planificación de prueba.
- **d)** La bitácora de prueba sale de la ejecución de prueba.

Repasa: [Actividades de prueba, testware y roles](/docs/istqb/m1-04-actividades-testware-roles)

### 1.10 — Respuesta: d

Una buena trazabilidad permite determinar el impacto de los cambios: si cambia un requisito, sabes qué testware está asociado a él.

- **a)** Al contrario: la trazabilidad hace más comprensibles los informes de avance, no los elimina.
- **b)** La trazabilidad permite evaluar la cobertura, pero cobertura no es lo mismo que ausencia de defectos.
- **c)** La gestión de la configuración sigue siendo necesaria para mantener el testware consistente e íntegro.

Repasa: [Actividades de prueba, testware y roles](/docs/istqb/m1-04-actividades-testware-roles)

### 1.11 — Respuesta: b

Son roles, no puestos: una persona puede asumir los dos al mismo tiempo, y personas distintas pueden asumirlos en momentos distintos.

- **a)** El syllabus no exige separarlos.
- **c)** El rol de gestión de prueba puede desempeñarlo un líder de equipo, un jefe de prueba o un gerente de desarrollo, entre otros.
- **d)** En el desarrollo ágil esas tareas existen; parte de ellas puede asumirlas el propio equipo.

Repasa: [Actividades de prueba, testware y roles](/docs/istqb/m1-04-actividades-testware-roles)

### 1.12 — Respuesta: a

Cuando la prueba recae en un grupo independiente, los desarrolladores pueden sentir que la calidad ya no es asunto suyo.

- **b)** Es al revés: el valor de la independencia viene de que sus sesgos son distintos a los del autor.
- **c)** Es al revés: poder verificar, cuestionar o refutar esos supuestos es uno de sus beneficios.
- **d)** Es al revés: los probadores independientes suelen reconocer tipos de fallos y defectos distintos.

Repasa: [Habilidades esenciales y buenas prácticas](/docs/istqb/m1-05-habilidades-y-buenas-practicas)

---

## ✅ Checklist de salida del Módulo 1

- [ ] Acerté al menos 8 de las 12 preguntas, y entiendo por qué fallé las demás.
- [ ] Puedo nombrar varios objetivos de prueba típicos y explicar por qué cambian con el contexto.
- [ ] Sé distinguir **prueba** de **depuración**, y **verificación** de **validación**.
- [ ] Sé explicar por qué la prueba no es lo mismo que el aseguramiento de la calidad.
- [ ] Ante una historia, identifico cuál es la **causa raíz**, el **error**, el **defecto** y el **fallo**.
- [ ] Puedo explicar los **siete principios** con un ejemplo propio de cada uno.
- [ ] Sé en qué actividad del proceso de prueba se hace cada tarea y qué testware produce.
- [ ] Sé para qué sirve la trazabilidad y qué distingue al rol de gestión de prueba del rol de prueba.
- [ ] Conozco las ventajas del enfoque de equipo completo, y los beneficios y las desventajas de la independencia de la prueba.

Si marcaste todo ✅, pasa al [Módulo 2: Testing a lo largo del SDLC](/docs/istqb/m2-00-overview).
