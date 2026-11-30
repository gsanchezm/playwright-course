# 4. Caja blanca: sentencia y rama

> 📖 **Syllabus CTFL v4.0:** sección 4.3 · objetivos FL-4.3.1 (K2), FL-4.3.2 (K2) y FL-4.3.3 (K2)

Las técnicas de las lecciones 2 y 3 miran lo que el software **promete**. La caja blanca mira cómo lo **hace**: su estructura interna y su procesamiento. A diferencia de la caja negra, aquí el probador (*tester*) se apoya en el código del objeto de prueba (*test object*).

El syllabus se centra en dos técnicas de prueba de caja blanca (*white-box test techniques*): la prueba de sentencia (*statement testing*) y la prueba de rama (*branch testing*). Existen técnicas más rigurosas para entornos de seguridad crítica, pero quedan fuera del syllabus.

## Un ejemplo de código

```ts
function calcularEnvio(total: number, esPremium: boolean): number {
  let envio = 80;                    // S1: sentencia
  if (total >= 500 || esPremium) {   // D1: decisión (sentencia if)
    envio = 0;                       // S2: sentencia
  }
  return envio;                      // S3: sentencia
}
```

La función cobra 80 de envío, salvo que el total sea de 500 o más, o que el cliente sea premium. Es la misma regla de la lección 3.

## Prueba de sentencia (*statement testing*) y cobertura de sentencia (*statement coverage*)

- En la prueba de sentencia, los **elementos de cobertura** (*coverage items*) son las **sentencias ejecutables**. El objetivo es diseñar casos que ejerciten sentencias hasta alcanzar un nivel de cobertura aceptable.
- La **cobertura** (*coverage*) es:

> sentencias ejercitadas por los casos / total de sentencias ejecutables × 100

- Con 100 %, cada sentencia se ejecutó al menos una vez. Así, una sentencia que contiene un defecto (*defect*) se ejecutará, y puede provocar un fallo (*failure*) que lo evidencie.
- Pero no garantiza detectar todos los defectos. Por ejemplo, una división por cero solo falla cuando el denominador vale cero:

```ts
function promedio(total: number, cantidad: number): number {
  return total / cantidad;   // una sola sentencia
}
```

Con `cantidad = 5` la única sentencia se ejecuta, y tienes 100 % de sentencia. El caso `cantidad = 0`, que es el que falla, nunca se prueba.

- Además, 100 % de sentencia **no asegura** que se hayan probado todas las decisiones: puede que no se ejerciten todas las ramas (*branches*).

## Prueba de rama (*branch testing*) y cobertura de rama (*branch coverage*)

- Una **rama** (*branch*) es una transferencia de control entre dos nodos consecutivos del grafo de flujo de control (*control flow graph*) del objeto de prueba. El **flujo de control** (*control flow*) es la secuencia en que se ejecutan las operaciones.
- Una rama puede ser **incondicional** (código en línea recta) o **condicional** (el resultado de una decisión).
- Los elementos de cobertura son **todas** las ramas, incondicionales y condicionales. La cobertura es:

> ramas ejercitadas por los casos / total de ramas × 100

- Las ramas condicionales suelen corresponder al resultado verdadero o falso de un "si... entonces", a un resultado de `switch`/`case`, o a la decisión de salir o continuar en un bucle.
- La cobertura de rama (*branch coverage*) **incluye** la de sentencia. Cualquier conjunto de casos con 100 % de rama también logra 100 % de sentencia, pero no al revés.
- Tampoco garantiza encontrar defectos que solo aparecen al recorrer un camino específico del código.

> ⚠️ **Cuidado:** en la definición del syllabus, las transferencias **incondicionales** también cuentan como ramas. Eso cambia el denominador. Si cuentas solo los `if`, tu cobertura no coincidirá con la del syllabus.

## Ejemplo trabajado: cobertura de sentencia y de rama

**Paso 1. Contar las sentencias ejecutables.** Son S1, D1 (el `if`), S2 y S3: 4 en total. Contamos el `if` como sentencia. Otras herramientas pueden contar distinto, así que conviene fijar la regla antes de comparar números.

