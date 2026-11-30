# 1. Panorama de las técnicas de prueba

> 📖 **Syllabus CTFL v4.0:** sección 4.1 · objetivo FL-4.1.1 (K2)

Imagina que tienes que probar el carrito de una tienda en línea antes de una liberación. Hay miles de combinaciones posibles de productos, cupones, envíos y formas de pago, y no hay tiempo para todas. El [principio 2](/docs/istqb/m1-03-siete-principios) de la prueba (*testing*) lo dice sin rodeos: probarlo todo es imposible.

La salida son las **técnicas de prueba** (*test techniques*): procedimientos que ayudan a construir, de forma sistemática, un conjunto de **casos de prueba** (*test cases*) pequeño pero suficiente. El syllabus las organiza en tres familias.

## Para qué sirven

Las técnicas acompañan al probador (*tester*) en el **análisis de prueba** (*test analysis*), que responde *¿qué probar?*, y en el **diseño de prueba** (*test design*), que responde *¿cómo probar?*. En esas dos actividades ayudan a:

- definir las **condiciones de prueba** (*test conditions*),
- identificar los **elementos de cobertura** (*coverage items*),
- identificar los **datos de prueba** (*test data*).

Un elemento de cobertura es un atributo, o una combinación de atributos, que sale de una o varias condiciones de prueba cuando aplicas una técnica. Si quieres repasar estas actividades, las tienes en la [lección 4 de M1](/docs/istqb/m1-04-actividades-testware-roles).

## Tres familias de técnicas

El syllabus clasifica las técnicas en tres familias:

- la técnica de prueba de caja negra (*black-box test technique*),
- la técnica de prueba de caja blanca (*white-box test technique*),
- la técnica de prueba basada en la experiencia (*experience-based test technique*).

| Familia | Se basa en | Lo que la distingue |
|---------|------------|---------------------|
| **Caja negra** (*black-box*) | El comportamiento **especificado** del objeto de prueba (*test object*), sin referirse a su estructura interna | Los casos no dependen de cómo está implementado el software: si la implementación cambia pero el comportamiento requerido no, siguen siendo útiles |
| **Caja blanca** (*white-box*) | La **estructura interna** y el procesamiento del objeto de prueba | Los casos dependen de cómo se diseñó el software, así que solo pueden crearse después del diseño o de la implementación |
| **Basada en la experiencia** (*experience-based*) | El **conocimiento y la experiencia** del probador | Su efectividad (*effectiveness*) depende mucho de la habilidad del probador |

> 💡 **Analogía QA:** imagina que tienes que probar el cálculo de envío de la tienda.
>
> - Con **caja negra** lees la política de envíos y compruebas lo que promete.
> - Con **caja blanca** lees el código del cálculo y compruebas que cada rama (*branch*) se ejecuta.
> - Con **experiencia** sabes que el equipo suele fallar con los redondeos de centavos, y vas directo ahí.

Las tres familias se **complementan**. Según el syllabus, las técnicas basadas en la experiencia pueden encontrar defectos (*defects*) que se escapan a las de caja negra y de caja blanca.

## Qué técnicas tiene cada familia

- **Caja negra** (sección 4.2): [partición de equivalencia (*equivalence partitioning*)](/docs/istqb/m4-02-particion-y-valores-frontera), [análisis del valor frontera (*boundary value analysis*)](/docs/istqb/m4-02-particion-y-valores-frontera), [prueba de tabla de decisión (*decision table testing*)](/docs/istqb/m4-03-tablas-de-decision-y-transicion-de-estado) y [prueba de transición de estado (*state transition testing*)](/docs/istqb/m4-03-tablas-de-decision-y-transicion-de-estado).
- **Caja blanca** (sección 4.3): [prueba de sentencia (*statement testing*) y prueba de rama (*branch testing*)](/docs/istqb/m4-04-caja-blanca).
- **Basadas en la experiencia** (sección 4.4): [predicción de errores (*error guessing*), prueba exploratoria (*exploratory testing*) y prueba basada en lista de comprobación (*checklist-based testing*)](/docs/istqb/m4-05-basadas-en-la-experiencia).

## Un cuarto grupo: los enfoques basados en la colaboración

Cada una de las técnicas anteriores tiene un objetivo concreto respecto a la **detección** de defectos. El syllabus añade (sección 4.5) los enfoques de prueba basados en la colaboración (*collaboration-based test approach*). Estos no se centran solo en encontrar defectos, sino también en **evitarlos**, mediante la colaboración entre los interesados. Los verás en la [lección 6](/docs/istqb/m4-06-basados-en-la-colaboracion).

## Practica: ¿de qué familia es cada caso?

Tapa la última columna e intenta responder antes de leerla.

| Situación | Familia |
|-----------|---------|
| Derivas casos del texto de la política de devoluciones, sin mirar el código. | Caja negra |
| Lees el código del cálculo de impuestos y diseñas casos para cada decisión. | Caja blanca |
| Por experiencia sabes que los cupones fallan con los cambios de moneda, y pruebas ese escenario primero. | Basada en la experiencia |

> 🎯 **En el examen:** el objetivo pide **distinguir** (K2). Dada la descripción de una forma de derivar casos, tienes que reconocer a qué familia pertenece. Pregúntate primero de dónde sale el caso: de la **especificación** (caja negra), de la **estructura** del código (caja blanca) o del **conocimiento y la experiencia** del probador (basada en la experiencia).

> ⚠️ **Cuidado:** "caja negra" no significa que el probador no mire nada. Significa que el caso se deriva **sin referirse a la estructura interna** del objeto de prueba, tal como lo define el syllabus. Y "basada en la experiencia" no significa improvisar: tiene procedimientos propios, que verás en la [lección 5](/docs/istqb/m4-05-basadas-en-la-experiencia).

**Moraleja:** las tres familias miran el objeto de prueba desde tres lugares: lo que promete la especificación, cómo está construido el código y lo que sabe quien prueba. Se complementan, y el resto del módulo las estudia una por una.
