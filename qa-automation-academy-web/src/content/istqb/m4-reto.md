# Reto - Módulo 4: Análisis y diseño de pruebas

Objetivo: comprobar que dominas el capítulo 4 del syllabus con 14 preguntas de opción múltiple al estilo del examen CTFL.

> 💡 **Cómo usar este reto:** contesta las 14 preguntas sin consultar las lecciones y anota tus respuestas. Después compáralas con la sección **Respuestas explicadas**, al final de la página. Cada pregunta tiene una sola opción correcta. Para las de nivel K3, haz la derivación en papel antes de mirar la respuesta.

> ⚠️ **Importante:** son preguntas originales de práctica, escritas para esta guía. No son preguntas reales del examen.

En el examen real, este capítulo aporta 11 de las 40 preguntas, y se aprueba con el 65 %. Aquí la meta equivalente es **10 aciertos de 14**.

---

## Pregunta 4.1 — Familias de técnicas (K2)

Un probador deriva casos a partir de la especificación del cálculo de envíos, sin revisar cómo está programado. Según el syllabus, ¿a qué familia de técnicas pertenece este enfoque?

- **a)** Basada en la experiencia.
- **b)** Caja blanca.
- **c)** Caja negra.
- **d)** De regresión.

---

## Pregunta 4.2 — Partición de equivalencia (K3)

El campo **puntos a canjear** de un programa de lealtad acepta enteros de 1 a 500. Los valores de 0 o menos, los de 501 o más, y cualquier entrada que no sea un entero (texto, decimales) se rechazan.

Aplicando partición de equivalencia, ¿cuál de los siguientes conjuntos de cuatro valores alcanza el 100 % de cobertura?

- **a)** −5, 0, 250 y 501.
- **b)** −5, 250, 600 y "abc".
- **c)** 1, 500, "abc" y "xyz".
- **d)** −5, 1, 2 y 600.

---

## Pregunta 4.3 — Análisis del valor frontera (K3)

En una compra en volumen, el descuento aplica a pedidos de **50 a 99 unidades**, inclusive. Las cantidades enteras de 49 o menos, y de 100 o más, no reciben el descuento.

Aplicando **análisis del valor frontera de 3 valores**, ¿qué conjunto de cantidades alcanza el 100 % de cobertura?

- **a)** 50, 51, 98 y 99.
- **b)** 49, 50, 51, 99, 100 y 101.
- **c)** 48, 49, 50, 51, 98, 99, 100 y 101.
- **d)** 49, 50, 99 y 100.

---

## Pregunta 4.4 — Prueba de tabla de decisión (K3)

Una tienda tiene tres condiciones para cada pedido:

- C1: el pedido incluye al menos un producto físico.
- C2: el pedido incluye al menos un producto digital.
- C3: el cliente elige envío a domicilio.

Restricciones: todo pedido tiene al menos un producto, y un pedido que solo tiene productos digitales no puede tener envío a domicilio.

Aplicando prueba de tabla de decisión, ¿cuál de los siguientes conjuntos de cinco casos alcanza el 100 % de cobertura, con el mínimo de casos? (Cada caso se indica como C1, C2, C3; T es verdadero y F es falso.)

- **a)** (T, T, T), (T, T, F), (T, F, T), (T, F, F), (F, F, T).
- **b)** (T, T, T), (T, T, F), (T, F, T), (F, T, T), (F, T, F).
- **c)** (T, T, F), (T, F, T), (T, F, F), (F, T, F), (F, T, T).
- **d)** (T, T, T), (T, T, F), (T, F, T), (T, F, F), (F, T, F).

---

## Pregunta 4.5 — Prueba de transición de estado (K3)

Un inicio de sesión tiene tres estados: **Desconectado** (inicial), **Conectado** y **Bloqueado**. Las transiciones válidas son:

- T1: Desconectado, inicio correcto, pasa a Conectado.
- T2: Desconectado, inicio fallido que no es el tercer fallo consecutivo, se queda en Desconectado.
- T3: Desconectado, inicio fallido que es el tercer fallo consecutivo, pasa a Bloqueado.
- T4: Conectado, cerrar sesión, pasa a Desconectado.
- T5: Bloqueado, desbloqueo por soporte, pasa a Desconectado.

