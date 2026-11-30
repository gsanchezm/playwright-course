# Reto - Módulo 5: Gestión de las actividades de prueba

Objetivo: comprobar que dominas el capítulo 5 del syllabus con 14 preguntas de opción múltiple al estilo del examen CTFL.

> 💡 **Cómo usar este reto:** contesta las 14 preguntas sin consultar las lecciones y anota tus respuestas. Después compáralas con la sección **Respuestas explicadas**, al final de la página. Cada pregunta tiene una sola opción correcta.

> ⚠️ **Importante:** son preguntas originales de práctica, escritas para esta guía. No son preguntas reales del examen.

En el examen real, este capítulo aporta 9 de las 40 preguntas, y se aprueba con el 65 %. Aquí la meta equivalente es **10 aciertos de 14**.

---

## Pregunta 5.1 — Contenido del plan de prueba (K2)

Según el syllabus, ¿cuál de las siguientes opciones forma parte del contenido típico de un plan de prueba?

- **a)** El informe de compleción de prueba, con las desviaciones del plan.
- **b)** Los resultados reales de la última ejecución de la suite de regresión.
- **c)** Los riesgos de producto y de proyecto, registrados en el registro de riesgos.
- **d)** La bitácora de prueba de cada ejecución.

---

## Pregunta 5.2 — Aporte del probador en la planificación (K1)

En la planificación de una iteración, ¿cuál de las siguientes tareas corresponde al probador?

- **a)** Escribir el código de las historias que luego va a probar.
- **b)** Estimar el esfuerzo de prueba de todas las tareas de prueba de la iteración.
- **c)** Entregar el informe de compleción de prueba al inicio de la iteración.
- **d)** Decidir, sin consultar al equipo, cuántas iteraciones tendrá la release.

---

## Pregunta 5.3 — Criterios de entrada y de salida (K2)

¿Cuál de las siguientes afirmaciones compara correctamente los criterios de entrada y los criterios de salida?

- **a)** Los criterios de entrada son las precondiciones para iniciar una actividad; los de salida son lo que debe lograrse para declararla completada.
- **b)** Los criterios de entrada son siempre medidas de exhaustividad, y los de salida son siempre de sí o no.
- **c)** Quedarse sin tiempo o presupuesto nunca puede ser un criterio de salida válido.
- **d)** Ambos se definen una sola vez para todo el proyecto y no cambian de un nivel de prueba a otro.

---

## Pregunta 5.4 — Estimación de tres puntos (K3)

Para la prueba de regresión del módulo de envíos, el equipo da tres estimaciones de esfuerzo, en persona-día: la más optimista es 8, la más probable es 14 y la más pesimista es 26. Aplica la estimación de tres puntos. ¿Cuál es la estimación final (E) y su margen de error (SD)?

- **a)** 16 persona-día, con un error de ±3 persona-día.
- **b)** 14 persona-día, con un error de ±3 persona-día.
- **c)** 15 persona-día, con un error de ±9 persona-día.
- **d)** 15 persona-día, con un error de ±3 persona-día.

---

## Pregunta 5.5 — Priorización basada en el riesgo (K3)

Un equipo tiene tres riesgos de producto, con su probabilidad y su impacto (en una escala de 1 a 10 que define el equipo):

| Riesgo | Probabilidad | Impacto |
|--------|:------------:|:-------:|
| R1 · Cobro omitido al confirmar el pedido | 0.2 | 9 |
| R2 · Impuesto mal calculado en el carrito | 0.5 | 4 |
| R3 · Texto cortado en la ayuda del checkout | 0.8 | 1 |

Cada riesgo tiene un caso de prueba que lo cubre, y uno de los casos depende de otro:

| Caso | Cubre | Depende de |
|------|-------|------------|
| CP-07 | R2 | ninguno |
| CP-10 | R1 | CP-12 (deja el carrito de prueba preparado) |
| CP-12 | R3 | ninguno |

Se aplica la priorización basada en el riesgo. El nivel de riesgo es probabilidad × impacto. En cada paso se ejecuta el caso de mayor nivel de riesgo que ya puede correr, es decir, cuyos prerrequisitos ya se ejecutaron. ¿En qué orden se ejecutan los tres casos?

- **a)** CP-10, CP-07, CP-12
- **b)** CP-07, CP-12, CP-10
- **c)** CP-07, CP-10, CP-12
- **d)** CP-12, CP-07, CP-10

