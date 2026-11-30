# 4. Actividades de prueba, testware y roles

> 📖 **Syllabus CTFL v4.0:** sección 1.4 · objetivos FL-1.4.1 a FL-1.4.5 (todos K2)

La prueba (*testing*) depende del contexto, pero a alto nivel hay grupos de actividades sin los cuales es poco probable alcanzar los objetivos de prueba (*test objectives*). Juntos forman el **proceso de prueba** (*test process*). Qué actividades se incluyen, cómo se hacen y cuándo ocurren se decide normalmente al planificar, según la situación de cada proyecto.

Esta es la lección más larga del módulo, porque es la sección del capítulo con más objetivos de aprendizaje: cinco.

## Las siete actividades del proceso de prueba

```
  Planificación → Análisis → Diseño → Implementación → Ejecución → Compleción
                  ¿qué       ¿cómo
                  probar?    probar?

  Monitorización y control: acompañan a todas las demás, de principio a fin
```

> ⚠️ **Cuidado:** el orden es lógico, no cronológico. En la práctica estas actividades suelen hacerse de forma iterativa o en paralelo, y siempre hay que adaptarlas al sistema y al proyecto.

### Planificación de prueba

La **planificación de prueba** (*test planning*) consiste en definir los objetivos de prueba y elegir el enfoque que mejor los alcanza dentro de las restricciones del contexto.

### Monitorización y control de prueba

- **Monitorización de prueba** (*test monitoring*): comprobar de forma continua todas las actividades de prueba y comparar el avance real con el plan.
- **Control de prueba** (*test control*): tomar las acciones necesarias para cumplir los objetivos de prueba.

Una mide, la otra actúa. "Vamos 30 % atrasados en la ejecución" es monitorización; "movemos la regresión del módulo de reportes a la siguiente iteración" es control.

### Análisis de prueba

El **análisis de prueba** (*test analysis*) responde **¿qué probar?**

- Se analiza la **base de prueba** (*test basis*) para identificar las prestaciones que se pueden probar.
- Se definen y priorizan las **condiciones de prueba** (*test conditions*), teniendo en cuenta los riesgos.
- Se evalúan la base de prueba y el objeto de prueba (*test object*) para detectar defectos (*defects*) y valorar su capacidad de ser probados (*testability*).

La base de prueba es todo aquello de donde sacas qué probar: requisitos, historias de usuario, diseños, el propio código. Fíjate en el tercer punto: al analizar ya estás probando, porque una historia de usuario ambigua es un defecto que puedes encontrar sin ejecutar nada.

### Diseño de prueba

El **diseño de prueba** (*test design*) responde **¿cómo probar?**

- Las condiciones de prueba se convierten en **casos de prueba** (*test cases*) y en otro testware, como los contratos de prueba (*test charters*).
- Se identifican los **elementos de cobertura** (*coverage items*), que sirven de guía para definir las entradas de los casos.
- Se definen los requisitos de los datos de prueba (*test data*), se diseña el entorno de prueba (*test environment*) y se identifican la infraestructura y las herramientas necesarias.

### Implementación de prueba

La **implementación de prueba** (*test implementation*) deja todo listo para ejecutar:

- Se crea o se consigue el testware necesario, por ejemplo los datos de prueba.
- Los casos de prueba se organizan en **procedimientos de prueba** (*test procedures*), que a su vez suelen agruparse en juegos de pruebas (*test suites*).
- Se crean los guiones de prueba (*test scripts*), manuales y automatizados.
- Los procedimientos se priorizan y se ordenan en un **calendario de ejecución de prueba** (*test execution schedule*).
- Se construye el entorno de prueba y se verifica que quedó bien configurado.

### Ejecución de prueba

En la **ejecución de prueba** (*test execution*):

- Se ejecutan las pruebas siguiendo el calendario, de forma manual o automatizada.
- Se comparan los resultados reales (*actual results*) con los resultados esperados (*expected results*).
- Se registran los resultados de prueba (*test results*).
- Se analizan las anomalías (*anomalies*) para identificar sus causas probables, y se reportan a partir de los fallos (*failures*) observados.

