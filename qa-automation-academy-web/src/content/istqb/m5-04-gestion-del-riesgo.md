# 4. Gestión del riesgo

> 📖 **Syllabus CTFL v4.0:** sección 5.2.1 a 5.2.4 · objetivos FL-5.2.1 (K1), FL-5.2.2 (K2), FL-5.2.3 (K2) y FL-5.2.4 (K2)

Antes de liberar el envío express, el equipo tiene tiempo para probar unas cosas y no otras. ¿Qué probar primero? La respuesta no es "todo", sino "lo que más puede salir mal y más daño haría". Decidir eso con información es **gestionar el riesgo** (*risk management*). El primer paso es entender qué es un **riesgo** (*risk*).

Las organizaciones enfrentan muchos factores internos y externos que hacen incierto si lograrán sus objetivos y cuándo. La **gestión del riesgo** (*risk management*) aumenta la probabilidad de alcanzar los objetivos, mejora la calidad (*quality*) de los productos y da más confianza a los interesados. Sus dos grandes actividades son:

| Actividad | Qué incluye |
|-----------|-------------|
| **Análisis del riesgo** (*risk analysis*) | Identificación del riesgo (*risk identification*) y evaluación del riesgo (*risk assessment*) |
| **Control del riesgo** (*risk control*) | Mitigación del riesgo (*risk mitigation*) y monitorización del riesgo (*risk monitoring*) |

Cuando la prueba (*testing*) se diseña con base en ese análisis y ese control, se llama **prueba basada en el riesgo** (*risk-based testing*): es un enfoque de prueba (*test approach*) en el que las actividades de prueba se seleccionan, se priorizan y se gestionan según el riesgo.

## Riesgo, probabilidad, impacto y nivel

Un riesgo es un evento potencial, un peligro, una amenaza o una situación cuya ocurrencia causa un efecto adverso. Se caracteriza por dos factores:

- **Probabilidad del riesgo** (*risk likelihood*): la probabilidad de que el riesgo ocurra. Está entre 0 y 1, sin incluir ninguno de los dos extremos.
- **Impacto del riesgo** (*risk impact*): las consecuencias de que ocurra, es decir, el daño que causaría.

Esos dos factores expresan el **nivel de riesgo** (*risk level*), que es la medida del riesgo. Cuanto más alto el nivel, más importante es su tratamiento.

En el enfoque **cuantitativo**, el nivel se calcula multiplicando la probabilidad por el impacto. En el enfoque **cualitativo**, el nivel se puede determinar con una matriz de riesgo (*risk matrix*). Esta lección usa el enfoque cuantitativo, con la escala de impacto de 1 a 10 que define el equipo.

| Riesgo | Probabilidad | Impacto (1 a 10) | Nivel = probabilidad × impacto |
|--------|:------------:|:----------------:|:------------------------------:|
| R1 · Cobro duplicado al confirmar el pago | 0.4 | 8 | 0.4 × 8 = **3.2** |
| R2 · Cupón aplicado con descuento incorrecto | 0.5 | 4 | 0.5 × 4 = **2.0** |
| R3 · Texto cortado en la ayuda del carrito | 0.8 | 1 | 0.8 × 1 = **0.8** |

Lee la tabla con cuidado: R3 tiene la probabilidad más alta (0.8), pero su nivel es el más bajo porque su impacto es 1. R1 tiene la probabilidad más baja, pero su nivel es el más alto porque su impacto es 8. El nivel mezcla los dos factores, y por eso es la medida que sirve para decidir.

> 🎯 **En el examen:** FL-5.2.1 es K1, así que te pedirán **identificar** el nivel de riesgo a partir de la probabilidad y del impacto. En el enfoque cuantitativo, la respuesta es la multiplicación. Recuerda que la probabilidad siempre está entre 0 y 1.

## Riesgos de proyecto y riesgos de producto

En la prueba de software interesan dos tipos de riesgo: el **riesgo de proyecto** (*project risk*) y el **riesgo de producto** (*product risk*).