---

## Pregunta 5.6 — La pirámide de prueba (K1)

¿Cuál de las siguientes afirmaciones sobre la pirámide de prueba es correcta?

- **a)** Las pruebas de la capa superior son pequeñas, aisladas y rápidas, por eso se necesitan muchas.
- **b)** El modelo exige exactamente tres capas, llamadas unitarias, de servicio y de interfaz de usuario.
- **c)** Hay más pruebas en la capa superior que en la inferior, porque las de extremo a extremo cubren más.
- **d)** Cuanto más alta es la capa, menor es la granularidad de sus pruebas, menor su aislamiento y mayor su tiempo de ejecución.

---

## Pregunta 5.7 — Cuadrantes de prueba (K2)

¿Cuál de las siguientes opciones ubica correctamente un tipo de prueba en su cuadrante?

- **a)** Las pruebas de componente pertenecen al cuadrante Q1 (orientado a la tecnología, para apoyar al equipo).
- **b)** Las pruebas de usabilidad pertenecen al cuadrante Q4, junto con las pruebas de humo.
- **c)** Las pruebas exploratorias pertenecen al cuadrante Q2, orientado al negocio y a apoyar al equipo.
- **d)** Las pruebas de humo pertenecen al cuadrante Q2, porque se basan en los criterios de aceptación.

---

## Pregunta 5.8 — Nivel de riesgo (K1)

Un riesgo tiene una probabilidad de 0.3 y un impacto de 6 (en la escala del equipo). Según el enfoque cuantitativo, ¿cuál es su nivel de riesgo?

- **a)** 6.3
- **b)** 3.15
- **c)** 1.8
- **d)** 0.05

---

## Pregunta 5.9 — Riesgo de proyecto y riesgo de producto (K2)

¿Cuál de los siguientes es un riesgo de producto?

- **a)** El proveedor de la pasarela de pagos entra en quiebra.
- **b)** El cálculo de impuestos del carrito devuelve montos incorrectos.
- **c)** Una persona del equipo tiene poca experiencia con el módulo de cupones.
- **d)** El alcance del release crece por cambios que llegan a mitad del sprint.

---

## Pregunta 5.10 — Análisis del riesgo de producto (K2)

Un análisis de riesgo de producto calificó como alto el riesgo de error en el cálculo de descuentos. ¿Cuál de las siguientes afirmaciones es correcta?

- **a)** El análisis puede aumentar la profundidad y el alcance de la prueba de ese cálculo: más técnicas de prueba, la cobertura necesaria y más esfuerzo para ese riesgo.
- **b)** El análisis no influye en la prueba: solo sirve para ajustar el calendario del proyecto.
- **c)** La prueba no es una medida válida ante un riesgo de producto; la única respuesta posible es aceptarlo.
- **d)** Los riesgos de producto no tienen nivel: solo se describen, y no se priorizan.

---

## Pregunta 5.11 — Métricas de prueba (K1)

¿Cuál de las siguientes es una métrica de defectos, según el syllabus?

- **a)** Tiempo de respuesta del carrito.
- **b)** Coste de la prueba.
- **c)** Cobertura de requisitos.
- **d)** Densidad de defectos.

---

## Pregunta 5.12 — Informes y comunicación del estado (K2)

Un equipo distribuido en tres zonas horarias necesita que los interesados conozcan el avance semanal y los riesgos nuevos. ¿Cuál de las siguientes afirmaciones es correcta?

- **a)** Un informe de compleción de prueba debe enviarse cada semana, porque es el informe más frecuente.
- **b)** En un equipo distribuido, la comunicación verbal basta, y conviene no documentar el avance.
- **c)** En un equipo distribuido conviene un medio más formal, como un informe de avance que incluya los riesgos nuevos o cambiados y lo planeado para el siguiente periodo.
- **d)** El informe de compleción se prepara al inicio del proyecto para fijar el calendario.

---

## Pregunta 5.13 — Gestión de la configuración (K2)

¿Cuál de las siguientes afirmaciones describe correctamente cómo la gestión de la configuración apoya la prueba?

- **a)** Reemplaza la necesidad de trazabilidad, porque las líneas base ya enlazan requisitos y casos de prueba.
- **b)** Identifica, versiona y da seguimiento a los elementos de configuración, y permite volver a una línea base anterior para reproducir resultados de prueba.
- **c)** Permite modificar una línea base aprobada directamente, sin proceso formal, siempre que el cambio se documente después.
- **d)** Aplica solo al código fuente; los planes y los casos de prueba quedan fuera.

