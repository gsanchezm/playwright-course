# 4. Tipos de prueba, confirmación y regresión

> 📖 **Syllabus CTFL v4.0:** secciones 2.2.2 y 2.2.3 · objetivos FL-2.2.2 (K2) y FL-2.2.3 (K2)

Un **tipo de prueba** (*test type*) es un grupo de actividades de prueba ligado a características de calidad (*quality characteristics*) específicas. El nivel de prueba (*test level*) responde a *¿en qué etapa pruebo?*, mientras que el tipo responde a *¿qué quiero comprobar?*. Casi todas las actividades de un tipo pueden hacerse en cualquier nivel, aunque el foco cambia de un nivel a otro.

## Cuatro tipos que trata el syllabus

En este capítulo, el syllabus trata cuatro tipos de prueba: funcional, no funcional, de caja negra y de caja blanca.

| Tipo | Pregunta central | Qué evalúa, según el syllabus |
|------|------------------|-------------------------------|
| **Prueba funcional** (*functional testing*) | ¿Qué debe **hacer** el sistema? | Las funciones que debe realizar. Su objetivo principal es comprobar la completitud funcional (*functional completeness*), la corrección funcional (*functional correctness*) y la pertinencia funcional (*functional appropriateness*). |
| **Prueba no funcional** (*non-functional testing*) | ¿**Qué tan bien** se comporta el sistema? | Atributos distintos de las características funcionales. Su objetivo principal es comprobar las características de calidad no funcionales. |
| **Prueba de caja negra** (*black-box testing*) | ¿Se comporta según su especificación? | Basada en la especificación. Deriva las pruebas de documentación que no está relacionada con la estructura interna del objeto de prueba (*test object*). |
| **Prueba de caja blanca** (*white-box testing*) | ¿Cubre la estructura interna? | Basada en la implementación o en la estructura interna: código, arquitectura, flujos de trabajo y flujos de datos. Su objetivo es cubrir esa estructura con las pruebas hasta un nivel aceptable. |

> 💡 **Sobre los términos:** el glosario también tiene la **técnica de prueba de caja negra** (*black-box test technique*) y la técnica de caja blanca. En este capítulo, la caja negra y la caja blanca se tratan como tipos de prueba. Las técnicas para derivar casos se ven en el [Módulo 4](/docs/istqb/m4-00-overview).

Las cuatro se pueden aplicar a todos los niveles de prueba, aunque el foco sea distinto en cada uno. Además, se pueden usar distintas técnicas de prueba (*test techniques*) para derivar las condiciones de prueba (*test conditions*) y los casos de prueba (*test cases*) para cualquiera de los cuatro tipos.

## Características no funcionales

El syllabus toma la clasificación de la norma ISO/IEC 25010 para las características de calidad no funcionales (*non-functional quality characteristics*). Son ocho:

| Característica | Ejemplo en la tienda en línea |
|----------------|-------------------------------|
| Eficiencia de desempeño (*performance efficiency*) | La búsqueda responde dentro del tiempo acordado aunque el catálogo tenga miles de productos. |
| Compatibilidad (*compatibility*) | El checkout sigue funcionando aunque comparta servidor con otros sistemas, sin afectarlos. |
| Usabilidad (*usability*), también llamada *interaction capability* | Un cliente nuevo encuentra el campo del cupón sin ayuda. |
| Fiabilidad (*reliability*) | El checkout cumple su función durante todo el horario de venta, sin caídas. |
| Seguridad (*security*) | Un cliente no puede ver los pedidos de otro cliente. |
| Mantenibilidad (*maintainability*) | El equipo puede modificar el módulo de envíos sin reescribirlo entero. |
| Portabilidad (*portability*), también llamada *flexibility* | La tienda puede trasladarse a otra plataforma sin reescribir su lógica. |
| Seguridad física (*safety*) | Un software que controla una bomba de insulina no lleva al dispositivo a un estado que ponga en peligro al paciente. |

Algunas pruebas no funcionales pueden empezar temprano, por ejemplo como parte de las revisiones o de la prueba de componente (*component testing*). Muchas se derivan de pruebas funcionales: se reutiliza la misma prueba, pero se comprueba que, al ejecutar la función, se cumple una restricción no funcional. Por ejemplo, que el flujo de compra termine dentro de un tiempo especificado, o que la función pueda llevarse a una nueva plataforma.

