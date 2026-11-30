# 2. Estimación y priorización

> 📖 **Syllabus CTFL v4.0:** sección 5.1.4 y 5.1.5 · objetivos FL-5.1.4 (K3) y FL-5.1.5 (K3)

Sprint planning del envío express. La persona de producto pregunta: "¿Cuánta **prueba** (*testing*) necesitamos y cuánto tiempo nos lleva?" Tienes el historial de dos proyectos, un equipo de cuatro expertos que no coincide y una fecha que no se mueve. Esta lección te da herramientas para contestar con números y, sobre todo, para decir qué tan seguros están esos números.

## Estimar el esfuerzo de prueba

La estimación del esfuerzo de prueba (*test effort estimation*) consiste en predecir la cantidad de trabajo relacionado con la prueba que hace falta para cumplir los objetivos de prueba (*test objectives*). El syllabus pide tener en cuenta tres ideas antes de empezar:

- Hay que dejar claro a los interesados que la estimación se basa en supuestos y que **siempre tiene un margen de error**.
- Las estimaciones de tareas pequeñas suelen ser más precisas que las de tareas grandes.
- Por eso, una tarea grande se **descompone** en tareas más pequeñas, y cada una se estima por separado.

Las unidades típicas son la persona-día y la persona-hora. Las cuatro técnicas que describe el syllabus se resumen así:

| Técnica | Tipo | Idea central | Encaja cuando |
|---------|------|--------------|---------------|
| Estimación basada en razones (*estimation based on ratios*) | Basada en métricas | Usa las razones entre esfuerzos de proyectos anteriores de la organización | Hay historial de proyectos parecidos; las razones de tus propios proyectos son, en general, la mejor fuente |
| Extrapolación (*extrapolation*) | Basada en métricas | Mide lo antes posible y proyecta el trabajo restante con esos datos | El ciclo de vida es iterativo y ya hay mediciones |
| Wideband Delphi (*wideband Delphi*) | Basada en expertos | Los expertos estiman por separado, se discuten las desviaciones y se repite hasta llegar a un consenso | Hay expertos disponibles y se busca consenso |
| Estimación de tres puntos (*three-point estimation*) | Basada en expertos | Cada experto da tres valores y se calcula una media ponderada, con su margen de error | Se quiere, además del valor, el error de medición |

### 1. Estimación basada en razones

Se recolectan datos de proyectos anteriores para derivar razones "estándar" entre actividades. Con esas razones se estima el esfuerzo de prueba del proyecto nuevo a partir de su esfuerzo de desarrollo.

**Ejemplo.** En el proyecto de checkout anterior, la razón entre desarrollo y prueba fue **2 : 1**: por cada 2 persona-día de desarrollo se gastó 1 de prueba. Para el proyecto de cupones se estima **240 persona-día** de desarrollo.

1. La razón 2 : 1 dice que el desarrollo es el doble que la prueba.
2. Como el desarrollo son 2 unidades de la razón, cada unidad equivale a 240 ÷ 2 = 120 persona-día.
3. La prueba es 1 unidad: 1 × 120 = **120 persona-día** de prueba.
4. Comprobación: 240 : 120 = 2 : 1, la misma razón del proyecto anterior.

### 2. Extrapolación

Se mide el esfuerzo lo antes posible en el proyecto actual. Con observaciones suficientes, el esfuerzo del trabajo que falta se aproxima extrapolando esos datos, normalmente con un modelo matemático. Es muy adecuada en ciclos iterativos.

**Ejemplo.** El esfuerzo de prueba de las últimas tres iteraciones fue de 20, 16 y 18 persona-día. El syllabus da como ejemplo tomar el promedio de las últimas tres iteraciones para estimar la siguiente.

- Promedio: (20 + 16 + 18) ÷ 3 = 54 ÷ 3 = **18 persona-día** para la siguiente iteración.

### 3. Wideband Delphi (y Planning Poker)

Es una técnica iterativa basada en expertos. Cada experto estima **por separado**. Los resultados se recolectan y, si la estimación de algún experto cae fuera de los límites acordados, los expertos discuten sus estimaciones actuales. Luego cada uno vuelve a estimar, otra vez por separado, con base en esa retroalimentación. El proceso se repite hasta llegar a un consenso.

*Planning Poker* es una variante de Wideband Delphi muy usada en desarrollo ágil: las estimaciones se hacen con cartas que tienen números, y cada número representa un tamaño de esfuerzo.

**Ejemplo.** Cuatro expertos estiman, en persona-día, la prueba de la pantalla de cupones. Acuerdan de antemano un rango aceptable de **8 a 12 persona-día**. En este ejemplo consideramos que hay consenso cuando todas las estimaciones caen dentro de ese rango; el syllabus no fija una regla numérica para el consenso.

