# 6. Enfoques basados en la colaboración

> 📖 **Syllabus CTFL v4.0:** sección 4.5 · objetivos FL-4.5.1 (K2), FL-4.5.2 (K2) y FL-4.5.3 (K3)

Las técnicas de las lecciones anteriores buscan **encontrar** defectos (*defects*). Los enfoques de esta lección, llamados *enfoque de prueba basado en la colaboración* (*collaboration-based test approach*) en el glosario, buscan también **evitarlos**: el equipo conversa, se pone de acuerdo y aclara antes de programar.

## Historias de usuario en colaboración

Una **historia de usuario** (*user story*) describe una funcionalidad valiosa para un usuario o comprador del sistema. El formato más común es:

> Como [rol], quiero [objetivo], para [valor de negocio para ese rol].

Después de la historia se escriben los **criterios de aceptación** (*acceptance criteria*). Por ejemplo: "Como administrador de la tienda, quiero pausar una oferta, para evitar descuentos fuera de temporada."

Una historia tiene tres aspectos críticos, conocidos como las **3 C**:

| # | En inglés | Qué es | En español |
|:-:|-----------|--------|------------|
| 1 | *Card* | El medio que describe la historia: una tarjeta, una entrada en un tablero electrónico | Tarjeta |
| 2 | *Conversation* | Cómo se usará el software. Puede documentarse o ser verbal | Conversación |
| 3 | *Confirmation* | Los criterios de aceptación | Confirmación |

> 💡 **Sobre los términos:** la tercera C, *confirmation*, son los criterios de aceptación. No la confundas con la [prueba de confirmación (*confirmation testing*)](/docs/istqb/m1-01-que-es-el-testing), que es la prueba que se hace tras corregir un defecto.

La historia se escribe **en colaboración**, con técnicas como la lluvia de ideas (*brainstorming*) o los mapas mentales (*mind mapping*). Así el equipo comparte una visión de lo que debe entregarse, considerando tres perspectivas: **negocio, desarrollo y prueba**.

Una historia buena es, según el syllabus, *Independent*, *Negotiable*, *Valuable*, *Estimable*, *Small* y *Testable* (INVEST). Si un interesado no sabe cómo probar una historia, puede ser señal de que la historia no está lo bastante clara, de que no refleja algo valioso para él, o de que necesita ayuda para probar.

## Criterios de aceptación

Los **criterios de aceptación** (*acceptance criteria*) son las condiciones que una implementación de la historia debe cumplir para que los interesados la acepten. Desde la perspectiva de la prueba son las condiciones de prueba (*test conditions*) que deben ejercitarse, y normalmente salen de la conversación.

Sirven para:

- definir el alcance de la historia,
- llegar a un consenso entre los interesados,
- describir escenarios positivos y negativos,
- servir de base para la prueba de aceptación (*acceptance testing*) de la historia,
- planear y estimar con precisión.

Hay dos formatos comunes:

| Formato | Cómo se escribe | Ejemplo |
|---------|-----------------|---------|
| **Orientado a escenarios** | Dado / Cuando / Entonces, el formato del [desarrollo guiado por el comportamiento (*behavior-driven development*)](/docs/istqb/m2-00-overview) | Dado un cupón vencido, cuando lo aplico, entonces veo "Cupón vencido" |
| **Orientado a reglas** | Una lista de verificación (*verification list*), o una tabla de entrada y salida | Cupón válido: 10 %. Cupón vencido: rechazo |

Casi todos los criterios caben en uno de estos dos formatos. El equipo puede usar otro formato personalizado, siempre que esté bien definido y no sea ambiguo.

**Practica: clasifica cada criterio.** Tapa la última columna e intenta responder antes de leerla.

| Criterio | Formato |
|----------|---------|
| "Dado que el carrito tiene un cupón vencido, cuando hago clic en Aplicar, entonces aparece 'Cupón vencido'." | Orientado a escenarios |
| "Monto del carrito de 500 o más: envío gratis. Menor de 500: se cobra el envío." | Orientado a reglas (tabla de entrada y salida) |
| "Un cupón válido descuenta el 10 % del subtotal. Un cupón vencido se rechaza. Un cupón usado se rechaza." | Orientado a reglas (lista de verificación) |

## Desarrollo guiado por prueba de aceptación (ATDD)

El **desarrollo guiado por prueba de aceptación** (*acceptance test-driven development*, ATDD) es un enfoque de prueba primero (*test-first approach*): los casos se crean **antes** de implementar la historia. Los crean miembros del equipo con perspectivas distintas, como clientes o negocio, desarrolladores y probadores (*testers*). Pueden ejecutarse de forma manual o automática.

