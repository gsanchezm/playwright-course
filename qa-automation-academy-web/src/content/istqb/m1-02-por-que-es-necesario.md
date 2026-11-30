# 2. ¿Por qué es necesario el testing?

> 📖 **Syllabus CTFL v4.0:** sección 1.2 · objetivos FL-1.2.1 (K2), FL-1.2.2 (K1) y FL-1.2.3 (K2)

Imagina este escenario real:

> Viernes, 6 de la tarde. El equipo libera el nuevo cálculo de envíos sin probarlo "porque era un cambio chiquito". El lunes hay 340 pedidos con envío cobrado dos veces, soporte está saturado y alguien tiene que reembolsar uno por uno.

Nadie quería ese resultado. Lo que faltó fue información: nadie sabía, antes de liberar, qué tan bien funcionaba el cambio. Darle esa información al equipo es el trabajo de la prueba (*testing*).

La prueba es una forma de **control de la calidad** (*quality control*) que ayuda a alcanzar los objetivos acordados dentro de las restricciones de alcance, tiempo, calidad (*quality*) y presupuesto. Y no es exclusiva del equipo de pruebas: cualquier interesado puede usar habilidades de prueba para acercar el proyecto al éxito.

## Cómo contribuye la prueba al éxito

- **Detecta defectos** (*defects*) **de forma rentable.** Esos defectos luego se eliminan con depuración, que no es una actividad de prueba. Por eso se dice que la prueba mejora la calidad de forma **indirecta**: ella encuentra, otros corrigen.
- **Evalúa la calidad de forma directa** en distintas etapas del ciclo de vida. Esas mediciones alimentan decisiones del proyecto, como pasar a la siguiente fase o liberar.
- **Representa al usuario dentro del proyecto.** Tener usuarios reales sentados con el equipo casi nunca es posible: es caro y no suelen estar disponibles. El probador (*tester*) cuida que sus necesidades se tomen en cuenta durante todo el desarrollo.
- **Cumple obligaciones.** A veces la prueba es un requisito contractual o legal, o hace falta para cumplir normas regulatorias.

> 🎯 **En el examen:** el objetivo es *ejemplificar* (K2). No te van a pedir la lista de memoria: te darán situaciones y tendrás que reconocer cuál muestra una contribución real de la prueba. Desconfía de las opciones que dicen que la prueba "garantiza" o "asegura" la calidad.

## Testing no es lo mismo que QA

En muchas empresas se usan como sinónimos, pero no lo son:

| | Prueba | Aseguramiento de la calidad (*quality assurance*, QA) |
|---|---|---|
| **Se orienta a** | El **producto** | El **proceso** |
| **Enfoque** | **Correctivo** | **Preventivo** |
| **Idea de fondo** | Realizar las actividades que ayudan a alcanzar un nivel de calidad adecuado. | Si se sigue correctamente un buen proceso, el resultado será un buen producto. |
| **Usa los resultados de prueba** (*test results*) **para** | Corregir defectos. | Saber qué tan bien están funcionando los procesos de desarrollo y de prueba. |

Dos precisiones que conviene tener claras:

- La prueba es una forma importante de control de la calidad, pero no la única. También lo son los métodos formales (comprobación de modelos y demostración de corrección), la simulación y el prototipado.
- QA aplica tanto al proceso de desarrollo como al de prueba, y es **responsabilidad de todas las personas del proyecto**, no de un departamento.

> ⚠️ **Cuidado:** tu puesto puede llamarse "QA Engineer" aunque tu trabajo diario sea probar. En el examen quédate con el par: **prueba = producto y corrección; QA = proceso y prevención**.

## Error, defecto, fallo y causa raíz

Cuatro palabras que en una junta se usan como si fueran lo mismo y que en el examen son cuatro cosas distintas:

```
  causa raíz  ──>  error  ──>  defecto  ──>  fallo
  el porqué        de una      en un         al ejecutar
  de fondo         persona     artefacto     el software
```

- **Error** (*error*): la equivocación de una persona. Ocurre por presión de tiempo, por la complejidad del producto, de los procesos, de la infraestructura o de las interacciones, por cansancio o por falta de formación.
- **Defecto** (*defect*): lo que el error deja en un producto de trabajo. Coloquialmente, un *bug*. Puede estar en el código, pero también en una especificación de requisitos, en un guion de prueba (*test script*) o en un archivo de build. Un defecto en un producto temprano, si nadie lo detecta, suele provocar defectos en los productos que se derivan de él.
- **Fallo** (*failure*): lo que ocurre cuando se ejecuta el código defectuoso y el sistema no hace lo que debería, o hace algo que no debería.
- **Causa raíz** (*root cause*): la razón de fondo por la que ocurrió el problema, por ejemplo la situación que llevó al error. Se identifica con un análisis de la causa raíz (*root cause analysis*), que normalmente se hace cuando ocurre un fallo o se identifica un defecto. La idea es que, al atacarla, se eviten fallos o defectos parecidos, o al menos sean menos frecuentes.

> 💡 **Sobre los términos:** el glosario oficial dice **fallo**. En Latinoamérica es más común oír "falla"; significan lo mismo, pero en el examen en español verás "fallo".

### No todo defecto se convierte en fallo

Algunos defectos producen un fallo siempre que se ejecutan. Otros solo en circunstancias específicas. Y algunos nunca llegan a producir uno.

Tampoco todos los fallos vienen de un error humano: también pueden deberse a **condiciones del entorno**, como la radiación o los campos electromagnéticos que alteran el firmware.

### Un ejemplo completo

Una tienda en línea ofrece envío gratis en compras de $500 o más.

| Eslabón | En el ejemplo |
|---------|---------------|
| **Causa raíz** | Las historias de usuario se escriben con prisa y nadie las revisa antes de desarrollarlas. |
| **Error** | Quien redacta la historia escribe "envío gratis en compras mayores a $500", cuando el negocio pidió "de $500 o más". |
| **Defecto** | La historia quedó mal redactada (un defecto en un producto de trabajo) y, a partir de ella, el código compara `total > 500` en lugar de `total >= 500` (otro defecto, derivado del primero). |
| **Fallo** | Una clienta con un carrito de exactamente $500 ve que se le cobra el envío. |

Si nadie comprara nunca por exactamente $500, el defecto seguiría ahí sin producir un solo fallo. Y si solo se corrige el `>`, la próxima historia redactada con prisa traerá un defecto parecido: por eso importa la causa raíz.

> 🎯 **En el examen:** el objetivo es *distinguir* (K2), así que prepárate para leer una historia y clasificar cada parte. Regla rápida: el **error** lo comete una persona, el **defecto** está en un artefacto, el **fallo** se observa cuando el sistema se ejecuta, y la **causa raíz** es el porqué de fondo.

**Moraleja:** la prueba no arregla nada por sí misma. Su valor está en decirte a tiempo qué tan lejos está el producto de lo que se necesita, y en darte pistas para que el mismo problema no se repita.
