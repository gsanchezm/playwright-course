# Reto - Módulo 6: Herramientas de prueba

Objetivo: comprobar que dominas el capítulo 6 del syllabus con 5 preguntas de opción múltiple al estilo del examen CTFL.

> 💡 **Cómo usar este reto:** contesta las 5 preguntas sin consultar las lecciones y anota tus respuestas. Después compáralas con la sección **Respuestas explicadas**, al final de la página. Cada pregunta tiene una sola opción correcta.

> ⚠️ **Importante:** son preguntas originales de práctica, escritas para esta guía. No son preguntas reales del examen.

En el examen real, este capítulo aporta 2 de las 40 preguntas, y se aprueba con el 65 %. Aquí la meta equivalente es **4 aciertos de 5**.

---

## Pregunta 6.1 — Herramientas de gestión de prueba (K2)

Un equipo quiere que la gestión de la prueba sea más eficiente. Para eso necesita un único lugar donde administrar sus requisitos, sus casos de prueba, sus defectos y la configuración de cada versión. ¿Qué tipo de herramienta corresponde?

- **a)** Herramientas de colaboración.
- **b)** Herramientas de gestión de prueba.
- **c)** Herramientas de prueba no funcional.
- **d)** Herramientas de diseño e implementación de prueba.

---

## Pregunta 6.2 — Herramientas de prueba estática (K2)

Durante la revisión de un pull request, el equipo quiere una herramienta que ayude a encontrar problemas en el código fuente sin ejecutarlo. ¿Qué tipo de herramienta les sirve?

- **a)** Herramientas de ejecución de prueba y de cobertura.
- **b)** Herramientas de gestión de prueba.
- **c)** Herramientas de prueba no funcional.
- **d)** Herramientas de prueba estática.

---

## Pregunta 6.3 — Clasificar una herramienta (K2)

Un probador registra en una hoja de cálculo compartida los casos ejecutados y su resultado, y calcula con fórmulas el porcentaje de casos aprobados. Según el syllabus, ¿qué afirmación es correcta?

- **a)** En ese contexto, la hoja de cálculo es una herramienta de prueba.
- **b)** La hoja de cálculo no es una herramienta de prueba, porque no es software especializado en prueba.
- **c)** La hoja de cálculo solo cuenta como herramienta de prueba si ejecuta los casos de forma automática.
- **d)** La hoja de cálculo pertenece a la categoría de herramientas de DevOps.

---

## Pregunta 6.4 — Beneficios de la automatización de prueba (K1)

¿Cuál de las siguientes situaciones es un beneficio potencial de la automatización de prueba, según el syllabus?

- **a)** Garantiza que el objeto de prueba no tenga defectos.
- **b)** Permite que el equipo deje de definir qué probar, porque la herramienta decide sola.
- **c)** Ahorra tiempo al reducir el trabajo manual repetitivo, como volver a ejecutar la regresión.
- **d)** Elimina la necesidad de mantener los guiones de prueba.

---

## Pregunta 6.5 — Riesgos de la automatización de prueba (K1)

¿Cuál de las siguientes situaciones es un riesgo potencial de la automatización de prueba, según el syllabus?

- **a)** La herramienta ejecuta las pruebas siempre en el mismo orden y con la misma frecuencia.
- **b)** El proveedor de la herramienta puede desaparecer, retirarla o dar un soporte deficiente, y el equipo depende de él para las actualizaciones y las correcciones.
- **c)** La herramienta compara resultados esperados y resultados reales sin que nadie lo haga a mano.
- **d)** Se obtienen estadísticas agregadas sobre el avance de la prueba y las tasas de fallos.

---

## ✅ Respuestas explicadas

| Pregunta | 6.1 | 6.2 | 6.3 | 6.4 | 6.5 |
|----------|:---:|:---:|:---:|:---:|:---:|
| **Respuesta** | b | d | a | c | b |

### 6.1 — Respuesta: b

Las herramientas de gestión de prueba aumentan la eficiencia del proceso de prueba porque facilitan la gestión del ciclo de vida del desarrollo de software, de los requisitos, de las pruebas, de los defectos y de la configuración. El escenario describe exactamente esa función.