### Compleción de prueba

La **compleción de prueba** (*test completion*) suele ocurrir en los hitos del proyecto: una entrega, el fin de una iteración o el cierre de un nivel de prueba (*test level*).

- Para los defectos sin resolver se crean solicitudes de cambio o elementos del backlog del producto.
- El testware que puede servir más adelante se identifica y se archiva, o se entrega al equipo que corresponda.
- El entorno de prueba se deja en un estado acordado.
- Se analizan las actividades de prueba para sacar lecciones aprendidas y mejoras.
- Se crea un **informe de compleción de prueba** (*test completion report*) y se comunica a los interesados.

> 💡 **Sobre los términos:** "monitorización" y "compleción" son los términos del glosario oficial. En un equipo en Latinoamérica oirás "monitoreo" y "cierre de pruebas".

### Dos pares que se confunden

| Par | Cómo distinguirlos |
|-----|--------------------|
| **Análisis** vs **diseño** | El análisis produce *condiciones* de prueba (qué). El diseño produce *casos* de prueba (cómo). |
| **Diseño** vs **implementación** | El diseño *define* qué datos y qué entorno se necesitan. La implementación los *crea* y los *construye*. |

## El proceso de prueba depende del contexto

La prueba no se hace aislada: forma parte de los procesos de desarrollo de la organización, la pagan los interesados y su fin último es ayudar a cubrir sus necesidades de negocio. Por eso la manera de probar depende de factores como estos:

| Factor de contexto | Ejemplos |
|--------------------|----------|
| **Interesados** | Necesidades, expectativas, requisitos, disposición a cooperar |
| **Miembros del equipo** | Habilidades, conocimiento, experiencia, disponibilidad, necesidades de formación |
| **Dominio de negocio** | Criticidad del objeto de prueba, riesgos identificados, necesidades del mercado, regulación legal |
| **Factores técnicos** | Tipo de software, arquitectura del producto, tecnología usada |
| **Restricciones del proyecto** | Alcance, tiempo, presupuesto, recursos |
| **Factores organizacionales** | Estructura de la organización, políticas existentes, prácticas usadas |
| **Ciclo de vida de desarrollo** | Prácticas de ingeniería, métodos de desarrollo |
| **Herramientas** | Disponibilidad, usabilidad, cumplimiento |

Estos factores influyen en decisiones como la estrategia de prueba (*test strategy*), las técnicas que se usan, el grado de automatización, el nivel de cobertura (*coverage*) exigido, el nivel de detalle del testware y la forma de reportar.

## Testware: lo que produce cada actividad

El **producto de prueba** (*testware*) es el conjunto de productos de trabajo que salen de las actividades de prueba. El glosario oficial lo traduce así, aunque en la práctica casi todo el mundo dice "testware", y así lo llamaremos en esta guía.

Cada organización los produce, nombra y organiza a su manera. Esta lista no es exhaustiva, pero es la que conviene conocer:

| Actividad | Testware típico |
|-----------|-----------------|
| **Planificación** | Plan de prueba (*test plan*), calendario de prueba (*test schedule*), registro de riesgos (*risk register*), criterios de entrada (*entry criteria*) y criterios de salida (*exit criteria*) |
| **Monitorización y control** | Informes del avance de la prueba (*test progress reports*), documentación de las directivas de control, información sobre los riesgos |
| **Análisis** | Condiciones de prueba priorizadas (por ejemplo, criterios de aceptación, *acceptance criteria*) e informes de defecto (*defect reports*) sobre la base de prueba, si los defectos no se corrigen directamente |
| **Diseño** | Casos de prueba priorizados, contratos de prueba, elementos de cobertura, requisitos de datos de prueba y requisitos del entorno de prueba |
| **Implementación** | Procedimientos de prueba, guiones de prueba manuales y automatizados, juegos de pruebas, datos de prueba, calendario de ejecución de prueba y elementos del entorno de prueba |
| **Ejecución** | Bitácoras de prueba (*test logs*) e informes de defecto |
| **Compleción** | Informe de compleción de prueba, acciones de mejora para proyectos o iteraciones siguientes, lecciones aprendidas documentadas y solicitudes de cambio |

