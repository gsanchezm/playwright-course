# Reto - Módulo 3: Testing estático

Objetivo: comprobar que dominas el capítulo 3 del syllabus con 8 preguntas de opción múltiple al estilo del examen CTFL.

> 💡 **Cómo usar este reto:** contesta las 8 preguntas sin consultar las lecciones y anota tus respuestas. Después compáralas con la sección **Respuestas explicadas**, al final de la página. Cada pregunta tiene una sola opción correcta.

> ⚠️ **Importante:** son preguntas originales de práctica, escritas para esta guía. No son preguntas reales del examen.

En el examen real, este capítulo aporta 4 de las 40 preguntas, y se aprueba con el 65 %. Aquí la meta equivalente es **6 aciertos de 8**.

---

## Pregunta 3.1 — Productos de trabajo examinables (K1)

¿Cuál de los siguientes productos de trabajo puede examinarse con prueba estática?

- **a)** Un documento de requisitos y los elementos del backlog del producto.
- **b)** Un ejecutable de un proveedor externo cuyo código no puede revisarse por razones legales.
- **c)** El rendimiento medido del sistema bajo carga.
- **d)** El comportamiento visible de la aplicación cuando un usuario la utiliza.

---

## Pregunta 3.2 — Valor de la prueba estática (K2)

¿Cuál de las siguientes afirmaciones explica mejor el valor de la prueba estática?

- **a)** Demuestra que el software está libre de defectos antes de que se ejecute por primera vez.
- **b)** Reemplaza a la prueba dinámica, porque no requiere ejecutar el software.
- **c)** Puede detectar defectos en las fases más tempranas del ciclo de vida, incluidos algunos que la prueba dinámica no encuentra, como el código inalcanzable.
- **d)** Elimina por completo el costo de corregir defectos en etapas posteriores del proyecto.

---

## Pregunta 3.3 — Prueba estática frente a prueba dinámica (K2)

¿Cuál es la comparación correcta entre prueba estática y prueba dinámica?

- **a)** La prueba dinámica encuentra los defectos directamente, mientras que la estática provoca fallos que hay que analizar después.
- **b)** La prueba estática encuentra los defectos directamente, mientras que la dinámica provoca fallos a partir de los cuales se determinan los defectos.
- **c)** La prueba estática solo se aplica a productos ejecutables, y la dinámica a cualquier producto de trabajo.
- **d)** La prueba estática mide la eficiencia de desempeño, y la dinámica mide la mantenibilidad.

---

## Pregunta 3.4 — Feedback temprano y frecuente (K1)

¿Cuál de los siguientes es un beneficio del feedback temprano y frecuente de los interesados?

- **a)** Permite eliminar las revisiones de los productos de trabajo, porque los interesados ya aprobaron el alcance.
- **b)** Hace innecesario planear el proceso de revisión, porque el feedback del interesado ya lo organiza.
- **c)** Reduce las anomalías a cero antes de la reunión de revisión.
- **d)** Permite comunicar a tiempo los posibles problemas de calidad y evitar malentendidos sobre los requisitos.

---

## Pregunta 3.5 — Actividades del proceso de revisión (K2)

¿Qué afirmación describe correctamente las actividades del proceso de revisión?

- **a)** La revisión individual se hace después de la reunión de revisión, para confirmar las decisiones que se tomaron en ella.
- **b)** La planificación se hace al final, cuando ya se conoce el resultado de la revisión.
- **c)** En la comunicación y análisis, cada anomalía se analiza para decidir su estado, su responsable y las acciones necesarias, porque no todas las anomalías son defectos.
- **d)** Cada anomalía se convierte automáticamente en un defecto, por lo que no hace falta analizarlas.

---

## Pregunta 3.6 — Roles en una revisión (K1)

¿Qué responsabilidad corresponde al moderador en una revisión?