- **a)** Las herramientas de colaboración facilitan la comunicación, no la administración de requisitos, pruebas y defectos.
- **c)** Las herramientas de prueba no funcional permiten hacer pruebas que son difíciles o imposibles de hacer a mano, como medir el comportamiento bajo carga.
- **d)** Las herramientas de diseño e implementación de prueba facilitan la generación de casos, datos y procedimientos de prueba, no la gestión de la configuración.

Repasa: [Herramientas de soporte a la prueba](/docs/istqb/m6-01-herramientas-de-soporte)

### 6.2 — Respuesta: d

Las herramientas de prueba estática apoyan al probador en las revisiones y en el análisis estático. El escenario pide justo eso: encontrar problemas en el código sin ejecutarlo.

- **a)** Las herramientas de ejecución de prueba y de cobertura facilitan la ejecución automatizada de pruebas y la medición de la cobertura. El escenario no pide ejecutar nada.
- **b)** Las herramientas de gestión de prueba administran requisitos, pruebas, defectos y configuración; no buscan problemas en el código.
- **c)** Las herramientas de prueba no funcional sirven para pruebas que son difíciles o imposibles de hacer a mano, y el escenario no describe una prueba de ese tipo.

Repasa: [Herramientas de soporte a la prueba](/docs/istqb/m6-01-herramientas-de-soporte)

### 6.3 — Respuesta: a

Según el syllabus, cualquier otra herramienta que ayude a la prueba cuenta, y la hoja de cálculo aparece expresamente como herramienta de prueba en ese contexto.

- **b)** Es falsa: el syllabus no exige que una herramienta sea software especializado; la hoja de cálculo es su propio ejemplo.
- **c)** Es falsa: el syllabus no condiciona la categoría a la ejecución automática. La hoja cuenta porque ayuda a la prueba.
- **d)** Es falsa: las herramientas de DevOps apoyan el pipeline de entrega, el seguimiento del flujo de trabajo, la construcción automatizada y la integración y entrega continuas. Una hoja de cálculo no encaja ahí.

Repasa: [Herramientas de soporte a la prueba](/docs/istqb/m6-01-herramientas-de-soporte)

### 6.4 — Respuesta: c

Ahorrar tiempo al reducir el trabajo manual repetitivo es un beneficio potencial de la lista del syllabus, y volver a ejecutar la regresión es el ejemplo típico de ese trabajo.

- **a)** Ningún tipo de herramienta garantiza la ausencia de defectos. El syllabus dice que adquirir una herramienta no garantiza el éxito.
- **b)** Es un riesgo: el de depender demasiado de la herramienta, ignorando el pensamiento crítico humano.
- **d)** Es lo contrario de la lista: cada herramienta nueva exige esfuerzo de mantenimiento, y mantener los guiones de prueba sigue siendo trabajo.

Repasa: [Beneficios y riesgos de automatizar](/docs/istqb/m6-02-beneficios-y-riesgos-de-automatizar)

### 6.5 — Respuesta: b

Depender del proveedor es un riesgo potencial: el proveedor puede desaparecer, retirar la herramienta, venderla a otro proveedor o dar un soporte deficiente.

- **a)** Es un beneficio: la consistencia y la repetibilidad previenen errores humanos simples.
- **c)** Es un beneficio: reducir el trabajo manual repetitivo ahorra tiempo.
- **d)** Es un beneficio: el acceso más fácil a la información de la prueba permite armar estadísticas y datos agregados sobre el avance.

Repasa: [Beneficios y riesgos de automatizar](/docs/istqb/m6-02-beneficios-y-riesgos-de-automatizar)

---

## ✅ Checklist de salida del Módulo 6

- [ ] Acerté al menos 4 de las 5 preguntas, y entiendo por qué fallé la que fallé.
- [ ] Puedo nombrar las nueve categorías de herramientas y explicar, con un ejemplo, qué facilita cada una.
- [ ] Sé explicar por qué una hoja de cálculo cuenta como herramienta de prueba según el syllabus.
- [ ] Puedo recordar los seis beneficios y los ocho riesgos de la automatización de prueba sin mirar la lección.
- [ ] Sé distinguir un beneficio de un riesgo en una situación concreta.
- [ ] Tengo claro el formato del examen (40 preguntas, 65 %, 60 minutos) y cómo repartiré mi repaso según el peso de cada capítulo.

Si marcaste todo ✅, terminaste la guía. Vuelve a los retos de cada módulo para repasar, empezando por la [visión general](/docs/istqb/m1-00-overview).