| | Riesgo de proyecto (*project risk*) | Riesgo de producto (*product risk*) |
|---|---|---|
| **Qué afecta** | El éxito del proyecto: su calendario, su presupuesto o su alcance | La calidad del producto, según sus características de calidad (*quality characteristics*; el syllabus cita el modelo ISO 25010) |
| **Ejemplo en la tienda** | El proveedor de pagos quiebra a mitad del proyecto | El cálculo de impuestos del carrito devuelve montos incorrectos |
| **Cuando se materializa** | Afecta el calendario, el presupuesto o el alcance, y con ello la capacidad de cumplir los objetivos del proyecto | Puede causar insatisfacción del usuario, pérdida de ingresos, de confianza y de reputación, daños a terceros, altos costes de mantenimiento, saturación de la mesa de ayuda, sanciones penales y, en casos extremos, daños físicos, lesiones o incluso muerte |

Los riesgos de proyecto que lista el syllabus se agrupan así:

- **Organizacionales:** retrasos en la entrega de productos de trabajo, estimaciones imprecisas, recortes de costes.
- **De personas:** habilidades insuficientes, conflictos, problemas de comunicación, falta de personal.
- **Técnicos:** crecimiento del alcance (*scope creep*), soporte deficiente de herramientas.
- **De proveedores:** incumplimiento de entregas de terceros, quiebra de la empresa que da soporte.

Y los riesgos de producto que menciona el syllabus son, por ejemplo: funcionalidad faltante o incorrecta, cálculos incorrectos, errores en tiempo de ejecución (*runtime errors*), arquitectura deficiente, algoritmos ineficientes, tiempo de respuesta inadecuado, mala experiencia de usuario (*user experience*) y vulnerabilidades de seguridad.

> 💡 **Tip:** para distinguirlos rápido, pregúntate: "si esto ocurre, ¿afecta la calidad del software que entregamos o el éxito del proyecto (calendario, presupuesto, alcance)?" La primera respuesta es riesgo de producto; la segunda, de proyecto.

> 🎯 **En el examen:** FL-5.2.2 es K2, así que te pedirán **distinguir** entre ambos. Ojo con los pares que se parecen: "cálculos incorrectos" es riesgo de producto, pero "estimaciones imprecisas" es de proyecto.

## Análisis del riesgo de producto y su efecto en la prueba

Desde la prueba, el objetivo del análisis del riesgo de producto es dar conciencia de ese riesgo para **enfocar el esfuerzo de prueba** de forma que se minimice el nivel residual de riesgo de producto. Idealmente, el análisis empieza temprano en el ciclo de vida.

El análisis tiene dos partes:

- **Identificación del riesgo:** generar una lista completa de riesgos. Se puede usar lluvia de ideas (*brainstorming*), talleres, entrevistas o diagramas de causa y efecto.
- **Evaluación del riesgo:** categorizar los riesgos identificados, determinar su probabilidad, su impacto y su nivel, priorizarlos y proponer formas de manejarlos. La categorización ayuda a asignar acciones de mitigación, porque los riesgos de una misma categoría suelen mitigarse con un enfoque parecido.

Los resultados del análisis influyen en la **profundidad** (*thoroughness*) y en el **alcance** (*scope*) de la prueba. Se usan para:

| Uso del análisis | Ejemplo con R1 a R3 |
|------------------|---------------------|
| Determinar el alcance de la prueba | R1 entra completo al alcance: el flujo de cobro se prueba de punta a punta. |
| Determinar niveles de prueba (*test levels*) y proponer tipos de prueba (*test types*) | R1 pide una prueba de sistema (*system testing*) del cobro y, además, una prueba de integración (*integration testing*) con el proveedor de pagos. |
| Determinar las técnicas de prueba (*test techniques*) y la cobertura (*coverage*) que se debe lograr | R2 pide una técnica de tabla de decisión para combinar tipos de cupón y montos, con la cobertura que el equipo defina. |
| Estimar el esfuerzo de prueba de cada tarea | Las tareas de prueba de R1 reciben más horas que las de R3. |
| Priorizar la prueba para encontrar pronto los defectos (*defects*) críticos | El flujo de cobro se prueba primero, para detectar cuanto antes un cobro duplicado. |
| Determinar si hay actividades, además de la prueba, que reduzcan el riesgo | Revisar el diseño del cobro con negocio antes de programarlo, en lugar de confiar solo en probarlo después. |