| Ronda | Ana | Bruno | Carla | Diego | ¿Fuera de rango? |
|-------|:---:|:-----:|:-----:|:-----:|------------------|
| 1 | 5 | 9 | 10 | 20 | Sí: 5 y 20. Ana y Diego explican sus supuestos. |
| 2 | 9 | 10 | 10 | 11 | No: todas están entre 8 y 12. Hay consenso. |

Ana (5) asumía que solo había que probar la interfaz. Diego (20) incluía la integración con el entorno de pagos. Al discutirlo, el grupo define el alcance y vuelve a estimar. Como la ronda 2 ya está dentro del rango, el equipo acuerda registrar **10 persona-día**.

### 4. Estimación de tres puntos

En esta técnica basada en expertos, cada experto da tres estimaciones:

- **a**: la más optimista.
- **m**: la más probable.
- **b**: la más pesimista.

La estimación final es la **media ponderada** (*weighted arithmetic mean*). La versión más popular es:

- **E = (a + 4 × m + b) ÷ 6**

Y el margen de error de medición se calcula con:

- **SD = (b − a) ÷ 6**

El resultado se expresa como **E ± SD**: la estimación, con su margen de error.

**Ejemplo.** Pruebas de regresión (*regression testing*) del módulo de envíos: a = 5, m = 8 y b = 17 persona-día.

- E = (5 + 4 × 8 + 17) ÷ 6 = (5 + 32 + 17) ÷ 6 = 54 ÷ 6 = **9 persona-día**.
- SD = (17 − 5) ÷ 6 = 12 ÷ 6 = **2 persona-día**.
- Resultado: **9 ± 2 persona-día**, es decir, entre 7 y 11 persona-día.

> ⚠️ **Cuidado:** el promedio simple, (5 + 8 + 17) ÷ 3 = 10, da otro resultado. La fórmula pesa cuatro veces la estimación más probable, y el margen de error sale de la diferencia entre la más pesimista y la más optimista, dividida entre 6.

> 🎯 **En el examen:** FL-5.1.4 es K3. Te pedirán **usar** una técnica para calcular un esfuerzo a partir de datos dados. Practica las cuatro. Evita dos errores de cálculo: usar el promedio simple en lugar de la fórmula ponderada, o dividir entre 3 en lugar de entre 6.

## Priorizar casos de prueba

Cuando los casos de prueba (*test cases*) y los procedimientos ya están especificados y agrupados en juegos de pruebas (*test suites*), se ordenan en un calendario de ejecución de prueba (*test execution schedule*) que define el orden de ejecución. Para ordenarlos se pueden considerar distintos factores. El syllabus describe tres estrategias, las más usadas:

| Estrategia | Ordena por | Quién fija la importancia |
|------------|------------|---------------------------|
| Basada en el riesgo (*risk-based prioritization*) | El resultado del análisis de riesgos: primero los casos que cubren los riesgos más importantes | El análisis de riesgos |
| Basada en la cobertura (*coverage-based prioritization*) | La cobertura, por ejemplo la cobertura de sentencia (*statement coverage*): primero los casos que más cubren. Variante: cobertura adicional (*additional coverage prioritization*) | La medición de la cobertura |
| Basada en los requisitos (*requirements-based prioritization*) | La prioridad (*priority*) de los requisitos trazados a los casos: primero los de los requisitos más importantes | Los interesados (*stakeholders*) |

Lo ideal sería ejecutar los casos en el orden de su prioridad. Ya viste en el [principio 2](/docs/istqb/m1-03-siete-principios) que probarlo todo no es viable; priorizar es la forma de enfocar el esfuerzo. Pero el syllabus advierte que el orden por prioridad puede no funcionar cuando hay dependencias y recursos. Lo veremos al final de esta sección.

### Basada en el riesgo: ejemplo

En el enfoque cuantitativo, el nivel de riesgo (*risk level*) se calcula como probabilidad × impacto. La probabilidad está entre 0 y 1, sin incluir los extremos, y el impacto se mide en la escala que defina el equipo (aquí, de 1 a 10). Lo verás a fondo en la [lección 4](/docs/istqb/m5-04-gestion-del-riesgo).

| Riesgo | Probabilidad | Impacto | Nivel (probabilidad × impacto) | Caso que lo cubre |
|--------|:------------:|:-------:|:------------------------------:|:-----------------:|
| R1 · Cobro duplicado al confirmar el pago | 0.4 | 8 | 0.4 × 8 = **3.2** | CP-07 |
| R2 · Cupón aplicado con descuento incorrecto | 0.5 | 4 | 0.5 × 4 = **2.0** | CP-12 |
| R3 · Texto cortado en la ayuda del carrito | 0.8 | 1 | 0.8 × 1 = **0.8** | CP-03 |