El proceso tiene dos pasos principales:

1. **Taller de especificación** (*specification workshop*). El equipo analiza, discute y escribe la historia y, si todavía no existen, sus criterios. Aquí se resuelven las incompletitudes, ambigüedades o defectos de la historia.
2. **Crear los casos**. Lo hace el equipo en conjunto o el probador por su cuenta. Los casos se basan en los criterios y son ejemplos de cómo funciona el software. Por eso ejemplos y pruebas se usan como sinónimos.

Durante el diseño pueden aplicarse las técnicas de las secciones 4.2, 4.3 y 4.4. El orden habitual de los casos es:

- primero los **positivos**, que confirman el comportamiento correcto sin excepciones ni condiciones de error;
- después los **negativos**;
- al final, las características **no funcionales** (por ejemplo, la eficiencia de desempeño (*performance efficiency*) o la usabilidad).

Los casos se escriben en lenguaje natural que los interesados entiendan, con sus precondiciones (*preconditions*), entradas y postcondiciones (*postconditions*). Deben cubrir todas las características de la historia, sin ir más allá de ella, y **ningún par de casos debe describir la misma característica**.

Cuando los casos se escriben en un formato que admite un marco de trabajo de automatización de pruebas (*test automation framework*), los desarrolladores pueden automatizarlos mientras programan la funcionalidad. Entonces las pruebas de aceptación se convierten en **requisitos ejecutables**.

## Ejemplo trabajado: ATDD para un cupón

> **Historia:** como cliente registrado, quiero aplicar un cupón de descuento al carrito, para pagar menos.

| Criterio | Regla |
|----------|-------|
| CA1 | Un cupón válido descuenta el 10 % del subtotal de productos. El envío no se descuenta. |
| CA2 | Un cupón vencido se rechaza con el mensaje "Cupón vencido" y el total no cambia. |
| CA3 | Un cupón que el cliente ya usó se rechaza con el mensaje "Cupón ya utilizado" y el total no cambia. |

**Paso 1. Taller de especificación.** El equipo detecta una ambigüedad: ¿el descuento se aplica al envío? Se resuelve en CA1: no se descuenta. Así el caso ya no depende de una suposición.

**Paso 2. Derivar los casos.** Usamos el carrito de referencia: subtotal de 800 y envío de 100, es decir, un total de 900 sin descuento. Seguimos el orden de la sección: positivos primero, después negativos, y un caso por criterio.

| Caso | Tipo | Cubre | Precondición | Entrada | Resultado esperado (*expected result*) |
|------|------|-------|--------------|---------|--------------------|
| CP-1 | Positivo | CA1 | Cliente registrado, carrito de referencia | Aplica un cupón válido | Descuento de 80; total de 820 |
| CP-2 | Negativo | CA2 | Cliente registrado, carrito de referencia | Aplica un cupón vencido | Mensaje "Cupón vencido"; total de 900 |
| CP-3 | Negativo | CA3 | Cliente registrado, carrito de referencia; el cliente ya usó el cupón | Aplica ese cupón | Mensaje "Cupón ya utilizado"; total de 900 |

**Paso 3. Revisar la lista.**

- ¿Cubre todas las características de la historia? CA1, CA2 y CA3: sí, 3 de 3.
- ¿Va más allá de la historia? No.
- ¿Algún caso repite la característica de otro? No.
- ¿Faltan no funcionales? La historia no define ninguna. Si el equipo define, por ejemplo, un tiempo de respuesta, sería un cuarto caso, al final.

> ⚠️ **Cuidado:** el syllabus no define una fórmula de cobertura para ATDD. En este ejemplo medimos la cobertura (*coverage*) contando criterios cubiertos (3 de 3). Un caso que prueba algo que la historia no pide no suma cobertura: es trabajo fuera del alcance.

> 🎯 **En el examen:** los objetivos piden **explicar** y **clasificar** (K2) para la historia de usuario y los criterios, y **usar** (K3) el ATDD para derivar casos. Para el K3, repasa el orden de los casos (positivos, negativos, no funcionales), la regla de no repetir características y la de no salirse de la historia.

**Moraleja:** cuando la conversación produce criterios claros, la prueba sale casi sola: cada criterio se convierte en casos, y cada caso describe algo distinto.

➡️ Ya terminaste las lecciones del módulo. Pon a prueba lo aprendido en el [Reto M4](/docs/istqb/m4-reto).