¿Cuál de las siguientes secuencias, que empieza en Desconectado, alcanza el 100 % de transiciones válidas en **un solo** caso de prueba?

- **a)** Inicio fallido, inicio fallido, inicio fallido, desbloqueo, inicio correcto, cerrar sesión.
- **b)** Inicio correcto, cerrar sesión, inicio fallido, inicio fallido, inicio fallido.
- **c)** Inicio fallido, inicio fallido, inicio fallido, inicio correcto, desbloqueo, cerrar sesión.
- **d)** Desbloqueo, inicio correcto, cerrar sesión.

---

## Pregunta 4.6 — Prueba de sentencia (K2)

Un equipo logra 100 % de cobertura de sentencia con su suite. ¿Qué afirmación es correcta?

- **a)** Todas las ramas de todas las decisiones se probaron en ambos sentidos.
- **b)** Cada sentencia ejecutable se ejecutó al menos una vez, pero eso no asegura que se hayan probado todas las ramas.
- **c)** No quedan defectos en el código.
- **d)** Se probó todo lo que pide la especificación.

---

## Pregunta 4.7 — Prueba de rama (K2)

¿Qué afirmación sobre la prueba de rama es correcta?

- **a)** Todo conjunto de casos que alcanza 100 % de ramas también alcanza 100 % de sentencias, pero no al revés.
- **b)** Solo cuentan las ramas de las decisiones `if`; los bucles no tienen ramas.
- **c)** Cubrir todas las sentencias garantiza cubrir todas las ramas.
- **d)** La cobertura de rama se calcula como sentencias ejecutadas entre decisiones existentes.

---

## Pregunta 4.8 — Valor de la caja blanca (K2)

¿Cuál de los siguientes es un valor de la prueba de caja blanca?

- **a)** Detecta los requisitos que el software no implementa.
- **b)** Solo sirve si la especificación está completa y actualizada.
- **c)** Solo puede aplicarse cuando el código ya se ejecuta en producción.
- **d)** Da una medida objetiva de la cobertura y la información para generar pruebas adicionales.

---

## Pregunta 4.9 — Predicción de errores (K2)

Antes de ejecutar nada, un probador anticipa qué errores aparecerán en el módulo de cupones. Para eso usa los fallos de versiones anteriores y los errores que suelen cometer los desarrolladores. ¿Qué técnica describe mejor este enfoque?

- **a)** Prueba de regresión.
- **b)** Prueba exploratoria.
- **c)** Prueba de caja blanca.
- **d)** Predicción de errores.

---

## Pregunta 4.10 — Prueba exploratoria (K2)

En una prueba exploratoria organizada en sesiones de tiempo fijo, ¿qué documento guía la sesión con sus objetivos?

- **a)** Un caso de prueba detallado, con pasos y resultados esperados fijos.
- **b)** Un contrato de prueba.
- **c)** Una lista de comprobación con preguntas de sí o no.
- **d)** El informe de compleción de prueba.

---

## Pregunta 4.11 — Prueba basada en lista de comprobación (K2)

Un equipo escribe una lista de comprobación para el proceso de pago. ¿Cuál de estos ítems es adecuado para la lista, según el syllabus?

- **a)** ¿El checkout funciona bien?
- **b)** Verificar automáticamente que el total suma los precios de los artículos.
- **c)** ¿El mensaje que aparece si la tarjeta es rechazada se entiende sin ayuda?
- **d)** ¿Están aprobados los criterios de entrada de la prueba?

---

## Pregunta 4.12 — Historias de usuario en colaboración (K2)

Según el syllabus, al escribir una historia de usuario en colaboración, ¿qué tres perspectivas debe reunir el equipo?

- **a)** Negocio, desarrollo y prueba.
- **b)** Negocio, diseño y finanzas.
- **c)** Desarrollo, operaciones y seguridad.
- **d)** Negocio, operaciones y soporte.

---

## Pregunta 4.13 — Formatos de criterios de aceptación (K2)

Un criterio se escribe como una tabla de entrada y salida: "cupón válido: descuento del 10 %; cupón vencido: rechazo; cupón ya usado: rechazo". ¿Cómo se clasifica este formato?

- **a)** Una historia de usuario.
- **b)** Orientado a escenarios (Dado, Cuando, Entonces).
- **c)** Formato personalizado no válido, porque no es uno de los dos más comunes.
- **d)** Orientado a reglas.

