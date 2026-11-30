# 5. Habilidades esenciales y buenas prácticas

> 📖 **Syllabus CTFL v4.0:** sección 1.5 · objetivos FL-1.5.1 (K2), FL-1.5.2 (K1) y FL-1.5.3 (K2)

Una habilidad es la capacidad de hacer algo bien, y viene del conocimiento, la práctica y la aptitud. Un buen probador (*tester*) necesita algunas habilidades esenciales, saber trabajar en equipo y poder hacer prueba (*testing*) con distintos niveles de independencia. Esta lección cubre las tres cosas.

## Habilidades genéricas de un buen probador

Son genéricas, pero pesan especialmente en este trabajo:

| Habilidad | Para qué sirve en la prueba |
|-----------|-----------------------------|
| **Conocimiento de prueba** | Para ser más efectivo, por ejemplo usando técnicas de prueba (*test techniques*). |
| **Minuciosidad, cuidado, curiosidad, atención al detalle y método** | Para identificar defectos (*defects*), sobre todo los difíciles de encontrar. |
| **Buena comunicación, escucha activa y trabajo en equipo** | Para interactuar con todos los interesados, transmitir información, hacerte entender, y reportar y discutir defectos. |
| **Pensamiento analítico, pensamiento crítico y creatividad** | Para aumentar la efectividad (*effectiveness*) de la prueba. |
| **Conocimiento técnico** | Para ser más eficiente, por ejemplo usando las herramientas de prueba adecuadas. |
| **Conocimiento del dominio** | Para entender a los usuarios finales y a los representantes de negocio, y comunicarte con ellos. |

> 💡 **Tip:** fíjate en el matiz entre dos filas. El conocimiento **de prueba** te hace más *efectivo* (encuentras más y mejor). El conocimiento **técnico** te hace más *eficiente* (lo haces con menos esfuerzo).

### El mensajero de las malas noticias

Quien prueba suele ser quien trae las malas noticias, y culpar al mensajero es muy humano. Por eso la comunicación es una habilidad crucial y no un "extra":

- Comunicar resultados de prueba (*test results*) puede percibirse como una **crítica al producto y a su autor**.
- El **sesgo de confirmación** hace difícil aceptar información que contradice lo que uno ya cree. Quien escribió el código cree que funciona.
- Hay quien ve la prueba como una actividad **destructiva**, aunque contribuye mucho al éxito del proyecto y a la calidad (*quality*) del producto.

Para cambiar esa percepción, la información sobre defectos y fallos (*failures*) debe comunicarse de forma **constructiva**:

| ❌ Así no | ✅ Así sí |
|----------|----------|
| "Tu login está roto otra vez." | "Con un usuario bloqueado, el login responde con un código 500 en lugar del mensaje 'Cuenta bloqueada'. Te dejo los pasos y el trace. ¿Lo vemos juntos?" |

El primer mensaje habla de la persona y no da nada con qué trabajar. El segundo habla del comportamiento observado, incluye las condiciones, el resultado real (*actual result*) y el resultado esperado (*expected result*), y propone el siguiente paso.

## Enfoque de equipo completo

Una de las habilidades importantes de un probador es trabajar bien en equipo y aportar a los objetivos comunes. El **enfoque de equipo completo** (*whole team approach*), una práctica que viene de Extreme Programming, se apoya en esa habilidad.

La idea es simple:

- **Cualquier** miembro del equipo que tenga el conocimiento y las habilidades necesarias puede hacer cualquier tarea.
- **Todos** son responsables de la calidad.
- El equipo comparte el mismo espacio de trabajo, físico o virtual, porque estar juntos facilita la comunicación y la interacción.

Sus ventajas:

- Mejora la dinámica del equipo.
- Refuerza la comunicación y la colaboración.
- Crea sinergia, porque aprovecha las distintas habilidades del equipo en beneficio del proyecto.

En este enfoque los probadores trabajan de cerca con el resto del equipo para alcanzar el nivel de calidad deseado:

- Con los **representantes de negocio**, para ayudarles a crear pruebas de aceptación (*acceptance tests*) adecuadas.
- Con los **desarrolladores**, para acordar la estrategia de prueba (*test strategy*) y decidir los enfoques de automatización.

Así transfieren conocimiento de prueba a los demás e influyen en el desarrollo del producto.

> ⚠️ **Cuidado:** el enfoque de equipo completo no siempre es apropiado. En algunos contextos, como los sistemas críticos para la seguridad, puede hacer falta un alto nivel de independencia de la prueba (*independence of testing*).

## Independencia de la prueba

Cierto grado de independencia hace al probador más efectivo para encontrar defectos, porque sus sesgos cognitivos son distintos a los del autor. Quien escribió algo tiende a leer lo que quiso escribir.

Pero la **independencia de la prueba** no sustituye a la familiaridad: los desarrolladores pueden encontrar muchos defectos en su propio código de forma eficiente, justamente porque lo conocen.

### Niveles de independencia

| ¿Quién prueba el producto de trabajo? | Nivel de independencia |
|---------------------------------------|:----------------------:|
| Su propio autor | Ninguno |
| Compañeros del autor, del mismo equipo | Algo |
| Probadores de fuera del equipo del autor, pero de la misma organización | Alto |
| Probadores de fuera de la organización | Muy alto |

En la mayoría de los proyectos lo mejor es **combinar varios niveles**. Por ejemplo:

- Los desarrolladores hacen la prueba de componente (*component testing*) y la prueba de integración de componentes (*component integration testing*).
- El equipo de prueba hace la prueba de sistema (*system testing*) y la prueba de integración de sistemas (*system integration testing*).
- Los representantes de negocio hacen la prueba de aceptación (*acceptance testing*).

### Beneficios y desventajas

| ✅ Beneficios | ⚠️ Desventajas |
|--------------|----------------|
| Los probadores independientes suelen reconocer tipos de fallos y defectos distintos a los que ven los desarrolladores, por su formación, su perspectiva técnica y sus sesgos diferentes. | Pueden quedar aislados del equipo de desarrollo, con falta de colaboración, problemas de comunicación o una relación de confrontación. |
| Pueden verificar, cuestionar o refutar los supuestos que hicieron los interesados al especificar e implementar el sistema. | Los desarrolladores pueden perder el sentido de responsabilidad por la calidad. |
| | Pueden ser vistos como un cuello de botella, o ser culpados por los retrasos en la entrega. |

> 🎯 **En el examen:** para el enfoque de equipo completo te piden *recordar* sus ventajas (K1). Para la independencia te piden *distinguir* beneficios de desventajas (K2), así que apréndete las dos columnas de la tabla y no solo la primera. Y recuerda que más independencia no siempre es mejor.

**Moraleja:** un buen probador combina criterio técnico con tacto. Encontrar el defecto es la mitad del trabajo; la otra mitad es lograr que alguien quiera corregirlo.

➡️ Ya terminaste las lecciones del módulo. Pon a prueba lo aprendido en el [Reto M1](/docs/istqb/m1-reto).
