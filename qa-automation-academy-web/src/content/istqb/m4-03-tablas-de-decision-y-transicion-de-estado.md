# 3. Tablas de decisión y transición de estado

> 📖 **Syllabus CTFL v4.0:** secciones 4.2.3 y 4.2.4 · objetivos FL-4.2.3 (K3) y FL-4.2.4 (K3)

Las reglas de negocio (descuentos, envíos, permisos) rara vez dependen de una sola condición. Dos técnicas de caja negra están pensadas para eso: la **prueba de tabla de decisión** (*decision table testing*), que trabaja con combinaciones de condiciones, y la **prueba de transición de estado** (*state transition testing*), que trabaja con la historia de un objeto a lo largo del tiempo.

## Prueba de tabla de decisión (*decision table testing*)

- Sirve para requisitos que especifican cómo **combinaciones** de condiciones producen resultados distintos. Es una forma eficaz de registrar lógica compleja, como las reglas de negocio.
- Las **condiciones** y las **acciones** resultantes son las **filas** de la tabla. Cada **columna** es una regla de decisión: una combinación única de condiciones con sus acciones.
- Notación: en las condiciones, **T** es que se cumple, **F** que no se cumple, **-** que es irrelevante para el resultado y **N/A** que la condición es infactible para esa regla. En las acciones, **X** es que la acción debe ocurrir y en blanco que no debe ocurrir.
- En una tabla de *entrada limitada* (*limited-entry*) todos los valores son booleanos. En una de *entrada extendida* (*extended-entry*) algunos valores pueden ser rangos, particiones o valores discretos.
- La tabla completa tiene una columna por cada combinación. Se simplifica borrando las columnas infactibles, y se puede minimizar uniendo columnas en las que algunas condiciones no afectan el resultado. El algoritmo de minimización queda fuera del syllabus.
- Los **elementos de cobertura** (*coverage items*) son las columnas con combinaciones factibles. La **cobertura** (*coverage*) es:

> columnas ejercitadas / columnas factibles × 100

**Fortalezas:** es sistemática, encuentra combinaciones que se pasarían por alto y ayuda a detectar **huecos o contradicciones** en los requisitos. **Límite:** el número de reglas crece exponencialmente con el número de condiciones. Con muchas condiciones se usa una tabla minimizada o una [prueba basada en el riesgo (*risk-based testing*)](/docs/istqb/m5-00-overview).

## Ejemplo trabajado: tabla de decisión

> **Especificación (envío y bienvenida):**
>
> - C1: el total del carrito es de 500 o más.
> - C2: el cliente es premium.
> - C3: es la primera compra del cliente.
> - A1: envío gratis. A2: descuento de bienvenida del 10 %.
> - A1 ocurre si C1 o C2 (o ambas). A2 ocurre si C3.
> - Para ser premium hay que haber comprado antes, así que un cliente premium no puede estar en su primera compra.

| Paso | Qué hacemos | Resultado |
|------|-------------|-----------|
| 1 | Listar condiciones y acciones | 3 condiciones (C1 a C3) y 2 acciones (A1 y A2) |
| 2 | Generar todas las combinaciones | 2 elevado a 3 = 8 reglas (R1 a R8) |
| 3 | Marcar las infactibles | C2 y C3 no pueden ser ambas T. Son R1 y R5 |
| 4 | Borrar las infactibles | Quedan 6 columnas factibles = 6 elementos de cobertura |
| 5 | Derivar un caso por columna factible | Ver la tabla de casos |
| 6 | Calcular la cobertura | Columnas ejercitadas / 6 |

Tabla completa, con las condiciones y las acciones en las filas y una regla por columna:

| | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 |
|---|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| **C1** Total de 500 o más | T | T | T | T | F | F | F | F |
| **C2** Cliente premium | T | T | F | F | T | T | F | F |
| **C3** Primera compra | T | F | T | F | T | F | T | F |
| ¿Combinación factible? | No | Sí | Sí | Sí | No | Sí | Sí | Sí |
| **A1** Envío gratis | | X | X | X | | X | | |
| **A2** Descuento del 10 % | | | X | | | | X | |