---

## Pregunta 4.14 — Desarrollo guiado por prueba de aceptación (K3)

Historia: "Como cliente registrado, quiero aplicar un cupón de descuento al carrito, para pagar menos."

Criterios de aceptación:

- CA1: un cupón válido descuenta el 10 % del subtotal de productos; el envío no se descuenta.
- CA2: un cupón vencido se rechaza con el mensaje "Cupón vencido" y el total no cambia.
- CA3: un cupón que el cliente ya usó se rechaza con el mensaje "Cupón ya utilizado" y el total no cambia.

Con el carrito de referencia (subtotal de 800 y envío de 100), aplicando ATDD, ¿qué conjunto de casos cumple las reglas del syllabus?

- **a)** CP-1 cupón válido (total de 820), CP-2 cupón vencido (total de 900) y CP-3 cupón vencido con otro carrito (total de 950).
- **b)** CP-1 cupón válido (total de 820), CP-2 cupón vencido (total de 900) y CP-3 cupón ya usado (total de 900).
- **c)** CP-1 cupón válido (total de 820), CP-2 cupón vencido (total de 900), CP-3 cupón ya usado (total de 900) y CP-4 compartir el cupón por WhatsApp.
- **d)** CP-1 cupón válido aplicado al total con envío (total de 810), CP-2 cupón vencido (total de 900) y CP-3 cupón ya usado (total de 900).

---

## ✅ Respuestas explicadas

| Pregunta | 4.1 | 4.2 | 4.3 | 4.4 | 4.5 |
|----------|:---:|:---:|:---:|:---:|:---:|
| **Respuesta** | c | b | c | d | a |

| Pregunta | 4.6 | 4.7 | 4.8 | 4.9 | 4.10 |
|----------|:---:|:---:|:---:|:---:|:----:|
| **Respuesta** | b | a | d | d | b |

| Pregunta | 4.11 | 4.12 | 4.13 | 4.14 |
|----------|:----:|:----:|:----:|:----:|
| **Respuesta** | c | a | d | b |

### 4.1 — Respuesta: c

Derivar casos de la especificación, sin referirse a la estructura interna, es la caja negra.

- **a)** Las técnicas basadas en la experiencia se apoyan en el conocimiento y la experiencia del probador.
- **b)** La caja blanca se basa en la estructura interna del objeto de prueba.
- **d)** La prueba de regresión no es una de las tres familias de técnicas del syllabus.

Repasa: [Panorama de las técnicas de prueba](/docs/istqb/m4-01-panorama-de-tecnicas)

### 4.2 — Respuesta: b

Particiones: P1 = enteros de 0 o menos (inválida); P2 = enteros de 1 a 500 (válida); P3 = enteros de 501 o más (inválida); P4 = entradas que no son enteros (inválida). Hay 4 elementos de cobertura, y el 100 % exige ejercitar las 4.

- **b)** −5 (P1), 250 (P2), 600 (P3) y "abc" (P4): 4 de 4 = 100 %.
- **a)** −5 y 0 (P1), 250 (P2), 501 (P3). No hay P4: 3 de 4 = 75 %.
- **c)** 1 y 500 (P2), "abc" y "xyz" (P4). No hay P1 ni P3: 2 de 4 = 50 %.
- **d)** −5 (P1), 1 y 2 (P2), 600 (P3). No hay P4: 3 de 4 = 75 %.

Repasa: [Partición de equivalencia y análisis del valor frontera](/docs/istqb/m4-02-particion-y-valores-frontera)

### 4.3 — Respuesta: c

Particiones ordenadas: P1 = 49 o menos (inválida, con máximo 49); P2 = 50 a 99 (válida, mínimo 50 y máximo 99); P3 = 100 o más (inválida, con mínimo 100). Valores frontera: 49, 50, 99 y 100.

En 3 valores, cada frontera aporta sus dos vecinos: 49 → 48, 49, 50; 50 → 49, 50, 51; 99 → 98, 99, 100; 100 → 99, 100, 101. Conjunto: {48, 49, 50, 51, 98, 99, 100, 101}, es decir, 8 elementos. Con los ocho valores, la cobertura es 8 de 8 = 100 %.

