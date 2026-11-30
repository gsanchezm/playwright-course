# 3. Niveles de prueba

> 📖 **Syllabus CTFL v4.0:** sección 2.2.1 · objetivo FL-2.2.1 (K2)

La prueba (*testing*) de una tienda en línea no se hace de golpe. Primero se revisa una función aislada, luego cómo se conectan las piezas, después el sistema completo y, al final, si el negocio y los usuarios lo aceptan. Cada una de esas etapas es un **nivel de prueba** (*test level*): un grupo de actividades de prueba que se organizan y se gestionan juntas.

## Qué es un nivel de prueba

Cada nivel de prueba es una instancia del proceso de prueba (*test process*) aplicada al software en una fase concreta del desarrollo, desde componentes individuales hasta sistemas completos o, cuando aplica, sistemas de sistemas.

Los niveles se relacionan con las demás actividades del ciclo de vida. En los modelos secuenciales, los criterios de salida (*exit criteria*) de un nivel suelen formar parte de los criterios de entrada (*entry criteria*) del siguiente. En algunos modelos iterativos esto puede no aplicar. Además, las actividades de desarrollo pueden abarcar varios niveles, y los niveles pueden solaparse en el tiempo.

> ⚠️ **Cuidado:** un nivel de prueba no es una fase del proyecto que se cierra para siempre. El syllabus dice que pueden solaparse en el tiempo, así que no los trates como una secuencia rígida.

## Los cinco niveles del syllabus

El syllabus describe cinco niveles:

| Nivel | Foco, según el syllabus | Detalle que conviene recordar |
|-------|-------------------------|-------------------------------|
| **Prueba de componente** (*component testing*), también llamada *unit testing* | Componentes individuales, probados de forma aislada. | Suele requerir soporte específico, como un arnés de prueba (*test harness*) o un marco de trabajo para prueba unitaria (*unit test framework*). Normalmente la hacen los desarrolladores en sus entornos de desarrollo. |
| **Prueba de integración de componentes** (*component integration testing*), también llamada *unit integration testing* | Las interfaces y las interacciones entre componentes. | Depende mucho de la estrategia de integración: de abajo hacia arriba (*bottom-up*), de arriba hacia abajo (*top-down*) o *big-bang*. |
| **Prueba de sistema** (*system testing*) | El comportamiento general y las capacidades de todo el sistema o producto. | Incluye pruebas funcionales (*functional testing*) de tareas de extremo a extremo y pruebas no funcionales (*non-functional testing*). Algunas características, como la usabilidad (*usability*), se prueban mejor en el sistema completo y en un entorno representativo. Puede hacerla un equipo de prueba independiente y se relaciona con las especificaciones del sistema. |
| **Prueba de integración de sistemas** (*system integration testing*) | Las interfaces del sistema sujeto a prueba (*system under test*) con otros sistemas y servicios externos. | Requiere entornos de prueba (*test environments*) adecuados, preferiblemente parecidos al entorno operativo. |
| **Prueba de aceptación** (*acceptance testing*) | La validación (*validation*) y la demostración de que el sistema está listo para su despliegue, es decir, que cumple las necesidades de negocio del usuario. | Idealmente la hacen los usuarios previstos. Sus formas principales son la prueba de aceptación de usuario (*user acceptance testing*, UAT), la prueba de aceptación operativa (*operational acceptance testing*), la prueba de aceptación contractual (*contractual acceptance testing*), la prueba de aceptación de regulación (*regulatory acceptance testing*), la prueba alfa (*alpha testing*) y la prueba beta (*beta testing*). |

> 🎯 **En el examen:** este objetivo es K2, así que debes *distinguir* los cinco niveles. Apóyate en los atributos de la siguiente sección: si puedes decir qué objeto se prueba, con qué objetivo, a partir de qué base y quién lo hace, sabrás de qué nivel se trata.

## Atributos para distinguir los niveles

El syllabus distingue los niveles con una lista de atributos (no exhaustiva) para evitar que las actividades de prueba se solapen:

| Atributo | Pregunta que responde |
|----------|-----------------------|
| Objeto de prueba (*test object*) | ¿Qué se está probando: un componente, una integración, un sistema completo? |
| Objetivos de prueba (*test objectives*) | ¿Qué se quiere lograr con este nivel? |
| Base de prueba (*test basis*) | ¿De qué documentos o artefactos se derivan los casos? |
| Defectos (*defects*) y fallos (*failures*) | ¿Qué tipo de defectos y de fallos se busca encontrar? |
| Enfoque y responsabilidades | ¿Quién lo hace y de qué manera? |

## Los niveles en la tienda en línea

| Nivel | Ejemplo en la tienda |
|-------|----------------------|
| Componente | La función que calcula el envío a partir del total del carrito. |
| Integración de componentes | El carrito llama a la función de descuentos y el resultado llega bien al cálculo del total. |
| Sistema | El flujo de compra completo, desde el carrito hasta la confirmación del pedido. |
| Integración de sistemas | La tienda se comunica con el proveedor externo de pagos y recibe su confirmación. |
| Aceptación | Un representante de negocio confirma que el flujo cumple lo que la tienda necesita vender. |

Fíjate en el criterio de cada fila: los niveles se distinguen por *qué* se prueba y *con qué objetivo*.

## Practica: ¿a qué nivel pertenece cada situación?

Tapa la columna de la derecha e intenta responder antes de leerla.

| Situación | Nivel |
|-----------|-------|
| Un desarrollador prueba la función de impuestos de forma aislada, con un arnés de prueba. | Prueba de componente |
| El carrito llama a la función de descuentos y el total se calcula bien. | Prueba de integración de componentes |
| Se recorre el flujo de compra completo, de principio a fin. | Prueba de sistema |
| La tienda intercambia mensajes con un servicio externo de envíos para consultar tarifas. | Prueba de integración de sistemas |
| Los representantes de negocio confirman que la tienda cumple lo que necesitan para salir a producción. | Prueba de aceptación |

> 🎯 **En el examen:** para distinguir niveles, no basta con memorizar los nombres. Compara cada nivel con los cinco atributos de la tabla anterior, porque así es como el syllabus diferencia unos de otros.

> 💡 **Tip:** si quieres repasar qué significan verificación (*verification*) y validación (*validation*) antes de esta lección, están en la [lección 1 del Módulo 1](/docs/istqb/m1-01-que-es-el-testing). El syllabus centra la prueba de aceptación en la validación.

**Moraleja:** los niveles de prueba organizan la prueba desde lo más pequeño, un componente, hasta lo más grande, el sistema, y luego hacia el usuario. Lo que los distingue es el objeto que prueban, su objetivo, su base, los defectos que buscan y quién los hace.