Las columnas R1 y R5 se borran, porque combinan premium con primera compra. Las otras seis son los elementos de cobertura, y cada una se convierte en un caso:

| Caso | Regla | Total del carrito | Premium | Primera compra | Resultado esperado (*expected result*) |
|------|-------|-------------------|:-------:|:--------------:|--------------------|
| DT-1 | R2 | $650 | Sí | No | Envío gratis, sin descuento |
| DT-2 | R3 | $600 | No | Sí | Envío gratis, con 10 % de descuento |
| DT-3 | R4 | $700 | No | No | Envío gratis, sin descuento |
| DT-4 | R6 | $300 | Sí | No | Envío gratis, sin descuento |
| DT-5 | R7 | $300 | No | Sí | Se cobra el envío, con 10 % de descuento |
| DT-6 | R8 | $300 | No | No | Se cobra el envío, sin descuento |

Cobertura: 6 de 6 columnas = **100 %**. Si omites DT-4, cubres 5 de 6 (≈ 83 %).

> 💡 **Tip:** construir la tabla te mostró algo que el requisito no decía con claridad: "premium" y "primera compra" no pueden coincidir. Si el negocio dijera que sí pueden, la tabla te obligaría a definir qué pasa. Eso es lo que significa que la técnica encuentre contradicciones.

Si mañana se añade una cuarta condición, la tabla completa pasa de 8 a 16 reglas.

## Prueba de transición de estado (*state transition testing*)

- Un **diagrama de estados** (*state diagram*) muestra los estados posibles y las transiciones válidas entre ellos. Una transición la inicia un **evento** (*event*), que puede tener una **condición de guarda** (*guard condition*). Las transiciones se asumen instantáneas y a veces provocan una acción.
- La sintaxis habitual es `evento [condición de guarda] / acción`. La guarda y la acción pueden omitirse si no existen o no son relevantes para el probador (*tester*).
- Una **tabla de estados** (*state table*) es un modelo equivalente: las filas son los estados y las columnas son los eventos (con sus guardas). Cada celda contiene la transición: estado destino y acción. La tabla **muestra las transiciones inválidas** como celdas vacías; el diagrama no las muestra.
- Un caso de prueba (*test case*) basado en un diagrama o una tabla es una **secuencia de eventos**, que produce una secuencia de cambios de estado. Un caso suele cubrir varias transiciones.

> 💡 **Sobre los términos:** "condición de guarda" es la traducción que usa esta guía para *guard condition*.

Hay tres criterios de cobertura (*coverage criteria*):

| Criterio | Elementos de cobertura | Para llegar al 100 % |
|----------|------------------------|----------------------|
| Cobertura de todos los estados (*all states coverage*) | Los estados | Ejercitar todos los estados |
| Cobertura de transiciones válidas (*valid transitions coverage*, también llamada *0-switch coverage*) | Cada transición válida | Ejercitar todas las transiciones válidas |
| Cobertura de todas las transiciones (*all transitions coverage*) | Todas las transiciones de la tabla de estados, válidas e inválidas | Ejercitar todas las válidas e intentar todas las inválidas |

Al intentar las transiciones inválidas, conviene probar **una sola por caso de prueba**. Así evitas el **enmascaramiento de defectos** (*defect masking*): una situación en la que un defecto impide detectar otro.

La cobertura de todos los estados es la más débil, porque se puede lograr sin ejercitar todas las transiciones. La de transiciones válidas es la más usada. El 100 % de transiciones válidas garantiza el 100 % de estados. El 100 % de todas las transiciones garantiza los otros dos, y el syllabus lo considera un mínimo para el software crítico para la misión o para la seguridad física (*safety*).

## Ejemplo trabajado: transición de estado

Modelamos el ciclo de un pedido en línea. El estado inicial es *Pendiente de pago*. Para que la tabla sea pequeña, este modelo no usa condiciones de guarda.

| ID | Desde | Evento / acción | Hacia |
|----|-------|--------------------------|-------|
| T1 | Pendiente de pago | pagar / enviar confirmación | Pagado |
| T2 | Pagado | despachar / generar guía de envío | Enviado |
| T3 | Enviado | confirmar entrega | Entregado |
| T4 | Pendiente de pago | cancelar | Cancelado |
| T5 | Pagado | cancelar / reembolsar | Cancelado |

