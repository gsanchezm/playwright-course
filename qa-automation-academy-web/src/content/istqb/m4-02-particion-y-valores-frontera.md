# 2. Partición de equivalencia y análisis del valor frontera

> 📖 **Syllabus CTFL v4.0:** secciones 4.2.1 y 4.2.2 · objetivos FL-4.2.1 (K3) y FL-4.2.2 (K3)

Las dos técnicas de esta lección son de caja negra y trabajan con el mismo tipo de dato: un valor de entrada con un rango válido. Las usaremos sobre un solo ejemplo para que puedas compararlas.

## El caso que vamos a usar

> **Especificación:** el campo *cantidad* de una línea de pedido acepta enteros de 1 a 10 unidades. El cero, los negativos, los valores de 11 en adelante y el texto se rechazan con el mensaje "Cantidad no válida".

> 💡 **Tip:** dejamos fuera los decimales para que el ejemplo sea corto. En un caso real también tendrías que decidir qué pasa con `2.5`.

## Partición de equivalencia (*equivalence partitioning*)

La idea: esperamos que todos los valores de una misma partición se procesen igual. Si un caso que usa un valor de la partición detecta un defecto (*defect*), otro caso con cualquier otro valor de esa partición debería detectarlo también. Por eso **basta un caso por partición**.

- Una **partición de equivalencia** (*equivalence partition*) es un subconjunto del dominio de valores que el objeto debe tratar igual según su especificación.
- Una partición **válida** agrupa los valores que deben procesarse. Una partición **inválida** agrupa los valores que deben rechazarse o ignorarse, o para los que la especificación no define ningún procesamiento.
- Las particiones pueden salir de entradas, salidas, configuración, valores internos, valores de tiempo o parámetros de interfaz.
- No se solapan, no están vacías, y pueden ser continuas o discretas, ordenadas o no, finitas o infinitas.

En EP, los **elementos de cobertura** (*coverage items*) son las particiones. Para llegar al 100 % hay que ejercitar **todas**, también las inválidas. La **cobertura** (*coverage*) es:

> particiones ejercitadas por al menos un caso / total de particiones identificadas × 100

Si el objeto tiene varios conjuntos de particiones (por ejemplo, dos campos), la **cobertura de cada elección** (*each choice coverage*) exige que cada partición de cada conjunto aparezca al menos una vez. No considera combinaciones entre conjuntos.

## Ejemplo trabajado: partición de equivalencia

| Paso | Qué hacemos | Resultado |
|------|-------------|-----------|
| 1 | Identificar la entrada y su dominio | Un solo campo, *cantidad*. El dominio son todos los valores que el campo puede recibir |
| 2 | Dividir el dominio en particiones | P1: 0 o menos. P2: 1 a 10. P3: 11 o más. P4: texto |
| 3 | Marcar válidas e inválidas | P2 es válida. P1, P3 y P4 son inválidas |
| 4 | Contar los elementos de cobertura | 4 particiones = 4 elementos |
| 5 | Elegir un representante por partición | Ver la tabla de casos |
| 6 | Calcular la cobertura | Particiones ejercitadas / 4 |

| Caso | Entrada | Partición | Resultado esperado (*expected result*) |
|------|---------|-----------|--------------------|
| EP-1 | `-2` | P1 (inválida) | Rechaza con "Cantidad no válida" |
| EP-2 | `5` | P2 (válida) | Acepta la cantidad |
| EP-3 | `15` | P3 (inválida) | Rechaza con "Cantidad no válida" |
| EP-4 | `"abc"` | P4 (inválida) | Rechaza con "Cantidad no válida" |

Con los cuatro casos ejercitas 4 de 4 particiones: **cobertura del 100 %**.

> 💡 **Tip:** en EP cualquier valor de la partición sirve como representante: `-2` o `-50` prueban lo mismo. Esa es la idea de un representante por partición.

¿Y si ejecutas solo algunos casos?

| Casos ejecutados | Particiones ejercitadas | Cobertura |
|------------------|-------------------------|-----------|
| EP-2 y EP-3 | P2 y P3 | 2 de 4 = 50 % |
| EP-1, EP-2 y EP-3 | P1, P2 y P3 | 3 de 4 = 75 % |

## Análisis del valor frontera (*boundary value analysis*)

Es una técnica de caja negra en la que los casos se diseñan a partir de **valores frontera** (*boundary values*): el mínimo y el máximo de una partición de equivalencia **ordenada**.

- Solo se puede usar con particiones ordenadas, como un rango numérico. Las particiones de texto no lo son.
- Los valores frontera de una partición son su mínimo y su máximo.
- Se enfoca en las fronteras porque los desarrolladores tienen más probabilidad de equivocarse justo ahí. Los defectos típicos aparecen cuando el límite implementado queda por encima o por debajo de la posición prevista, o cuando se omite del todo.

