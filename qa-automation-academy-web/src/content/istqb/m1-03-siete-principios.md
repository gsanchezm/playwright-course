# 3. Los siete principios de la prueba

> 📖 **Syllabus CTFL v4.0:** sección 1.3 · objetivo FL-1.3.1 (K2)

A lo largo de los años se han propuesto principios generales que aplican a cualquier prueba (*testing*), sin importar la tecnología o el tipo de proyecto. El syllabus describe siete. Son cortos, y conviene poder explicar cada uno con un ejemplo propio.

| # | Principio | Nombre en el syllabus |
|---|-----------|-----------------------|
| 1 | La prueba muestra la presencia de defectos, no su ausencia | *Testing shows the presence, not the absence of defects* |
| 2 | La prueba exhaustiva es imposible | *Exhaustive testing is impossible* |
| 3 | La prueba temprana ahorra tiempo y dinero | *Early testing saves time and money* |
| 4 | Los defectos se agrupan | *Defects cluster together* |
| 5 | Las pruebas se desgastan | *Tests wear out* |
| 6 | La prueba depende del contexto | *Testing is context dependent* |
| 7 | La falacia de la ausencia de defectos | *Absence-of-defects fallacy* |

> 💡 **Sobre los términos:** el glosario oficial no define los nombres de los principios, solo el término "prueba exhaustiva" (*exhaustive testing*). Los nombres en español de esta tabla son la traducción de esta guía; si presentas el examen en español, la redacción puede variar un poco, pero la idea de cada principio es la misma.

## Principio 1 — La prueba muestra la presencia de defectos, no su ausencia

La prueba puede demostrar que **hay** defectos en el objeto de prueba (*test object*), pero no puede demostrar que **no** los hay. Probar reduce la probabilidad de que queden defectos sin descubrir; aun así, no encontrar ninguno no prueba que el objeto de prueba sea correcto.

> 💡 **Analogía QA:** 400 tests en verde significan "estos 400 escenarios funcionaron hoy". No significan "el sistema no tiene defectos". El escenario 401, el que nadie escribió, sigue sin respuesta.

## Principio 2 — La prueba exhaustiva es imposible

Probarlo todo no es viable, salvo en casos triviales. Un ejemplo pequeño: un campo de contraseña de 8 caracteres alfanuméricos admite 62⁸ combinaciones, unos 218 billones. A una prueba por segundo tardarías casi 7 millones de años, y eso es un solo campo.

En lugar de intentar probarlo todo, el esfuerzo se **enfoca** con tres recursos que verás más adelante:

- Técnicas de prueba (*test techniques*, [Módulo 4](/docs/istqb/m4-00-overview)).
- Priorización de casos de prueba (*test cases*, [Módulo 5](/docs/istqb/m5-00-overview)).
- Prueba basada en el riesgo (*risk-based testing*, [Módulo 5](/docs/istqb/m5-00-overview)).

## Principio 3 — La prueba temprana ahorra tiempo y dinero

Un defecto que se elimina pronto ya no provoca defectos en los productos de trabajo que se derivan de él. Y como habrá menos fallos (*failures*) más adelante en el ciclo de vida, el coste de la calidad (*cost of quality*) baja.

Para encontrar defectos pronto, tanto la prueba estática (*static testing*) como la prueba dinámica (*dynamic testing*) deben empezar **lo antes posible**.

> 💡 **Analogía QA:** corregir "mayores a $500" en la historia de usuario cuesta un comentario. Corregirlo cuando ya está en el código, en los tests, en la documentación y en producción cuesta un hotfix, un comunicado y varios reembolsos.

## Principio 4 — Los defectos se agrupan

Un número pequeño de componentes suele concentrar la mayoría de los defectos descubiertos, o ser responsable de la mayoría de los fallos en operación. Es el principio de Pareto aplicado al software.

Esto es útil: los grupos de defectos que **predices** y los que **observas** durante la prueba o en operación son una entrada importante para la prueba basada en el riesgo. Si el módulo de pagos acumuló el 60 % de los defectos del trimestre, ahí conviene probar más a fondo.

## Principio 5 — Las pruebas se desgastan

Si repites las mismas pruebas muchas veces, cada vez son **menos efectivas para detectar defectos nuevos**. Para contrarrestarlo puede hacer falta modificar las pruebas y los datos de prueba (*test data*) existentes, y escribir pruebas nuevas.

Hay un matiz importante: repetir las mismas pruebas **sí** es útil en algunos casos, como en la prueba de regresión (*regression testing*) automatizada. Ahí el objetivo no es encontrar defectos nuevos, sino confirmar que lo que ya funcionaba sigue funcionando.

> ⚠️ **Cuidado con el material antiguo:** en el syllabus 2018 este principio se llamaba "paradoja del pesticida" (*pesticide paradox*) y el séptimo, "falacia de la ausencia de errores" (*absence-of-errors is a fallacy*). Muchos cursos y simuladores todavía usan esos nombres. En la v4.0 son *Tests wear out* y *Absence-of-defects fallacy*.

## Principio 6 — La prueba depende del contexto

No existe un único enfoque de prueba (*test approach*) que sirva para todo. La prueba se hace de forma distinta en contextos distintos.

| | App de pedidos de una startup | Software de una bomba de insulina |
|---|---|---|
| **Lo que más pesa** | Salir rápido al mercado | La seguridad del paciente y la regulación |
| **Documentación de prueba** | Ligera | Detallada y auditable |
| **Cuándo se libera** | Varias veces por semana | Tras una aprobación formal |

Ninguno de los dos enfoques es "el correcto": cada uno responde a su contexto.

## Principio 7 — La falacia de la ausencia de defectos

Es un error de razonamiento creer que **verificar** el software garantiza el éxito del sistema. Puedes probar a fondo todos los requisitos especificados y corregir todos los defectos encontrados, y aun así entregar un sistema que:

- no cubre las necesidades y expectativas de los usuarios,
- no ayuda al cliente a alcanzar sus objetivos de negocio, o
- es peor que los sistemas de la competencia.

Por eso, además de la verificación (*verification*), hace falta la **validación** (*validation*): comprobar que se construyó el producto que la gente necesita, y no solo que se construyó bien.

## Practica: ¿qué principio explica cada situación?

Tapa la columna de la derecha e intenta responder antes de leerla.

| Situación | Principio |
|-----------|:---------:|
| "Llevamos tres sprints sin encontrar defectos, así que el producto ya no tiene." | 1 |
| "Antes de liberar hay que probar todas las combinaciones de navegador, idioma, moneda y método de pago." | 2 |
| "Los requisitos los revisamos al final, cuando ya esté todo desarrollado." | 3 |
| "Casi todos los incidentes de producción de este año salieron del mismo servicio." | 4 |
| "La regresión manual es la misma desde hace dos años y siempre pasa, pero los usuarios siguen reportando fallos." | 5 |
| "En mi empresa anterior probábamos así, aquí debería funcionar igual." | 6 |
| "Cumple todos los requisitos y no tiene defectos abiertos, pero nadie lo quiere usar." | 7 |

> 🎯 **En el examen:** el objetivo es *explicar* (K2). Lo habitual es que te describan una situación y tengas que reconocer el principio, como en la tabla de arriba. Fíjate en la diferencia entre el principio 1 (no puedes demostrar que no hay defectos) y el 7 (aunque no los hubiera, el producto puede fracasar).

**Moraleja:** los siete principios se resumen en humildad y enfoque. No puedes probarlo todo ni demostrar que no hay defectos, así que prueba pronto, prueba donde más duele y pregúntate siempre si estás construyendo lo que alguien necesita.