Tres detalles sobre la tabla:

- El **registro de riesgos** es una lista de riesgos con su probabilidad, su impacto y la información sobre cómo mitigarlos. El calendario de prueba, el registro de riesgos y los criterios de entrada y de salida suelen formar parte del plan de prueba.
- Entre los **elementos del entorno de prueba** están los stubs, los controladores (*drivers*), los simuladores (*simulators*) y la virtualización de servicios (*service virtualization*).
- Para que todo este testware se mantenga consistente e íntegro hace falta una buena gestión de la configuración ([Módulo 5](/docs/istqb/m5-00-overview)).

## Trazabilidad

La **trazabilidad** (*traceability*) consiste en establecer y mantener, durante todo el proceso de prueba, los vínculos entre los elementos de la base de prueba, el testware asociado a ellos (condiciones de prueba, riesgos, casos de prueba), los resultados de prueba y los defectos.

```
  Requisito RQ-12 ──> Condición de prueba ──> Caso TC-031 ──> Resultado: fallido ──> Defecto BUG-207
```

Si mañana cambia el requisito RQ-12, sabes exactamente qué casos revisar. Y si TC-031 falla, sabes qué requisito está en riesgo.

Para que la monitorización y el control sean efectivos hace falta trazabilidad. Con ella puedes:

- **Evaluar la cobertura.** La trazabilidad de los casos de prueba a los requisitos permite verificar que los requisitos están cubiertos. Si la base de prueba define criterios de cobertura (*coverage criteria*) medibles, esos criterios funcionan como indicadores clave de hasta dónde se han alcanzado los objetivos de prueba.
- **Evaluar el riesgo residual.** La trazabilidad de los resultados de prueba a los riesgos permite estimar cuánto riesgo queda en el objeto de prueba.
- **Determinar el impacto de los cambios.**
- **Facilitar las auditorías** y cumplir criterios de gobierno de TI.
- **Hacer más comprensibles los informes** de avance y de compleción, porque incluyen el estado de los elementos de la base de prueba. Eso ayuda a explicar los aspectos técnicos de la prueba a los interesados en términos que entiendan.

En resumen, la trazabilidad da información para evaluar la calidad (*quality*) del producto, la capacidad del proceso y el avance del proyecto frente a los objetivos de negocio.

## Roles en la prueba

El syllabus cubre dos roles principales, el de gestión de prueba (*test management*) y el de prueba:

| | Rol de gestión de prueba | Rol de prueba |
|---|---|---|
| **Responsabilidad general** | El proceso de prueba, el equipo de prueba y el liderazgo de las actividades de prueba | El aspecto técnico, de ingeniería, de la prueba |
| **Actividades en las que se centra** | Planificación, monitorización, control y compleción | Análisis, diseño, implementación y ejecución |

Son **roles, no puestos**:

- Distintas personas pueden asumirlos en distintos momentos. El rol de gestión de prueba puede desempeñarlo un líder de equipo, un jefe de prueba (*test manager*) o un gerente de desarrollo, entre otros.
- Una misma persona puede tener los dos roles a la vez.
- Cómo se ejerce el rol de gestión depende del contexto. En el desarrollo ágil, parte de las tareas de gestión de prueba puede asumirlas el propio equipo; las que abarcan varios equipos o a toda la organización pueden recaer en jefes de prueba externos al equipo de desarrollo.

> 🎯 **En el examen:** practica estas dos preguntas hasta contestarlas sin dudar: "¿en qué actividad se hace esta tarea?" y "¿qué actividad produce este testware?". Tu mejor material de repaso son las tablas de esta lección.

**Moraleja:** ejecutar tests es una de siete actividades. Si solo haces esa, alguien más está decidiendo qué se prueba, cómo y cuándo es suficiente, o peor todavía, nadie lo está decidiendo.