---

## Pregunta 5.14 — Informe de defecto (K3)

Durante la ejecución del caso CP-07 (suite de cupones, prueba de sistema), Ana, probadora de QA, observa el 27/11/2026 lo siguiente en el build 2.4.0, en staging:

- **Pasos:** 1) entrar con un usuario de prueba; 2) llenar el carrito hasta $1,050; 3) aplicar el cupón PRIMAVERA10; 4) revisar el total.
- **Resultado esperado:** total de $945 (10 % de descuento sobre $1,050).
- **Resultado real:** total de $1,050, y el mensaje "Cupón aplicado".
- **Impacto:** el cliente paga $105 de más en cada pedido con ese cupón. La campaña empieza el lunes. El defecto no está corregido.

¿Cuál de los siguientes informes de defecto está correctamente preparado, según los campos que lista el syllabus?

- **a)** Incluye el identificador, el título, la fecha, la organización y la autora con su rol, el objeto de prueba y el entorno, el contexto (caso CP-07), los pasos y la evidencia, el resultado esperado y el real, la severidad alta, la prioridad alta, el estado abierto y la referencia a CP-07.
- **b)** Incluye todos los campos anteriores, pero en la severidad escribe "corregir antes del lunes", porque es la fecha límite del defecto.
- **c)** Incluye todos los campos anteriores, pero no tiene los pasos para reproducir el fallo: solo dice que "el total sale mal".
- **d)** Incluye todos los campos anteriores, pero no indica el entorno ni la versión del objeto de prueba.

---

## ✅ Respuestas explicadas

| Pregunta | 5.1 | 5.2 | 5.3 | 5.4 | 5.5 |
|----------|:---:|:---:|:---:|:---:|:---:|
| **Respuesta** | c | b | a | d | b |

| Pregunta | 5.6 | 5.7 | 5.8 | 5.9 | 5.10 |
|----------|:---:|:---:|:---:|:---:|:----:|
| **Respuesta** | d | a | c | b | a |

| Pregunta | 5.11 | 5.12 | 5.13 | 5.14 |
|----------|:----:|:----:|:----:|:----:|
| **Respuesta** | d | c | b | a |

### 5.1 — Respuesta: c

Los riesgos de producto y de proyecto forman parte del registro de riesgos, que el syllabus incluye en el contenido típico del plan de prueba.

- **a)** El informe de compleción se produce al cerrar la actividad; no es contenido del plan.
- **b)** Los resultados reales son producto de la ejecución, no del plan.
- **d)** La bitácora de prueba se genera durante la ejecución.

Repasa: [Plan de prueba y criterios](/docs/istqb/m5-01-plan-de-prueba-y-criterios)

### 5.2 — Respuesta: b

Al planear una iteración, el probador estima el esfuerzo de todas las tareas de prueba, según el syllabus.

- **a)** Escribir el código es tarea del desarrollo, no del probador.
- **c)** El informe de compleción se prepara al cerrar actividades, no al inicio de la iteración.
- **d)** Las iteraciones de la release se planean con el equipo; el syllabus no atribuye esa decisión al probador.

Repasa: [Plan de prueba y criterios](/docs/istqb/m5-01-plan-de-prueba-y-criterios)

### 5.3 — Respuesta: a

Los criterios de entrada son precondiciones para iniciar; los de salida definen lo que debe lograrse para declarar completa la actividad.

- **b)** Es al revés en parte: los criterios de salida pueden ser medidas de exhaustividad o binarios (sí o no), y los de entrada tratan de disponibilidad de recursos, productos de prueba y calidad inicial. Ni unos ni otros son siempre de un solo tipo.
- **c)** El syllabus dice que quedarse sin tiempo o presupuesto puede ser un criterio de salida válido, si los interesados aceptan el riesgo.
- **d)** Ambos se definen por nivel de prueba y cambian según los objetivos de cada nivel.

Repasa: [Plan de prueba y criterios](/docs/istqb/m5-01-plan-de-prueba-y-criterios)

### 5.4 — Respuesta: d

Cálculo (K3):

