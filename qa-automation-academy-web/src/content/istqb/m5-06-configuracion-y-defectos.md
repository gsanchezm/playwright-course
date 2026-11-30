# 6. Gestión de la configuración y de defectos

> 📖 **Syllabus CTFL v4.0:** sección 5.4 y 5.5 · objetivos FL-5.4.1 (K2) y FL-5.5.1 (K3)

Lunes, diez de la mañana. Un **defecto** (*defect*) reportado el viernes ya no aparece: el build de staging cambió, alguien modificó el caso de prueba (*test case*) y el reporte dice "falla al pagar" sin decir en qué versión. Dos disciplinas evitan ese caos. La gestión de la configuración mantiene ordenados los productos que genera la **prueba** (*testing*). La gestión de defectos (*defect management*) sigue cada **anomalía** (*anomaly*) de principio a fin.

## Gestión de la configuración

En la prueba, la **gestión de la configuración** (*configuration management*, CM) es una disciplina para identificar, controlar y dar seguimiento a los productos de trabajo. Entre ellos están los planes de prueba (*test plans*), la estrategia de prueba (*test strategy*), las condiciones de prueba (*test conditions*), los casos de prueba (*test cases*), los guiones de prueba (*test scripts*), los resultados de prueba (*test results*), las bitácoras de prueba (*test logs*) y los informes de prueba (*test reports*). Todos ellos se tratan como **elementos de configuración** (*configuration items*).

Para un elemento complejo, como un entorno de prueba (*test environment*), la gestión registra de qué elementos se compone, cómo se relacionan y qué versiones tiene. Si el elemento se aprueba para la prueba, se convierte en una **línea base** (*baseline*), y solo puede cambiarse por medio de un proceso formal de **control de cambios** (*change control*).

Gracias a las líneas base, la gestión registra los elementos cambiados cada vez que se crea una nueva. Así es posible volver a una línea base anterior y **reproducir resultados de prueba** previos.

### Qué asegura para la prueba

El syllabus señala dos garantías:

1. Todos los elementos de configuración, incluidos los elementos de prueba (*test items*), están identificados de forma única, tienen versión, se les da seguimiento a sus cambios y se relacionan con otros elementos. Así la **trazabilidad** (*traceability*) se mantiene durante todo el proceso de prueba (*test process*).
2. Todos los productos de documentación y de software identificados se referencian sin ambigüedad en el **producto de prueba** (*testware*).

| Sin gestión de la configuración | Con gestión de la configuración |
|---------------------------------|---------------------------------|
| Los resultados de la semana pasada no se pueden reproducir: el entorno ya cambió y nadie sabe con qué versión se corrió la prueba. | Cada elemento tiene versión, y la línea base guarda su estado. Se vuelve a la línea base anterior y el resultado se reproduce. |
| El caso dice "validar cupones según la regla vigente", pero nadie sabe qué versión del documento de reglas se usó. | El producto de prueba referencia la versión exacta del documento de requisitos, sin ambigüedad. |

En la integración continua (*continuous integration*, CI), la entrega continua (*continuous delivery*) y el despliegue continuo (*continuous deployment*), las pruebas asociadas suelen implementarse como parte de un pipeline de DevOps automatizado. En ese pipeline normalmente se incluye la gestión de la configuración automatizada.

> 🎯 **En el examen:** FL-5.4.1 es K2, así que te pedirán **resumir** cómo la gestión de la configuración apoya la prueba. Piensa en tres verbos: identificar, controlar y rastrear. Y recuerda la línea base: lo aprobado para prueba solo cambia por un proceso formal.

> ⚠️ **Cuidado:** una línea base no es un archivo que se puede editar libremente. Cualquier cambio pasa por el control de cambios formal, y el sistema conserva el estado anterior para poder volver a él.

## Gestión de defectos

Como uno de los objetivos principales de la prueba es encontrar defectos, la organización necesita un proceso de **gestión de defectos** (*defect management*) establecido. Lo que no se registra y no se sigue, se pierde.

Las anomalías (*anomaly*) reportadas pueden resultar ser defectos reales o algo distinto, por ejemplo un falso positivo o una solicitud de cambio. Eso se resuelve dentro del mismo proceso, al tratar el informe. Las anomalías pueden reportarse en cualquier fase del ciclo de vida, y su forma depende de ese ciclo.

Como mínimo, el proceso incluye un flujo de trabajo para manejar cada defecto o anomalía desde su descubrimiento hasta su cierre, y reglas para clasificarlos. El flujo típico es:

```
Registrar → Analizar y clasificar → Decidir la respuesta (corregir o dejar como está) → Cerrar el informe
```

Todos los interesados involucrados deben seguir el proceso. Los defectos que salen de la prueba estática (*static testing*), sobre todo del análisis estático (*static analysis*), conviene manejarlos de forma parecida.

### Para qué sirve un informe de defecto

Un **informe de defecto** (*defect report*) tiene tres objetivos:

- Dar a quien atiende el defecto la información suficiente para resolverlo.
- Dar un medio para seguir la calidad (*quality*) del producto de trabajo.
- Aportar ideas para mejorar el proceso de desarrollo y de prueba.