**Paso 2. Listar las ramas del grafo de flujo de control.** Los nodos son S1, D1, S2 y S3. Inicio y fin no se cuentan.

- b1: S1 → D1 (incondicional)
- b2: D1 → S2 (condicional, resultado verdadero)
- b3: D1 → S3 (condicional, resultado falso)
- b4: S2 → S3 (incondicional)

**Paso 3. Total de ramas:** 4. El número depende de cómo dibujes el grafo, es decir, de qué cuentas como nodo. Lo que no cambia es la conclusión: qué ramas quedan sin ejercitar.

**Paso 4. Recorrer los casos.**

| Caso | Entrada | Camino | Sentencias ejecutadas | Ramas ejecutadas |
|------|---------|--------|-----------------------|------------------|
| T1 | total 600, premium no | D1 verdadero, luego S2 y S3 | S1, D1, S2, S3: 4 de 4 | b1, b2, b4: 3 de 4 |
| T2 | total 100, premium no | D1 falso, luego S3 | S1, D1, S3: 3 de 4 | b1, b3: 2 de 4 |
| T3 | total 100, premium sí | D1 verdadero, luego S2 y S3 | S1, D1, S2, S3: 4 de 4 | b1, b2, b4: 3 de 4 |

**Paso 5. Calcular la cobertura de cada conjunto:**

| Conjunto de casos | Cobertura de sentencia (*statement coverage*) | Cobertura de rama (*branch coverage*) |
|-------------------|------------------------|-------------------|
| T1 | 4 de 4 = **100 %** | 3 de 4 = **75 %** |
| T2 | 3 de 4 = 75 % | 2 de 4 = 50 % |
| T1 + T2 | 4 de 4 = 100 % | 4 de 4 = **100 %** |
| T1 + T3 | 4 de 4 = 100 % | 3 de 4 = 75 % |

Lo que nos dice la tabla:

- Con T1 sola llegas al 100 % de sentencia, pero te quedas en 75 % de rama. La **cobertura de sentencia** (*statement coverage*) no basta.
- T3 no añade cobertura: recorre el mismo camino que T1. Más casos no siempre significan más cobertura.
- T1 + T2 logra 100 % de rama y, como indica el syllabus, también 100 % de sentencia.

> 💡 **Analogía QA:** la caja negra te dice que el envío es gratis para premium. La caja blanca te dice que la línea `envio = 0` nunca se ejecutó en tu última corrida. Ambas son útiles, pero solo la segunda te da un número que puedes medir y usar para escribir casos nuevos.

## El valor de la caja blanca

Las técnicas de caja blanca tienen fortalezas y límites:

| Fortalezas | Límites |
|------------|---------|
| Toman en cuenta toda la implementación, así que facilitan detectar defectos aunque la especificación sea vaga, esté desactualizada o incompleta | Si el software **no implementa** un requisito, la caja blanca puede no detectar el defecto por omisión |
| Se pueden usar en **prueba estática** (*static testing*), por ejemplo en revisiones en seco (*dry runs*) de código que aún no se puede ejecutar, o sobre pseudocódigo y lógica de alto nivel que se modela con un grafo de flujo de control | Los casos dependen de cómo se diseñó el software, así que solo se pueden crear después del diseño o de la implementación |
| Dan una medida objetiva de la cobertura y la información para generar pruebas adicionales que la aumenten | — |

Solo con caja negra no tienes una medida de la cobertura real del código. La caja blanca la aporta.

> 🎯 **En el examen:** los objetivos piden **explicar** (K2). Debes poder decir qué mide cada cobertura, por qué 100 % de sentencia no implica 100 % de rama, y por qué la caja blanca sola no detecta los requisitos que no se implementaron.

> ⚠️ **Cuidado:** ejecutar una sentencia no garantiza detectar sus defectos. Algunos dependen de los datos, como la división por cero del ejemplo.

**Moraleja:** la cobertura de sentencia te dice qué líneas se ejecutaron; la de rama te dice qué decisiones se probaron en ambos sentidos. La segunda es más exigente y contiene a la primera.
