# 5. Prueba de mantenimiento

> 📖 **Syllabus CTFL v4.0:** sección 2.3 · objetivo FL-2.3.1 (K2)

Un sistema en uso también cambia. Se corrige un defecto (*defect*), se agrega una mejora, se migra a otra plataforma o, algún día, se retira. Cada uno de esos cambios necesita una prueba (*testing*) propia. A esa prueba se le llama **prueba de mantenimiento** (*maintenance testing*).

## Qué es el mantenimiento

El **mantenimiento** (*maintenance*) es la modificación de un sistema que ya está en operación. El syllabus señala que puede ser de tres tipos:

| Tipo de cambio | Qué significa, según el syllabus |
|----------------|----------------------------------|
| **Correctivo** (*corrective*) | Corregir lo que no funciona. |
| **Adaptativo** | Adaptarse a cambios en el entorno. |
| **Para mejorar** | Mejorar el desempeño o la mantenibilidad (*maintainability*). |

Los cambios de mantenimiento pueden llegar en liberaciones planificadas o no planificadas (*unplanned releases/deployments*). Las liberaciones no planificadas incluyen las correcciones urgentes (*hot fixes*).

> 💡 **Sobre los términos:** *hot fix* es el nombre que usa el syllabus. Lo que importa es la idea: una liberación no planificada para resolver algo urgente.

El syllabus remite a la norma ISO/IEC 14764 para los detalles de las categorías de mantenimiento.

> ⚠️ **Cuidado:** la definición de prueba de mantenimiento del glosario en español habla de un "sistema operativo". Se refiere a un sistema en operación (*operational system*), es decir, un sistema en uso, no al sistema operativo de una computadora.

## Qué es la prueba de mantenimiento

Probar los cambios en un sistema en operación (*operational system*) incluye dos cosas:

1. **Evaluar si la implementación del cambio tuvo éxito.**
2. **Revisar si hubo regresiones** en las partes del sistema que no cambiaron, que suelen ser la mayor parte del sistema.

La segunda parte conecta con la [lección 4](/docs/istqb/m2-04-tipos-de-prueba): la prueba de regresión (*regression testing*) es la que comprueba que lo que no se tocó sigue funcionando.

El alcance de la prueba de mantenimiento depende, sobre todo, de tres factores:

- El grado de riesgo del cambio.
- El tamaño del sistema existente.
- El tamaño del cambio.

## Análisis de impacto antes del cambio

Antes de hacer un cambio puede hacerse un análisis de impacto (*impact analysis*). Sirve para decidir si el cambio debe hacerse, según sus posibles consecuencias en otras áreas del sistema. El mismo análisis ayuda a delimitar el alcance de la prueba de regresión (*regression testing*), como vimos en la lección 4.

> ⚠️ **Cuidado:** no confundas el **mantenimiento** con la **prueba de mantenimiento**. El primero es el cambio que se hace al sistema en operación; la segunda es la prueba de ese cambio y de sus efectos en el resto del sistema.

## Disparadores: qué activa la prueba de mantenimiento

El syllabus llama **disparadores** (*triggers*) a las situaciones que activan el mantenimiento y su prueba. Los agrupa en tres categorías:

| Disparador | Ejemplo en la tienda | Qué hay que probar, según el syllabus |
|------------|----------------------|---------------------------------------|
| **Modificaciones**: mejoras planificadas por liberación, cambios correctivos o *hot fixes* | Una liberación planificada agrega cupones de temporada; un *hot fix* corrige un cobro doble. | Los cambios, y las partes que no cambiaron para descartar regresiones. |
| **Actualizaciones o migraciones** del entorno operativo, por ejemplo de una plataforma a otra | La tienda se muda de un servidor a otro, o los pedidos de un sistema antiguo pasan al nuevo. | Las pruebas asociadas al nuevo entorno y al software modificado. Si se migran datos desde otra aplicación, también pruebas de la conversión de datos. |
| **Retiro** (*retirement*), cuando la aplicación llega al fin de su vida | Se da de baja un módulo de reportes antiguo, pero hay que conservar sus pedidos. | Si se requieren periodos de retención de datos largos, pruebas del archivado de datos. Si ciertos datos hacen falta durante ese periodo, pruebas de los procedimientos de restauración y recuperación después del archivado. |

Una migración se parece a mudarte de casa: aunque los muebles sean los mismos, tienes que comprobar que la luz, el agua y el gas funcionan en la casa nueva.

## Practica: ¿qué disparador es?

Tapa la columna de la derecha e intenta responder antes de leerla.

| Situación | Disparador |
|-----------|------------|
| Se libera la mejora de envíos que estaba planificada para este trimestre. | Modificación (mejora planificada) |
| Un *hot fix* corrige un cobro doble en el checkout. | Modificación (corrección urgente) |
| La tienda pasa su base de datos a otro proveedor de hosting. | Actualización o migración del entorno operativo |
| Un módulo antiguo se da de baja, y sus pedidos deben conservarse durante muchos años. | Retiro |

> 🎯 **En el examen:** este objetivo es K2 y pide *resumir* la prueba de mantenimiento y sus disparadores. Un buen resumen dice qué es (probar los cambios en un sistema en operación, incluido el impacto en lo que no cambió) y nombra las tres categorías de disparadores.

**Moraleja:** cada cambio a un sistema en operación plantea dos preguntas: ¿funcionó el cambio? y ¿se rompió algo que no tocamos? La prueba de mantenimiento responde a ambas.

➡️ Ya terminaste las lecciones del módulo. Pon a prueba lo aprendido en el [Reto M2](/docs/istqb/m2-reto).
