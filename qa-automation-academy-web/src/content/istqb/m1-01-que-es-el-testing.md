# 1. ¿Qué es el testing?

> 📖 **Syllabus CTFL v4.0:** sección 1.1 · objetivos FL-1.1.1 (K1) y FL-1.1.2 (K2)

Todos hemos sufrido software que no hace lo que debería: la app del banco que duplica un cargo, el checkout que se queda cargando, el formulario que borra todo al dar "Enviar". Cuando el software falla, alguien pierde dinero, tiempo o reputación, y en sistemas críticos puede haber personas lastimadas.

La **prueba** (*testing*) es el conjunto de actividades con las que **descubrimos defectos** (*defects*) **y evaluamos la calidad** (*quality*) de los productos de trabajo de software. Lo que se está probando en cada momento se llama **objeto de prueba** (*test object*): puede ser un componente, un sistema completo o un documento de requisitos.

## Dos ideas equivocadas sobre la prueba

**"Probar es ejecutar el software y ver qué pasa."** Ejecutar es solo una parte. Antes hay que decidir qué probar y cómo, y después hay que analizar resultados y reportarlos. Todo eso también es prueba, y tiene que ir alineado con la forma en que el equipo desarrolla (lo verás en el [Módulo 2](/docs/istqb/m2-00-overview)).

**"Probar es comprobar que se cumplen los requisitos."** Eso es la mitad del trabajo:

| | Pregunta que responde | Ejemplo en una tienda en línea |
|---|---|---|
| **Verificación** (*verification*) | ¿El sistema cumple lo que se especificó? | El requisito dice "el cupón descuenta 10 %" y el total baja 10 %. |
| **Validación** (*validation*) | ¿El sistema cubre lo que los usuarios y demás interesados necesitan en su entorno real? | El cupón funciona, pero el campo para escribirlo está tan escondido que casi nadie lo encuentra. |

Un producto puede pasar toda la verificación y aun así no servirle a quien lo usa. La prueba incluye las dos.

## Prueba dinámica y prueba estática

- **Prueba dinámica** (*dynamic testing*): se **ejecuta** el software. Es lo que haces cuando corres una suite de Playwright o sigues un caso de prueba (*test case*) a mano. Para derivar esos casos se usan técnicas de prueba (*test techniques*, [Módulo 4](/docs/istqb/m4-00-overview)).
- **Prueba estática** (*static testing*): **no** se ejecuta nada. Incluye las revisiones (*reviews*) y el análisis estático (*static analysis*): leer una historia de usuario antes del sprint, revisar un pull request, dejar que el linter marque código sospechoso ([Módulo 3](/docs/istqb/m3-00-overview)).

> 💡 **Analogía:** revisar una receta antes de cocinar es prueba estática: detectas que faltan las cantidades sin encender la estufa. Probar el platillo ya servido es prueba dinámica.

## No es solo una actividad técnica

La prueba también se **planifica, gestiona, estima, monitoriza y controla** ([Módulo 5](/docs/istqb/m5-00-overview)). Y aunque los probadores (*testers*) usan herramientas ([Módulo 6](/docs/istqb/m6-00-overview)), probar es sobre todo trabajo intelectual: requiere conocimiento especializado, capacidad de análisis, pensamiento crítico y pensamiento sistémico. La herramienta ejecuta; decidir qué vale la pena ejecutar sigue siendo tu trabajo.

## Objetivos de prueba

¿Para qué probamos? Los **objetivos de prueba** (*test objectives*) típicos son:

1. **Evaluar productos de trabajo** como requisitos, historias de usuario, diseños y código.
2. **Provocar fallos** (*failures*) **y encontrar defectos.**
3. **Asegurar la cobertura** (*coverage*) requerida de un objeto de prueba.
4. **Reducir el nivel de riesgo** (*risk level*) de una calidad de software insuficiente.
5. **Verificar** que se cumplieron los requisitos especificados.
6. **Verificar el cumplimiento** de requisitos contractuales, legales y regulatorios.
7. **Dar información a los interesados** (*stakeholders*) para que tomen decisiones fundamentadas.
8. **Generar confianza** en la calidad del objeto de prueba.
9. **Validar** que el objeto de prueba está completo y funciona como los interesados esperan.

Los objetivos **cambian con el contexto**: el producto de trabajo que se prueba, el nivel de prueba (*test level*), los riesgos, el ciclo de vida de desarrollo que sigue el equipo y factores de negocio como la estructura de la empresa, la competencia o el tiempo de salida al mercado.

El mismo equipo persigue objetivos distintos en momentos distintos:

| Momento | Objetivo que domina |
|---------|---------------------|
| Leer las historias de usuario antes de planear el sprint | Evaluar productos de trabajo |
| Una desarrolladora prueba el componente que acaba de escribir | Provocar fallos y encontrar defectos |
| La semana previa a liberar a producción | Dar información para decidir y generar confianza |
| Una app bancaria frente a una auditoría | Verificar el cumplimiento regulatorio |

> 🎯 **En el examen:** este objetivo es K1, así que te pedirán *reconocer* objetivos típicos en una lista. Cuidado con dos opciones que suenan bien y no lo son: "demostrar que el software no tiene defectos" (imposible, como verás en los [siete principios](/docs/istqb/m1-03-siete-principios)) y "corregir los defectos encontrados", que es depurar (*debugging*) y no probar.

## Probar no es depurar

Son dos actividades separadas:

- La **prueba** dispara fallos causados por defectos en el software (prueba dinámica) o encuentra defectos directamente en el objeto de prueba (prueba estática).
- **Depurar** es lo que viene después: buscar la causa del fallo, analizarla y eliminarla.

Cuando una prueba dinámica dispara un fallo, la depuración suele seguir tres pasos:

1. **Reproducir** el fallo.
2. **Diagnosticar**: encontrar el defecto que lo causa.
3. **Corregir** el defecto.

Y con la corrección hecha, la pelota vuelve a la prueba:

- **Prueba de confirmación** (*confirmation testing*): comprueba que la corrección resolvió el problema. De preferencia la ejecuta la misma persona que hizo la prueba original.
- **Prueba de regresión** (*regression testing*): comprueba que la corrección no está causando fallos en otras partes del objeto de prueba.

```
  PRUEBA dinámica ──> fallo ──> DEPURAR: reproducir → diagnosticar → corregir
                                                                        │
  PRUEBA de confirmación (+ regresión) <────────────────────────────────┘
```

Con la prueba estática el camino es más corto. Una revisión señala el defecto directamente, así que no hay nada que reproducir ni diagnosticar: depurar se reduce a eliminarlo. La prueba estática no puede provocar fallos, porque no ejecuta nada.

> 💡 **Analogía QA:** tu suite falla en `checkout.spec.ts`: esa es la prueba haciendo su trabajo. Abrir el trace, descubrir que el total se calcula sin impuestos y corregir el cálculo es depurar. Volver a correr ese test es la prueba de confirmación; correr la suite completa es la prueba de regresión.

**Moraleja:** probar es evaluar la calidad y encontrar defectos, con ejecución o sin ella, para que alguien pueda decidir mejor. Arreglar lo encontrado es otro trabajo, y se llama depurar.