- E = (a + 4 × m + b) ÷ 6 = (8 + 4 × 14 + 26) ÷ 6 = (8 + 56 + 26) ÷ 6 = 90 ÷ 6 = **15 persona-día**.
- SD = (b − a) ÷ 6 = (26 − 8) ÷ 6 = 18 ÷ 6 = **3 persona-día**.
- Resultado: 15 ± 3 persona-día, es decir, entre 12 y 18 persona-día.

Por qué las otras opciones no:

- **a)** 16 es el promedio simple de los tres valores, (8 + 14 + 26) ÷ 3 = 16. No es la fórmula ponderada.
- **b)** 14 es la estimación más probable (m), no la estimación final.
- **c)** El margen correcto es 3, no 9. El 9 sale de dividir (26 − 8) entre 2 en lugar de entre 6.

Repasa: [Estimación y priorización](/docs/istqb/m5-02-estimacion-y-priorizacion)

### 5.5 — Respuesta: b

Cálculo (K3). Nivel de riesgo = probabilidad × impacto:

- R1: 0.2 × 9 = **1.8**
- R2: 0.5 × 4 = **2.0**
- R3: 0.8 × 1 = **0.8**

Como CP-10 depende de CP-12, CP-12 debe ejecutarse antes que CP-10. Aplicando la regla paso a paso:

1. Paso 1: pueden correr CP-07 (nivel 2.0) y CP-12 (nivel 0.8). Gana el de mayor nivel: **CP-07**.
2. Paso 2: CP-10 (nivel 1.8) todavía no puede correr, porque CP-12 no se ha ejecutado. Corre **CP-12**.
3. Paso 3: ya puede correr CP-10. Se ejecuta **CP-10**.

Orden: **CP-07, CP-12, CP-10**.

Por qué las otras opciones no:

- **a)** CP-10 va antes que su prerrequisito CP-12: viola la dependencia.
- **c)** CP-10 va antes que CP-12, otra vez la dependencia.
- **d)** CP-12 (nivel 0.8) va primero, cuando CP-07 (nivel 2.0) ya podía correr: viola la priorización por riesgo.

Trampa común: ordenar solo por impacto pone a R1 (impacto 9) primero, pero CP-10 no puede correr antes que CP-12.

Repasa: [Estimación y priorización](/docs/istqb/m5-02-estimacion-y-priorizacion)

### 5.6 — Respuesta: d

Cuanto más alta la capa, menor la granularidad de sus pruebas, menor su aislamiento y mayor su tiempo de ejecución. Por eso, arriba hay pocas pruebas.

- **a)** Describe la capa inferior. La superior tiene pruebas grandes, lentas y muy dependientes, y se necesitan pocas.
- **b)** El syllabus dice que el número y el nombre de las capas pueden variar; no exige tres.
- **c)** Es al revés: hay más pruebas abajo que arriba.

Repasa: [Pirámide y cuadrantes de prueba](/docs/istqb/m5-03-piramide-y-cuadrantes)

### 5.7 — Respuesta: a

Las pruebas de componente están en Q1: son de tecnología, apoyan al equipo y deben automatizarse dentro de la integración continua.

- **b)** La usabilidad está en Q3, aunque sea una prueba no funcional.
- **c)** Las exploratorias están en Q3, porque critican el producto.
- **d)** Las pruebas de humo están en Q4, porque critican el producto desde la tecnología.

Repasa: [Pirámide y cuadrantes de prueba](/docs/istqb/m5-03-piramide-y-cuadrantes)

### 5.8 — Respuesta: c

Cálculo (K1), enfoque cuantitativo: nivel = probabilidad × impacto = 0.3 × 6 = **1.8**.

- **a)** 6.3 es la suma (0.3 + 6). El nivel se multiplica, no se suma.
- **b)** 3.15 es el promedio de los dos factores, (0.3 + 6) ÷ 2.
- **d)** 0.05 es la división, 0.3 ÷ 6.

Repasa: [Gestión del riesgo](/docs/istqb/m5-04-gestion-del-riesgo)

### 5.9 — Respuesta: b

Los cálculos incorrectos son un riesgo de producto: afectan la calidad del software que se entrega. Las otras tres son riesgos de proyecto: de proveedores (a), de personas (c) y técnicos, por crecimiento del alcance (d).

Repasa: [Gestión del riesgo](/docs/istqb/m5-04-gestion-del-riesgo)

### 5.10 — Respuesta: a

El análisis de riesgo de producto puede influir en la profundidad (*thoroughness*) y en el alcance de la prueba: ante un riesgo alto, se aplican técnicas y cobertura acordes.