Hay dos versiones. En ambas, cada valor frontera genera elementos de cobertura:

| Versión | Elementos de cobertura por cada valor frontera | Cobertura |
|---------|-----------------------------------------------|-----------|
| **2 valores** (*2-value BVA*) | El valor frontera y su vecino más cercano de la partición adyacente | Valores frontera ejercitados / total de valores frontera |
| **3 valores** (*3-value BVA*) | El valor frontera y sus dos vecinos | Valores frontera y vecinos ejercitados / total de valores frontera y vecinos |

> ⚠️ **Cuidado:** en la versión de 3 valores, algunos elementos de cobertura **no son** valores frontera: son los vecinos. Esa es precisamente su ventaja, como verás más abajo.

## Ejemplo trabajado: análisis del valor frontera

Usamos el mismo campo. BVA solo aplica a las particiones ordenadas, así que P4 (texto) queda fuera.

| Paso | Qué hacemos | Resultado |
|------|-------------|-----------|
| 1 | Tomar las particiones ordenadas | P1 (0 o menos), P2 (1 a 10), P3 (11 o más) |
| 2 | Identificar el mínimo y el máximo de cada partición | P1: máximo 0. P2: mínimo 1 y máximo 10. P3: mínimo 11. Una partición sin mínimo (o sin máximo) solo tiene el extremo que sí existe |
| 3 | Listar los valores frontera | **0, 1, 10 y 11**: 4 valores frontera |
| 4 | Derivar los elementos de cobertura en 2 valores | 0 con 1; 1 con 0; 10 con 11; 11 con 10. Conjunto: {0, 1, 10, 11} |
| 5 | Derivar los elementos de cobertura en 3 valores | 0 con -1 y 1; 1 con 0 y 2; 10 con 9 y 11; 11 con 10 y 12. Conjunto: {-1, 0, 1, 2, 9, 10, 11, 12}: 8 elementos |
| 6 | Elegir los casos | 2 valores: 4 casos. 3 valores: 8 casos |

**Casos de 2 valores:**

| Caso | Entrada | Resultado esperado | Frontera que ejercita |
|------|---------|--------------------|-----------------------|
| BV2-1 | `0` | Rechaza | 0 (con su vecino 1) |
| BV2-2 | `1` | Acepta | 1 |
| BV2-3 | `10` | Acepta | 10 |
| BV2-4 | `11` | Rechaza | 11 (con su vecino 10) |

Cobertura: 4 de 4 valores frontera = **100 %**. Si solo ejecutas 0, 1 y 10, cubres 3 de 4 = 75 %.

**Casos de 3 valores:**

| Entrada | Resultado esperado | Tipo de elemento |
|---------|--------------------|------------------|
| `-1` | Rechaza | Vecino de 0 |
| `0` | Rechaza | Valor frontera |
| `1` | Acepta | Valor frontera |
| `2` | Acepta | Vecino de 1 |
| `9` | Acepta | Vecino de 10 |
| `10` | Acepta | Valor frontera |
| `11` | Rechaza | Valor frontera |
| `12` | Rechaza | Vecino de 11 |

Cobertura: 8 de 8 elementos = **100 %**.

> ⚠️ **Cuidado:** fíjate en que `-1` y `12` también cuentan. El 0 y el 11 son valores frontera, porque son el máximo y el mínimo de las particiones inválidas, y en la versión de 3 valores cada valor frontera aporta sus dos vecinos.

### ¿Por qué la versión de 3 valores es más rigurosa?

El syllabus lo ilustra con una decisión de la forma `x ≤ 10` que se implementa de forma incorrecta como `x = 10`. Con los casos de 2 valores (10 y 11), las dos versiones dan el mismo resultado: el defecto no se detecta. El valor 9, que sale de la versión de 3 valores, sí lo detecta, porque la versión correcta acepta 9 y la incorrecta lo rechaza.

> 🎯 **En el examen:** los objetivos piden **usar** (K3): dado un requisito, tienes que derivar los casos. No basta con reconocer las técnicas. Pasa de la especificación a las particiones, a los valores frontera y a la cobertura. Antes de seguir, repite el ejemplo con otra regla, por ejemplo "de 50 a 99 unidades".

> 💡 **Tip:** para no confundirte, pregúntate: con EP, ¿cuántas **particiones** hay?; con BVA, ¿cuántos **valores frontera** y vecinos hay?

**Moraleja:** la partición de equivalencia te dice qué clases de valores existen y te obliga a probar una de cada clase. El análisis del valor frontera (*boundary value analysis*) te dice dónde es más probable equivocarse: en los bordes.