El descubrimiento tardío de defectos (*defects*) no funcionales puede poner en serio riesgo el éxito del proyecto. Algunas pruebas necesitan un entorno muy específico, como un laboratorio de usabilidad (*usability lab*) para la prueba de usabilidad (*usability testing*).

> 🎯 **En el examen:** este objetivo es K2, así que debes *distinguir* los tipos. Para cada afirmación, pregúntate si habla de *qué* hace el sistema (funcional) o de *qué tan bien* lo hace (no funcional), y si el diseño de la prueba parte de la especificación (caja negra) o de la estructura interna (caja blanca).

## Confirmación y regresión

Los cambios en un componente o en un sistema tienen dos motivos típicos: agregar una función o corregir un defecto (*defect*). En ambos casos, la prueba tiene que incluir la prueba de confirmación (*confirmation testing*) y la prueba de regresión (*regression testing*).

| | Prueba de confirmación (*confirmation testing*) | Prueba de regresión (*regression testing*) |
|---|---|---|
| **Pregunta** | ¿Se corrigió el defecto original? | ¿El cambio causó consecuencias adversas en otras partes? |
| **Qué confirma** | Que el defecto original se corrigió con éxito. | Que el cambio, incluida una corrección ya confirmada, no causó efectos adversos. |
| **Dónde mirar** | En el defecto original. | En la zona modificada, en otros componentes del mismo sistema o en sistemas conectados. También puede involucrar el entorno. |
| **Cómo se diseña** | Ejecutando las pruebas que fallaron por el defecto, y/o agregando pruebas que cubran los cambios hechos para corregirlo. | Ejecutando un conjunto de pruebas que se repite en cada ciclo. |
| **Automatización** | — | Es una candidata fuerte, porque los juegos de pruebas de regresión (*regression test suites*) crecen con cada iteración o liberación. |

Según el riesgo, la prueba de confirmación puede hacerse de varias formas: ejecutando todas las pruebas que habían fallado por el defecto, o agregando pruebas nuevas que cubran los cambios necesarios para corregirlo. Si el tiempo o el dinero escasean, puede limitarse a repetir los pasos que deberían reproducir el fallo (*failure*) y comprobar que el fallo ya no ocurre.

La regresión no se limita al objeto de prueba: también puede involucrar el entorno. Antes de decidir su alcance conviene hacer un análisis de impacto (*impact analysis*), que muestra qué partes del software pueden verse afectadas.

Donde se usa integración continua (*continuous integration*, CI), como en DevOps, es buena práctica incluir pruebas de regresión automatizadas, quizá en varios niveles. Y la automatización debe empezar temprano en el proyecto.

La prueba de confirmación y la prueba de regresión hacen falta en todos los niveles de prueba en los que se corrijan defectos o se hagan cambios.

> ⚠️ **Cuidado:** la prueba de regresión no es volver a ejecutar el caso que falló. Eso es confirmación. Y una corrección que ya pasó la prueba de confirmación todavía necesita prueba de regresión.

Ejemplo en la tienda: el equipo corrige el cálculo del envío para que los carritos de $500 exactos tengan envío gratis. La prueba de confirmación es ejecutar el caso del carrito de $500, que antes fallaba. La prueba de regresión es volver a ejecutar los casos del carrito de $499, del cálculo de impuestos y del pago, para comprobar que el cambio no rompió nada más.

## Practica: ¿de qué tipo es cada situación?

Tapa la columna de la derecha e intenta responder antes de leerla.

| Situación | Tipo |
|-----------|------|
| Se comprueba que la búsqueda responde dentro del tiempo acordado. | Prueba no funcional |
| Se diseñan casos a partir de la especificación del cupón, sin mirar el código. | Prueba de caja negra |
| Se diseñan casos a partir de la estructura interna del módulo de descuentos. | Prueba de caja blanca |
| Se corrige un defecto y se vuelve a ejecutar el caso que fallaba. | Prueba de confirmación |
| Tras la corrección, se ejecutan casos de otras partes del sistema para ver si algo se rompió. | Prueba de regresión |

> 🎯 **En el examen:** este objetivo es K2, así que debes *distinguir* confirmación de regresión. Pregúntate si el propósito es comprobar que el defecto original desapareció (confirmación) o que el cambio no causó daño en otras partes (regresión).

**Moraleja:** los tipos te dicen qué comprobar. La confirmación verifica que lo corregido funciona; la regresión verifica que lo que ya funcionaba sigue funcionando.
