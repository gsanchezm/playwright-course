# Módulo 1: Fundamentos del testing

> **Empieza aquí.** Este curso te prepara para el examen **ISTQB® Certified Tester Foundation Level (CTFL) v4.0**, capítulo por capítulo, con el mismo enfoque del resto de la academia: ejemplos del día a día de un equipo de QA y un reto al final de cada módulo.

> ⚠️ **Material no oficial.** Esta es una guía de estudio independiente, escrita desde cero y alineada al programa de estudio (*syllabus*) CTFL v4.0. No está afiliada ni avalada por ISTQB®. El documento oficial y gratuito es el [syllabus CTFL v4.0](https://istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0): tenlo a la mano, porque el examen se basa en él.

> **Fuente y derechos.** Esta guía se basa en el *Certified Tester Foundation Level Syllabus*, versión 4.0.1 (2024). Sus autores y el International Software Testing Qualifications Board (ISTQB®) son la fuente y los titulares de los derechos de autor de ese documento. ISTQB® es una marca registrada del International Software Testing Qualifications Board.

---

## 🗺️ Cómo está organizado el curso

Un módulo por cada capítulo del syllabus, en el mismo orden:

| Módulo | Capítulo del syllabus | Tiempo que le asigna el syllabus | Preguntas en el examen |
|--------|-----------------------|:--------------------------------:|:----------------------:|
| **1** | Fundamentos del testing | 180 min | 8 |
| [2](/docs/istqb/m2-00-overview) | Testing a lo largo del SDLC | 130 min | 6 |
| [3](/docs/istqb/m3-00-overview) | Testing estático | 80 min | 4 |
| [4](/docs/istqb/m4-00-overview) | Análisis y diseño de pruebas | 390 min | 11 |
| [5](/docs/istqb/m5-00-overview) | Gestión de las actividades de prueba | 335 min | 9 |
| [6](/docs/istqb/m6-00-overview) | Herramientas de prueba | 20 min | 2 |
| | **Total** | **1135 min** (≈ 19 h) | **40** |

Los minutos son el tiempo mínimo de instrucción que el syllabus pide a un curso acreditado. No es lo que vas a tardar leyendo, pero sí te dice **dónde está el peso**: los módulos 4 y 5 suman la mitad del examen.

## 📝 El examen en una tabla

| | |
|---|---|
| **Preguntas** | 40, de opción múltiple |
| **Puntos** | 1 por pregunta (40 en total) |
| **Para aprobar** | 26 puntos (65 %) |
| **Duración** | 60 minutos |

Las reglas del examen contemplan un 25 % de tiempo extra (75 minutos) en ciertos casos, como presentarlo en un idioma que no es el tuyo. Confírmalo con tu proveedor de examen al inscribirte.

Cada pregunta evalúa un **nivel de conocimiento** (nivel K):

| Nivel | Qué te piden | Verbos típicos | Preguntas en el examen |
|-------|--------------|----------------|:----------------------:|
| **K1** — Recordar | Reconocer un término o un concepto. | identificar, recordar, reconocer | 8 |
| **K2** — Comprender | Explicar, comparar o clasificar; elegir el ejemplo correcto. | explicar, distinguir, comparar, ejemplificar | 24 |
| **K3** — Aplicar | Resolver un caso usando una técnica. | usar, aplicar, preparar | 8 |

> 💡 **Tip:** además de los objetivos de aprendizaje, **todos los términos clave** de cada capítulo son examinables a nivel K1. Por eso cada módulo cierra su visión general con la lista de términos.

## 🔤 Sobre los términos

El examen en español usa el **glosario oficial de ISTQB**. En este curso usamos ese término y ponemos el original en inglés entre paréntesis la primera vez que aparece en cada lección: defecto (*defect*), fallo (*failure*), base de prueba (*test basis*). Las palabras de uso común que también están en el glosario, como "requisito" o "riesgo", solo llevan el inglés en el módulo que las estudia.

Algunos términos oficiales suenan distinto a como hablamos en un equipo de QA en Latinoamérica. Los vas a ver así:

| Glosario oficial (el del examen) | Inglés | Lo que oirás en el día a día |
|----------------------------------|--------|------------------------------|
| prueba | *testing* | testing, pruebas |
| probador | *tester* | tester |
| fallo | *failure* | falla |
| monitorización de prueba | *test monitoring* | monitoreo |
| compleción de prueba | *test completion* | cierre de pruebas |
| producto de prueba | *testware* | testware |

Puedes consultar cualquier término, en español e inglés, en el [glosario de ISTQB](https://glossary.istqb.org).

---

## 🎯 Qué vas a poder hacer al terminar este módulo

| Sección del syllabus | Objetivo | Nivel |
|----------------------|----------|:-----:|
| 1.1 | Identificar los objetivos de prueba típicos. | K1 |
| 1.1 | Diferenciar la prueba de la depuración. | K2 |
| 1.2 | Dar ejemplos de por qué la prueba es necesaria. | K2 |
| 1.2 | Recordar la relación entre la prueba y el aseguramiento de la calidad. | K1 |
| 1.2 | Distinguir entre causa raíz, error, defecto y fallo. | K2 |
| 1.3 | Explicar los siete principios de la prueba. | K2 |
| 1.4 | Explicar las actividades de prueba y sus tareas. | K2 |
| 1.4 | Explicar cómo influye el contexto en el proceso de prueba. | K2 |
| 1.4 | Diferenciar el testware que da soporte a cada actividad. | K2 |
| 1.4 | Explicar el valor de mantener la trazabilidad. | K2 |
| 1.4 | Comparar los roles en la prueba. | K2 |
| 1.5 | Dar ejemplos de las habilidades genéricas que requiere la prueba. | K2 |
| 1.5 | Recordar las ventajas del enfoque de equipo completo. | K1 |
| 1.5 | Distinguir los beneficios y las desventajas de la independencia de la prueba. | K2 |

En el examen, este capítulo aporta **8 preguntas**: 2 de nivel K1 y 6 de nivel K2.

## 📂 Lecciones

| # | Lección | Sección del syllabus |
|---|---------|:--------------------:|
| 1.1 | [¿Qué es el testing?](/docs/istqb/m1-01-que-es-el-testing) | 1.1 |
| 1.2 | [¿Por qué es necesario el testing?](/docs/istqb/m1-02-por-que-es-necesario) | 1.2 |
| 1.3 | [Los siete principios de la prueba](/docs/istqb/m1-03-siete-principios) | 1.3 |
| 1.4 | [Actividades de prueba, testware y roles](/docs/istqb/m1-04-actividades-testware-roles) | 1.4 |
| 1.5 | [Habilidades esenciales y buenas prácticas](/docs/istqb/m1-05-habilidades-y-buenas-practicas) | 1.5 |
| 🚩 | [Reto M1](/docs/istqb/m1-reto) — 12 preguntas tipo examen | 1.1 – 1.5 |

## 🔑 Términos clave del capítulo

| Español | Inglés |
|---------|--------|
| análisis de prueba | *test analysis* |
| aseguramiento de la calidad | *quality assurance* |
| base de prueba | *test basis* |
| calidad | *quality* |
| caso de prueba | *test case* |
| causa raíz | *root cause* |
| cobertura | *coverage* |
| compleción de prueba | *test completion* |
| condición de prueba | *test condition* |
| control de prueba | *test control* |
| datos de prueba | *test data* |
| defecto | *defect* |
| depurar | *debugging* |
| diseño de prueba | *test design* |
| ejecución de prueba | *test execution* |
| error | *error* |
| fallo | *failure* |
| implementación de prueba | *test implementation* |
| monitorización de prueba | *test monitoring* |
| objetivo de prueba | *test objective* |
| objeto de prueba | *test object* |
| planificación de prueba | *test planning* |
| procedimiento de prueba | *test procedure* |
| proceso de prueba | *test process* |
| producto de prueba | *testware* |
| prueba | *testing* |
| resultado de prueba | *test result* |
| trazabilidad | *traceability* |
| validación | *validation* |
| verificación | *verification* |

➡️ Empieza por [¿Qué es el testing?](/docs/istqb/m1-01-que-es-el-testing).