> 🎯 **En el examen:** FL-5.2.3 es K2, así que te pedirán **explicar** cómo el análisis influye en la profundidad y el alcance de la prueba. Piensa así: el análisis decide qué entra al alcance, y el nivel de riesgo orienta cuánta profundidad, qué técnicas y qué cobertura se aplican a cada parte.

## Medidas ante los riesgos de producto

El **control del riesgo de producto** (*product risk control*) reúne todas las medidas que se toman como respuesta a los riesgos de producto identificados y evaluados. Tiene dos partes:

- **Mitigación del riesgo:** implementar las acciones propuestas en la evaluación para reducir el nivel de riesgo.
- **Monitorización del riesgo:** comprobar que las acciones de mitigación son efectivas, obtener más información para mejorar la evaluación y detectar riesgos emergentes.

> 💡 **Sobre los términos:** el glosario oficial dice *monitorización del riesgo*. En un equipo en Latinoamérica oirás "monitoreo del riesgo", que significa lo mismo.

Frente a un riesgo analizado, el syllabus menciona varias opciones de respuesta: la mitigación mediante prueba, la aceptación del riesgo, la transferencia del riesgo o un plan de contingencia. El capítulo detalla las medidas de mitigación mediante prueba:

| Medida de mitigación mediante prueba | Ejemplo para R1 (cobro duplicado) |
|--------------------------------------|-----------------------------------|
| Seleccionar probadores (*testers*) con el nivel de experiencia y las habilidades adecuadas para ese tipo de riesgo | Asignar a alguien con experiencia en pasarelas de pago. |
| Aplicar el nivel de independencia de la prueba (*independence of testing*) adecuado | Que el flujo de cobro lo revise un probador de otro equipo. |
| Hacer revisiones y análisis estático (*static analysis*) | Revisar la regla de cobro con negocio antes de programarla, y correr un análisis estático sobre el código del cobro. |
| Aplicar las técnicas de prueba y los niveles de cobertura adecuados | Probar reintentos del pago y confirmaciones repetidas del mismo pedido. |
| Aplicar los tipos de prueba que atiendan las características de calidad afectadas | Prueba de integración (*integration testing*) con el proveedor de pagos y prueba de seguridad del flujo de cobro. |
| Hacer prueba dinámica (*dynamic testing*), incluida la prueba de regresión (*regression testing*) | Ejecutar la suite de regresión de cobros después de cada cambio. |

**Monitorización en el ejemplo:** tras mitigar R1, los casos de cobro pasan en todas las corridas. Aun así, el equipo revisa cada semana si aparecen riesgos nuevos, por ejemplo, si el proveedor de pagos cambia su API.

> 🎯 **En el examen:** FL-5.2.4 es K2, así que te pedirán **explicar** qué medidas se pueden tomar ante los riesgos de producto analizados. Las seis medidas de la tabla son la lista que conviene dominar. Las otras opciones (aceptar, transferir o tener un plan de contingencia) también aparecen en el syllabus, aunque el capítulo no las desarrolla.

> ⚠️ **Cuidado:** la prueba es **una** respuesta ante el riesgo de producto, no la única: también están la aceptación del riesgo, la transferencia del riesgo y el plan de contingencia.

**Moraleja:** un riesgo es algo que podría salir mal, con una probabilidad y un impacto. El nivel te dice cuánto importa, el análisis decide dónde enfocar la prueba y la monitorización te avisa si el plan deja de funcionar. Probar primero lo que más daño haría es la forma de gastar mejor el tiempo.