- **a)** Asegurar que la reunión de revisión funcione bien, con mediación, manejo del tiempo y un ambiente en el que todos puedan hablar libremente.
- **b)** Decidir qué producto de trabajo se revisa y aportar el personal y el tiempo necesarios.
- **c)** Crear y corregir el producto de trabajo que se revisa.
- **d)** Reunir las anomalías de los revisores y registrar las decisiones de la reunión.

---

## Pregunta 3.7 — Tipos de revisión (K2)

¿Cuál de las siguientes afirmaciones sobre los tipos de revisión es correcta?

- **a)** En una revisión guiada, un moderador conduce la reunión y el autor solo responde preguntas.
- **b)** La revisión informal sigue un proceso definido y siempre produce una salida documentada formalmente.
- **c)** El objetivo principal de la revisión técnica es encontrar el máximo número de anomalías.
- **d)** En una inspección, el autor no puede ser el líder de la revisión ni el escriba.

---

## Pregunta 3.8 — Factores de éxito (K1)

¿Cuál de los siguientes es un factor que contribuye al éxito de una revisión?

- **a)** Usar siempre la inspección, el tipo más formal, para cualquier producto de trabajo.
- **b)** Definir objetivos claros y criterios de salida medibles.
- **c)** Evaluar el desempeño de los participantes como objetivo principal de la revisión.
- **d)** Revisar el producto completo en una sola sesión larga, para ahorrar tiempo.

---

## ✅ Respuestas explicadas

| Pregunta | 3.1 | 3.2 | 3.3 | 3.4 |
|----------|:---:|:---:|:---:|:---:|
| **Respuesta** | a | c | b | d |

| Pregunta | 3.5 | 3.6 | 3.7 | 3.8 |
|----------|:---:|:---:|:---:|:---:|
| **Respuesta** | c | a | d | b |

### 3.1 — Respuesta: a

Un documento de requisitos y los elementos del backlog del producto son productos de trabajo que el syllabus incluye entre los ejemplos de lo que puede examinarse con prueba estática.

- **b)** Es el caso de código de terceros que el syllabus considera inadecuado para la prueba estática, por razones legales.
- **c)** El rendimiento depende de ejecutar el código, así que se mide con prueba dinámica.
- **d)** Es un comportamiento que se observa al ejecutar la aplicación, no un producto de trabajo que pueda examinarse.

Repasa: [Fundamentos de la prueba estática](/docs/istqb/m3-01-fundamentos-prueba-estatica)

### 3.2 — Respuesta: c

La prueba estática detecta defectos en las fases más tempranas del ciclo de vida, y también algunos que la prueba dinámica no puede encontrar, como el código inalcanzable.

- **a)** Revisar no demuestra que no haya defectos. Da confianza en el producto, pero no prueba su ausencia.
- **b)** Las dos son complementarias: tienen objetivos parecidos, pero se diferencian en varios puntos.
- **d)** El syllabus dice que el costo total del proyecto suele ser mucho menor, no que desaparezca el costo de corregir.

Repasa: [Fundamentos de la prueba estática](/docs/istqb/m3-01-fundamentos-prueba-estatica)

### 3.3 — Respuesta: b

La prueba estática encuentra el defecto directamente. La dinámica ejecuta el software, provoca fallos y, con un análisis posterior, determina qué defecto los causó.

- **a)** Invierte las dos: es la prueba estática la que encuentra directamente los defectos.
- **c)** Invierte la aplicabilidad: la estática se aplica a productos no ejecutables, y la dinámica solo a los ejecutables.
- **d)** Invierte los ejemplos: la eficiencia de desempeño se mide ejecutando el código, y la mantenibilidad es una característica que la prueba estática puede medir.

Repasa: [Fundamentos de la prueba estática](/docs/istqb/m3-01-fundamentos-prueba-estatica)

### 3.4 — Respuesta: d

El feedback temprano y frecuente permite comunicar a tiempo los posibles problemas de calidad, y ayuda a que los requisitos se entiendan y cambien sin malentendidos.