- **a)** Cubre 4 de 8 (50 %): no incluye 49 ni 100, ni sus vecinos 48 y 101.
- **b)** Cubre 6 de 8 (75 %): no incluye 48 ni 98.
- **d)** Es el conjunto de 2 valores: cubre 4 de 8 (50 %) en la versión de 3 valores.

Repasa: [Partición de equivalencia y análisis del valor frontera](/docs/istqb/m4-02-particion-y-valores-frontera)

### 4.4 — Respuesta: d

Combinaciones posibles: 2 elevado a 3 = 8. Son infactibles tres de ellas: (F, F, T) y (F, F, F), porque todo pedido tiene al menos un producto; y (F, T, T), porque un pedido solo digital no puede tener envío a domicilio. Quedan 5 columnas factibles: (T, T, T), (T, T, F), (T, F, T), (T, F, F) y (F, T, F). Como cada caso cubre una sola columna, el mínimo es 5 casos, uno por columna factible.

- **d)** Es exactamente ese conjunto de 5.
- **a)** Incluye (F, F, T), que es infactible, y omite (F, T, F).
- **b)** Incluye (F, T, T), que es infactible, y omite (T, F, F).
- **c)** Incluye (F, T, T), que es infactible, y omite (T, T, T).

Repasa: [Tablas de decisión y transición de estado](/docs/istqb/m4-03-tablas-de-decision-y-transicion-de-estado)

### 4.5 — Respuesta: a

Las 5 transiciones válidas se recorren en un solo camino: inicio fallido (T2, primer fallo), inicio fallido (T2, segundo fallo), inicio fallido (T3, tercer fallo, pasa a Bloqueado), desbloqueo (T5, pasa a Desconectado), inicio correcto (T1, pasa a Conectado) y cerrar sesión (T4, pasa a Desconectado). Cobertura: 5 de 5 = 100 %.

- **b)** Inicio correcto (T1), cerrar sesión (T4), y tres fallos (T2, T2 y T3). Falta T5: 4 de 5 = 80 %.
- **c)** Tres fallos (T2, T2 y T3), luego un inicio correcto desde Bloqueado (inválido), desbloqueo (T5) y cerrar sesión desde Desconectado (inválido). Válidas cubiertas: 3 de 5 = 60 %.
- **d)** Desbloqueo desde Desconectado (inválido), inicio correcto (T1) y cerrar sesión (T4). Cubre 2 de 5 = 40 %.

Repasa: [Tablas de decisión y transición de estado](/docs/istqb/m4-03-tablas-de-decision-y-transicion-de-estado)

### 4.6 — Respuesta: b

100 % de sentencia significa que cada sentencia ejecutable se ejecutó al menos una vez. No garantiza que se hayan ejercitado todas las decisiones, y por tanto puede no ejercitar todas las ramas.

- **a)** Confunde la cobertura de sentencia con la de rama.
- **c)** Ejecutar una sentencia no garantiza detectar todos sus defectos.
- **d)** La cobertura de sentencia no mide la especificación; mide el código.

Repasa: [Caja blanca: sentencia y rama](/docs/istqb/m4-04-caja-blanca)

### 4.7 — Respuesta: a

Cualquier conjunto con 100 % de ramas también logra 100 % de sentencias, pero no al revés.

- **b)** Los bucles tienen ramas: la salida o la continuación del bucle son ramas condicionales.
- **c)** Es al revés: 100 % de sentencia no garantiza 100 % de rama.
- **d)** Esa fórmula no corresponde a la definición: la cobertura de rama es ramas ejercitadas entre total de ramas.

Repasa: [Caja blanca: sentencia y rama](/docs/istqb/m4-04-caja-blanca)

### 4.8 — Respuesta: d

La caja blanca mide la cobertura del código de forma objetiva y da información para crear pruebas adicionales que la aumenten.

- **a)** Es un límite: si el software no implementa un requisito, la caja blanca puede no detectar ese defecto por omisión.
- **b)** Es una fortaleza: funciona aunque la especificación sea vaga, esté desactualizada o incompleta.
- **c)** Puede usarse en prueba estática, por ejemplo en revisiones en seco o sobre pseudocódigo.

Repasa: [Caja blanca: sentencia y rama](/docs/istqb/m4-04-caja-blanca)

### 4.9 — Respuesta: d

Anticipar errores antes de ejecutar, a partir de fallos pasados y de errores típicos de los desarrolladores, es predicción de errores.