Se ejecutan primero los casos que cubren los riesgos de **mayor nivel**: CP-07 (3.2), luego CP-12 (2.0) y al final CP-03 (0.8). Cuanto más alto es el nivel de riesgo, más importante es su tratamiento: el nivel es la medida que resume probabilidad e impacto.

### Basada en la cobertura: ejemplo

Una función tiene diez sentencias ejecutables, de S1 a S10. Hay cuatro casos de prueba:

| Caso | Sentencias que ejecuta | Cantidad |
|------|------------------------|:--------:|
| CP-01 | S1 a S7 | 7 |
| CP-02 | S4 a S9 | 6 |
| CP-03 | S2, S8, S9 y S10 | 4 |
| CP-04 | S1, S2 y S3 | 3 |

**Cobertura simple.** Se ordena por cobertura, de mayor a menor: **CP-01** (7), **CP-02** (6), **CP-03** (4) y **CP-04** (3). La cobertura acumulada al ir ejecutando es de 70 % con CP-01, de 90 % al sumar CP-02 y de 100 % al sumar CP-03.

**Cobertura adicional.** Primero va el caso de mayor cobertura: CP-01. Después, en cada paso, va el caso que aporte **más sentencias nuevas**:

| Paso | Caso elegido | Sentencias nuevas que aporta | Cobertura acumulada |
|:----:|:------------:|------------------------------|:-------------------:|
| 1 | CP-01 | 7 (S1 a S7) | 70 % |
| 2 | CP-03 | 3 (S8, S9 y S10) | 100 % |
| 3 | CP-02 | 0 | 100 % |
| 4 | CP-04 | 0 | 100 % |

En el paso 2, CP-02 aportaba solo S8 y S9 (2 nuevas), y CP-03 aportaba 3, así que gana CP-03. Con dos casos ya se cubren las diez sentencias, mientras que con la cobertura simple se necesitaban tres. Si hay empate, el syllabus no dice cómo desempatar; en este ejemplo usamos el número de caso.

> ⚠️ **Cuidado:** "cobertura simple" y "cobertura adicional" no son lo mismo. La primera ordena por lo que cubre cada caso por sí solo; la segunda, por lo que cada caso suma a lo que ya está cubierto.

### Basada en los requisitos: ejemplo

Los interesados definieron la prioridad de tres requisitos: **REQ-1** pago con tarjeta (alta), **REQ-2** cupones de descuento (media) y **REQ-3** cambio de idioma (baja). Cada caso está trazado a un requisito.

| Caso | Requisito trazado | Prioridad del requisito |
|------|-------------------|-------------------------|
| CP-21 | REQ-2 | Media |
| CP-22 | REQ-1 | Alta |
| CP-23 | REQ-3 | Baja |
| CP-24 | REQ-1 | Alta |

Orden: primero los de REQ-1 (CP-22 y CP-24; en empate, por número de caso), luego CP-21 y al final CP-23: **CP-22, CP-24, CP-21, CP-23**.

### Dependencias y disponibilidad de recursos

El syllabus lo dice claro: si un caso de prioridad más alta depende de un caso de prioridad más baja, el de prioridad baja **debe ejecutarse primero**.

**Ejemplo.** CP-24 ("pagar con tarjeta guardada", prioridad alta) necesita que haya una tarjeta guardada en el perfil. Eso lo deja listo CP-31 ("guardar tarjeta en el perfil", trazado a REQ-3, prioridad baja). Aunque CP-31 tiene prioridad baja, va antes de CP-24:

**CP-22, CP-31, CP-24, CP-21, CP-23.**

El orden también respeta la **disponibilidad de los recursos**: herramientas, entornos o personas que solo están disponibles en cierta ventana de tiempo. Si el entorno de pagos de prueba solo está disponible por las mañanas, los casos que lo usan se acomodan en esa ventana.

Para aplicar la priorización en un ejercicio, sigue este orden:

1. Identifica la estrategia que pide el enunciado.
2. Calcula el valor por el que se ordena: nivel de riesgo, cobertura o prioridad del requisito.
3. Ordena de mayor a menor.
4. Revisa las dependencias: si un caso depende de otro, el prerrequisito va antes.
5. Revisa la disponibilidad de recursos.

> 🎯 **En el examen:** FL-5.1.5 es K3. Te darán datos y tendrás que **aplicar** la estrategia. No te quedes en el primer orden que salga: revisa dependencias y recursos. Un caso de prioridad alta que necesita otro de prioridad baja no puede ir primero.

**Moraleja:** estimar es decir un número con su margen de error; priorizar es ordenar por lo que más importa sin olvidar lo que hay que hacer antes. Si un caso de alta prioridad necesita otro de baja, el de baja va primero.