- **a)** Aprobar el alcance no elimina la necesidad de revisar los productos de trabajo. Son beneficios distintos.
- **b)** La planificación del proceso de revisión es una de sus actividades (3.2.2); el feedback no la sustituye.
- **c)** El syllabus no habla de llegar a cero anomalías; habla de comunicar problemas y de entender mejor lo que se construye.

Repasa: [Feedback y proceso de revisión](/docs/istqb/m3-02-feedback-y-proceso-de-revision)

### 3.5 — Respuesta: c

En la comunicación y análisis, cada anomalía se analiza y se decide su estado, su responsable y las acciones necesarias. Esto es así porque las anomalías no son necesariamente defectos.

- **a)** La revisión individual va antes de la comunicación y análisis, no después: es donde cada revisor identifica y registra sus anomalías.
- **b)** La planificación define el alcance de la revisión y va al principio del proceso, no al final.
- **d)** Las anomalías no son necesariamente defectos; por eso deben analizarse antes de decidir qué hacer con ellas.

Repasa: [Feedback y proceso de revisión](/docs/istqb/m3-02-feedback-y-proceso-de-revision)

### 3.6 — Respuesta: a

El moderador asegura el buen funcionamiento de las reuniones de revisión: media, controla el tiempo y cuida un ambiente seguro en el que todos puedan hablar.

- **b)** Corresponde al gestor, que decide qué se revisa y aporta los recursos.
- **c)** Corresponde al autor, que crea y corrige el producto de trabajo.
- **d)** Corresponde al escriba, que reúne las anomalías de los revisores y registra la información de la reunión.

Repasa: [Roles, tipos y factores de éxito](/docs/istqb/m3-03-roles-tipos-y-factores-de-exito)

### 3.7 — Respuesta: d

En la inspección, el autor no puede ser el líder de la revisión ni el escriba. Es el tipo más formal y sigue el proceso genérico completo.

- **a)** En la revisión guiada la conduce el autor, no el moderador.
- **b)** La revisión informal no sigue un proceso definido y no tiene una salida documentada formalmente.
- **c)** Ese objetivo corresponde a la inspección; la revisión técnica busca consenso y decisiones sobre un problema técnico.

Repasa: [Roles, tipos y factores de éxito](/docs/istqb/m3-03-roles-tipos-y-factores-de-exito)

### 3.8 — Respuesta: b

Definir objetivos claros y criterios de salida medibles es uno de los factores de éxito que lista el syllabus.

- **a)** Usar siempre la inspección ignora el factor de elegir el tipo de revisión adecuado para los objetivos, el producto y el contexto.
- **c)** El syllabus dice que evaluar a los participantes nunca debe ser un objetivo.
- **d)** El syllabus recomienda revisar en partes pequeñas, para que los revisores no pierdan la concentración.

Repasa: [Roles, tipos y factores de éxito](/docs/istqb/m3-03-roles-tipos-y-factores-de-exito)

---

## ✅ Checklist de salida del Módulo 3

- [ ] Acerté al menos 6 de las 8 preguntas, y entiendo por qué fallé las demás.
- [ ] Puedo nombrar productos de trabajo que se pueden examinar con prueba estática y explicar por qué no hace falta ejecutar el software.
- [ ] Sé comparar prueba estática y prueba dinámica: quién encuentra el defecto directamente y qué puede examinar cada una.
- [ ] Puedo identificar los beneficios del feedback temprano y frecuente de los interesados.
- [ ] Puedo resumir las cinco actividades del proceso de revisión, en orden.
- [ ] Sé qué responsabilidad tiene cada rol principal: gestor, autor, moderador, escriba, revisor y líder de la revisión.
- [ ] Puedo comparar revisión informal, revisión guiada, revisión técnica e inspección por su objetivo principal y por lo que las distingue.
- [ ] Recuerdo los factores de éxito de una revisión, incluido que evaluar a los participantes nunca debe ser un objetivo.

Si marcaste todo ✅, pasa al [Módulo 4: Análisis y diseño de pruebas](/docs/istqb/m4-00-overview).