Tabla de estados (en una tabla real, las celdas vacías van vacías; aquí usamos un guion):

| Estado | pagar | despachar | confirmar entrega | cancelar |
|--------|-----------------------|-----------|-------------------|----------|
| Pendiente de pago | Pagado (T1) | - | - | Cancelado (T4) |
| Pagado | - | Enviado (T2) | - | Cancelado (T5) |
| Enviado | - | - | Entregado (T3) | - |
| Entregado | - | - | - | - |
| Cancelado | - | - | - | - |

Hay 5 estados, 5 transiciones válidas y 5 × 4 = 20 celdas. Por tanto hay 20 − 5 = **15 transiciones inválidas**.

**Todos los estados.** *Entregado* y *Cancelado* no tienen salidas válidas, así que ningún camino pasa por los dos. Necesitas dos casos:

- Caso A: T1, T2, T3. Visita *Pendiente de pago*, *Pagado*, *Enviado* y *Entregado*: 4 de 5 = 80 %.
- Caso B: T4. Visita *Cancelado*: 5 de 5 = **100 %** con 2 casos.

**Transiciones válidas.** T3 solo aparece en el camino T1-T2-T3, T5 solo en T1-T5 y T4 solo en su propio camino. Como ningún camino puede combinar esos tres, necesitas tres casos:

- T1, T2, T3
- T1, T5
- T4

Cobertura: 5 de 5 = **100 %** con 3 casos.

**Todas las transiciones.** Aquí también cuentan las 15 inválidas. Con la regla de **un intento inválido por caso**, cada transición inválida necesita su propio caso. Son 15 casos como mínimo:

| Caso | Camino válido | Intento inválido |
|------|---------------|------------------|
| 1 | (ninguno) | despachar en *Pendiente de pago* |
| 2 | (ninguno) | confirmar entrega en *Pendiente de pago* |
| 3 | T1 | pagar en *Pagado* |
| 4 | T1 | confirmar entrega en *Pagado* |
| 5 | T1, T2 | pagar en *Enviado* |
| 6 | T1, T2 | despachar en *Enviado* |
| 7 | T1, T2 | cancelar en *Enviado* |
| 8 | T1, T2, T3 | pagar en *Entregado* |
| 9 | T1, T2, T3 | despachar en *Entregado* |
| 10 | T1, T2, T3 | confirmar entrega en *Entregado* |
| 11 | T1, T2, T3 | cancelar en *Entregado* |
| 12 | T1, T5 | pagar en *Cancelado* |
| 13 | T4 | despachar en *Cancelado* |
| 14 | T4 | confirmar entrega en *Cancelado* |
| 15 | T4 | cancelar en *Cancelado* |

Cobertura: las transiciones válidas aparecen en los casos 3 a 12 (T1), 5 a 11 (T2), 8 a 11 (T3), 13 a 15 (T4) y 12 (T5). Las 15 inválidas aparecen una vez cada una. Total: 20 de 20 = **100 %**.

| Criterio | Casos mínimos | Cobertura lograda |
|----------|:-------------:|-------------------|
| Todos los estados | 2 | 5 de 5 |
| Transiciones válidas | 3 | 5 de 5 |
| Todas las transiciones | 15 | 20 de 20 |

> 🎯 **En el examen:** los objetivos piden **usar** (K3) ambas técnicas para derivar casos. Practica tres pasos: contar las combinaciones o las celdas, marcar lo infactible o lo inválido, y construir el conjunto mínimo que cubre el criterio pedido.

> ⚠️ **Cuidado:** en la tabla de estados, las celdas vacías son transiciones **inválidas**, no datos faltantes. Son justo lo que el criterio de todas las transiciones te pide intentar.

**Moraleja:** con tablas de decisión piensas en combinaciones de condiciones; con transiciones de estado, en secuencias de eventos. En ambos casos el número de posibilidades crece rápido, y tu trabajo es encontrar el conjunto pequeño que cubre lo que importa.