- **a)** La prueba de regresión comprueba que un cambio no causó efectos adversos; no es una técnica basada en la experiencia.
- **b)** En la exploratoria las pruebas se diseñan y ejecutan al mismo tiempo, no antes.
- **c)** La caja blanca se basa en la estructura del código, no en la experiencia del probador.

Repasa: [Técnicas basadas en la experiencia](/docs/istqb/m4-05-basadas-en-la-experiencia)

### 4.10 — Respuesta: b

El contrato de prueba (*test charter*) contiene los objetivos de prueba que guían la sesión.

- **a)** En la exploratoria no se parte de casos detallados predefinidos.
- **c)** Una lista de comprobación pertenece a la prueba basada en lista de comprobación, no a la exploratoria.
- **d)** El informe de compleción se produce al cerrar, no guía la sesión.

Repasa: [Técnicas basadas en la experiencia](/docs/istqb/m4-05-basadas-en-la-experiencia)

### 4.11 — Respuesta: c

Es una pregunta concreta, que se comprueba de forma directa y no se puede automatizar del todo.

- **a)** Es demasiado general.
- **b)** Es un ítem que se puede comprobar automáticamente, y el syllabus pide excluirlo de la lista.
- **d)** Son criterios de entrada, que el syllabus pide no incluir en la lista.

Repasa: [Técnicas basadas en la experiencia](/docs/istqb/m4-05-basadas-en-la-experiencia)

### 4.12 — Respuesta: a

El syllabus indica que, al escribir la historia, el equipo considera tres perspectivas: negocio, desarrollo y prueba.

- **b)**, **c)** y **d)** mezclan perspectivas que no son las tres del syllabus, y omiten la de prueba o la de desarrollo.

Repasa: [Enfoques basados en la colaboración](/docs/istqb/m4-06-basados-en-la-colaboracion)

### 4.13 — Respuesta: d

Una tabla de entrada y salida es un formato orientado a reglas, y el syllabus lo menciona expresamente.

- **a)** Esto es un criterio, no una historia de usuario.
- **b)** El formato orientado a escenarios usa Dado, Cuando y Entonces.
- **c)** Los formatos personalizados son válidos si están bien definidos y no son ambiguos.

Repasa: [Enfoques basados en la colaboración](/docs/istqb/m4-06-basados-en-la-colaboracion)

### 4.14 — Respuesta: b

Derivación. Orden: primero positivos, después negativos. Un caso por característica: CA1 (CP-1, total de 820 = 900 − 80), CA2 (CP-2, total de 900) y CA3 (CP-3, total de 900). Se cubren 3 de 3 criterios, ningún caso repite una característica y ninguno va más allá de la historia.

- **a)** CP-2 y CP-3 describen la misma característica (CA2), y CA3 queda sin cubrir.
- **c)** CP-4 prueba algo que la historia no pide: va más allá de ella.
- **d)** Aplica el descuento al total con envío (900 × 0.9 = 810). Eso contradice CA1, que dice que el envío no se descuenta.

Repasa: [Enfoques basados en la colaboración](/docs/istqb/m4-06-basados-en-la-colaboracion)

---

## ✅ Checklist de salida del Módulo 4

- [ ] Acerté al menos 10 de las 14 preguntas, y entiendo por qué fallé las demás.
- [ ] Puedo distinguir caja negra, caja blanca y basada en la experiencia, y decir de dónde sale cada caso.
- [ ] Sé derivar casos con partición de equivalencia y con análisis del valor frontera, incluidas las dos versiones de la cobertura.
- [ ] Sé construir una tabla de decisión, marcar las combinaciones infactibles y calcular la cobertura.
- [ ] Sé derivar casos desde un diagrama o una tabla de estados, y distingo los tres criterios de cobertura.
- [ ] Explico la cobertura de sentencia y la de rama, y por qué la segunda contiene a la primera.
- [ ] Explico la predicción de errores, la prueba exploratoria y la prueba basada en lista de comprobación.
- [ ] Puedo escribir una historia de usuario en colaboración y clasificar criterios de aceptación.
- [ ] Derivo casos de ATDD en el orden correcto, sin repetir características ni salirme de la historia.

Si marcaste todo ✅, pasa al [Módulo 5: Gestión de las actividades de prueba](/docs/istqb/m5-00-overview).