### Los campos de un informe de defecto

El syllabus lista los datos que suele tener un informe de defecto registrado durante la prueba dinámica (*dynamic testing*). Este es un informe completo, con los datos del ejemplo de la tienda:

| Campo | Qué debe responder | Ejemplo completo (DEF-2317) |
|-------|--------------------|-----------------------------|
| **Identificador único** | ¿Cómo se localiza el informe? | DEF-2317 |
| **Título** con un resumen corto de la anomalía | ¿Qué pasa, en una línea? | Cupón PRIMAVERA10 no descuenta con carrito de $1,050 |
| **Fecha, organización emisora y autor** con su rol | ¿Cuándo, quién lo reporta y para quién? | 27/11/2026 · equipo de QA de la tienda · Ana, probadora de QA |
| **Objeto de prueba** (*test object*) **y entorno** | ¿Qué se probó y dónde? | Módulo de carrito, build 2.4.0 · entorno de staging |
| **Contexto del defecto** | ¿Qué se hacía cuando apareció? (caso, actividad, fase y otros datos como la técnica o los datos de prueba (*test data*)) | Caso CP-07 de la suite de cupones · técnica de tabla de decisión · carrito de $1,050 · fase de prueba de sistema (*system testing*) |
| **Descripción del fallo** (*failure*), con pasos para reproducirlo | ¿Cómo lo reproduce otra persona? (pasos, registros, capturas, grabaciones) | 1) Entrar con un usuario de prueba. 2) Llenar el carrito hasta $1,050. 3) Aplicar PRIMAVERA10. 4) Mirar el total. Adjunto: captura y bitácora de la ejecución. |
| **Resultado esperado** (*expected result*) y **resultado real** (*actual result*) | ¿Qué debía pasar y qué pasó? | Esperado: total de $945 (10 % de descuento). Real: total de $1,050 con el mensaje "Cupón aplicado". |
| **Severidad** (*severity*) | ¿Qué tan grave es para los intereses de los interesados o para los requisitos? | Alta: el cliente paga $105 de más en cada pedido con el cupón. |
| **Prioridad** (*priority*) para corregir | ¿En qué orden se atiende? | Alta: la campaña empieza el lunes. |
| **Estado** | ¿En qué punto del flujo está? | Abierto |
| **Referencias** | ¿Con qué otros productos se relaciona? | Caso CP-07 |

El syllabus menciona estos estados posibles: abierto (*open*), diferido (*deferred*), duplicado (*duplicate*), en espera de corrección, en espera de prueba de confirmación (*confirmation testing*), reabierto (*re-opened*), cerrado (*closed*) y rechazado (*rejected*).

> 💡 **Tip:** algunos de estos datos los llena la herramienta de gestión de defectos, como el identificador, la fecha, el autor y el estado inicial. Aun así, revísalos: forman parte del informe.

### Severidad y prioridad no son lo mismo

La **severidad** (*severity*) es el grado de impacto del defecto sobre los intereses de los interesados o sobre los requisitos. La **prioridad** (*priority*) es qué tan pronto hay que corregirlo. Un defecto puede tener mucha severidad y poca prioridad, si afecta un escenario que casi nadie usa. O puede tener poca severidad y mucha prioridad, como una errata en el texto de la campaña del lunes.

### Un informe pobre del mismo fallo

Este es un informe que no sirve, sobre el mismo problema del cupón:

```
Título: no sirve el cupón
Descripción: probé el cupón y no funciona. Urgente, ya lo arreglen.
Prioridad: alta
```

Le faltan casi todos los campos: identificador, fecha, autor y rol; objeto de prueba y entorno; caso que se estaba ejecutando; pasos para reproducirlo; resultado esperado y resultado real; severidad (en su lugar aparece "urgente", que es una prioridad y no un grado de impacto); estado y referencias. Además, "ya lo arreglen" no aporta información. Quien lo lee tiene que preguntar todo de nuevo, o no puede reproducirlo.

Para comunicar un defecto de forma constructiva, revisa la [lección 5 del Módulo 1](/docs/istqb/m1-05-habilidades-y-buenas-practicas).

> 🎯 **En el examen:** FL-5.5.1 es K3, así que te pedirán **preparar** un informe de defecto. No basta con reconocer los campos: llénalos con datos concretos, de forma que otra persona pueda reproducir el fallo sin preguntarte nada. Recuerda la diferencia entre severidad (impacto) y prioridad (orden de corrección).

> ⚠️ **Cuidado:** no todo lo que reportas es un defecto real. Una anomalía puede ser un falso positivo o una solicitud de cambio. El proceso de gestión de defectos es el que decide qué es cada cosa.

**Moraleja:** la gestión de la configuración te dice qué versión se probó; el informe de defecto te dice qué pasó y cómo verlo otra vez. Si cualquiera de las dos cosas falta, el defecto se convierte en una discusión en lugar de una corrección.

➡️ Ya terminaste las lecciones del módulo. Pon a prueba lo aprendido en el [Reto M5](/docs/istqb/m5-reto).