- **b)** El análisis sirve para decidir el alcance, las técnicas, la cobertura y el esfuerzo, no solo el calendario.
- **c)** La prueba sí es una medida ante los riesgos de producto (mitigación mediante prueba), y aceptar es solo una de las opciones posibles.
- **d)** El nivel de riesgo existe (probabilidad × impacto) y se usa para priorizar.

Repasa: [Gestión del riesgo](/docs/istqb/m5-04-gestion-del-riesgo)

### 5.11 — Respuesta: d

La densidad de defectos es una métrica de defectos.

- **a)** El tiempo de respuesta es una métrica de calidad del producto.
- **b)** El coste de la prueba es una métrica de coste.
- **c)** La cobertura de requisitos es una métrica de cobertura.

Repasa: [Monitorización, control y compleción](/docs/istqb/m5-05-monitorizacion-control-y-complecion)

### 5.12 — Respuesta: c

En un equipo distribuido, según el syllabus, puede convenir una comunicación más formal. El informe de avance se hace con regularidad y debe incluir los riesgos nuevos o cambiados y la prueba del siguiente periodo.

- **a)** El informe de compleción se produce una sola vez, al cierre, con plantilla.
- **b)** Un equipo distribuido no puede depender solo de la comunicación verbal.
- **d)** El informe de compleción resume una actividad al cerrarla; no fija el calendario al inicio.

Repasa: [Monitorización, control y compleción](/docs/istqb/m5-05-monitorizacion-control-y-complecion)

### 5.13 — Respuesta: b

La gestión de la configuración identifica, versiona y rastrea los elementos. Las líneas base permiten reproducir resultados volviendo a una versión anterior.

- **a)** La gestión de la configuración apoya la trazabilidad; no la reemplaza.
- **c)** Una línea base aprobada solo cambia por un proceso formal de control de cambios.
- **d)** Los planes, los casos y los resultados de prueba son elementos de configuración.

Repasa: [Gestión de la configuración y de defectos](/docs/istqb/m5-06-configuracion-y-defectos)

### 5.14 — Respuesta: a

Cálculo de apoyo (K3): el resultado esperado es 1,050 × 0.9 = $945, así que el cliente paga 1,050 − 945 = $105 de más.

El informe a) tiene los once campos que lista el syllabus: identificador, título, fecha, organización y autora con su rol, objeto de prueba y entorno, contexto, descripción con pasos, resultado esperado y real, severidad, prioridad, estado y referencias.

- **b)** Confunde severidad con prioridad. La severidad es el grado de impacto (aquí, alto: $105 de más por pedido). "Corregir antes del lunes" describe la prioridad.
- **c)** No tiene los pasos para reproducir el fallo. El syllabus pide una descripción que permita reproducirlo y resolverlo, con los pasos que lo detectaron.
- **d)** No indica el entorno ni la versión del objeto de prueba, que el syllabus pide identificar en el informe.

Repasa: [Gestión de la configuración y de defectos](/docs/istqb/m5-06-configuracion-y-defectos)

---

## ✅ Checklist de salida del Módulo 5

- [ ] Acerté al menos 10 de las 14 preguntas, y entiendo por qué fallé las demás.
- [ ] Puedo dar el contenido típico de un plan de prueba y explicar qué aporta el probador en la planificación de release y de iteración.
- [ ] Sé comparar criterios de entrada y de salida, y dar ejemplos de cada uno.
- [ ] Sé calcular una estimación de tres puntos (E y SD), y aplicar la razón desarrollo : prueba y la extrapolación.
- [ ] Sé ordenar casos de prueba por riesgo, cobertura o prioridad de requisito, respetando dependencias y recursos.
- [ ] Sé ubicar cada tipo de prueba en su cuadrante, y recuerdo la forma de la pirámide.
- [ ] Sé calcular el nivel de riesgo, y distingo riesgo de proyecto de riesgo de producto.
- [ ] Puedo nombrar las métricas, el contenido de cada informe y el medio de comunicación adecuado.
- [ ] Sé explicar cómo la gestión de la configuración apoya la prueba (líneas base y control de cambios).
- [ ] Puedo preparar un informe de defecto completo, y distinguir severidad de prioridad.

Si marcaste todo ✅, pasa al [Módulo 6: Herramientas de prueba](/docs/istqb/m6-00-overview).
