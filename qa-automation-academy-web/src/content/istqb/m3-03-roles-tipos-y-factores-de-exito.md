# 3. Roles, tipos y factores de éxito

> 📖 **Syllabus CTFL v4.0:** sección 3.2 · objetivos FL-3.2.3 (K1), FL-3.2.4 (K2) y FL-3.2.5 (K1)

Una **revisión** (*review*) reúne a varias personas, y cada una tiene que saber qué le toca. Además, no todas las revisiones son iguales: el tipo que elijas decide su nivel de formalidad y lo que puede lograr. Esta lección cubre los roles, los tipos y los factores que hacen que una revisión salga bien.

## Roles en una revisión

Las revisiones involucran a varios **interesados** (*stakeholders*), que pueden asumir varios roles. Estos son los principales:

| Rol | Responsabilidad |
|-----|-----------------|
| **Gestor** (*manager*) | Decide qué se revisa y aporta los recursos, como personal y tiempo. |
| **Autor** (*author*) | Crea y corrige el producto de trabajo que se revisa. |
| **Moderador** (*moderator*), también llamado facilitador (*facilitator*) | Asegura que las reuniones de revisión funcionen bien. Incluye la mediación, el manejo del tiempo y un ambiente seguro en el que todos puedan hablar libremente. |
| **Escriba** (*scribe*), también llamado registrador (*recorder*) | Reúne las anomalías (*anomalies*) de los **revisores** (*reviewers*) y registra la información de la reunión: las decisiones y las anomalías nuevas que aparecen durante ella. |
| **Revisor** (*reviewer*) | Realiza las revisiones. Puede ser alguien del proyecto, un experto en la materia o cualquier otro interesado. |
| **Líder de la revisión** (*review leader*) | Asume la responsabilidad general: decide quién participa y organiza cuándo y dónde se hace la revisión. |

El syllabus aclara que también son posibles roles más detallados, como los que describe el estándar ISO/IEC 20246.

> 💡 **Sobre los términos:** el glosario oficial llama *moderador* a quien conduce la reunión. Puede que en tu equipo le digas *facilitador*; el syllabus usa los dos nombres, así que los vas a ver juntos.

### Ejemplo: quién hace qué

Volvamos al cupón de bienvenida de la lección anterior. Una misma persona puede asumir varios de estos roles, así que el reparto podría ser este:

- **Gestora de QA** (gestor y, además, líder de la revisión): decide que la historia se revisa antes del sprint, reserva el tiempo y organiza cuándo y dónde se hace.
- **Analista de negocio** (autor): corrige la historia después de la reunión.
- **Una persona de QA** (moderador): conduce la reunión, reparte la palabra y cuida el tiempo.
- **Dos desarrolladores** (revisores): revisan la historia por su cuenta y anotan sus anomalías.
- **Otra persona de QA** (escriba): registra las decisiones y las anomalías nuevas que aparecen en la reunión.

> 🎯 **En el examen:** el objetivo es K1: **recordar** qué responsabilidad tiene cada rol principal. Repasa la tabla por parejas: el gestor decide qué se revisa, el autor corrige, el moderador conduce la reunión, el escriba registra, el revisor revisa y el líder organiza.

## Tipos de revisión

Hay muchos tipos de revisión, desde la más informal hasta la revisión formal (*formal review*). El nivel de formalidad depende de factores como:

- el ciclo de vida de desarrollo de software (*software development lifecycle*) que sigue el equipo;
- la madurez del proceso de desarrollo;
- la criticidad (*criticality*) y la complejidad del producto de trabajo;
- los requisitos legales o regulatorios;
- la necesidad de un registro de auditoría (*audit trail*).

Elegir el tipo correcto es clave para lograr los objetivos de la revisión. La elección no depende solo de los objetivos: también pesan las necesidades del proyecto, los recursos disponibles, el tipo de producto y sus riesgos, el dominio de negocio y la cultura de la empresa. Además, el mismo producto puede revisarse con distintos tipos: primero una **revisión informal** (*informal review*) y después una más formal.

| Tipo | Objetivo principal | Lo que lo distingue |
|------|--------------------|---------------------|
| **Revisión informal** (*informal review*) | Detectar anomalías | No sigue un proceso definido y no tiene una salida documentada formalmente. |
| **Revisión guiada** (*walkthrough*) | Varios: evaluar la calidad (*quality*) y generar confianza en el producto, educar a los revisores, lograr consenso, generar ideas, motivar al autor a mejorar y detectar anomalías | La conduce el autor. Los revisores pueden hacer una revisión individual antes, pero no es obligatorio. |
| **Revisión técnica** (*technical review*) | Lograr consenso y tomar decisiones sobre un problema técnico | La hacen revisores técnicamente calificados y la conduce un moderador. También busca detectar anomalías, evaluar la calidad, generar ideas y motivar al autor. |
| **Inspección** (*inspection*) | Encontrar el máximo número de anomalías | Es la más formal: sigue el proceso genérico completo. Se recogen métricas para mejorar el ciclo de vida, incluido el propio proceso de inspección. El autor no puede ser líder de la revisión ni escriba. |

El syllabus describe un espectro: hay revisiones desde informales hasta formales, y la inspección es la más formal de todas.

> ⚠️ **Cuidado:** en la revisión técnica el objetivo no es encontrar el máximo número de anomalías. Lo que busca es el consenso y una decisión técnica. Encontrar el máximo número de anomalías es el objetivo principal de la inspección.

> 💡 **Analogía QA:** un texto de ayuda en la página de tu tienda en línea y el flujo de pagos no piden el mismo nivel de formalidad. El flujo de pagos puede estar sujeto a requisitos regulatorios y necesitar un registro de auditoría: esos factores pesan en la elección del tipo de revisión. Un texto de ayuda puede no tener esas exigencias.

Un caso así: el diseño del flujo de pagos. Primero se hace una revisión informal entre dos desarrolladores, para detectar anomalías rápido. Después, una inspección, porque hace falta un registro de auditoría (*audit trail*).

> 🎯 **En el examen:** el objetivo es K2: **comparar** y contrastar los tipos. Para cada tipo, memoriza su objetivo principal y lo que lo distingue. Por ejemplo, en la inspección el objetivo principal es encontrar el máximo de anomalías, y el autor no puede ser líder de la revisión ni escriba.

## Factores de éxito

Que una revisión salga bien depende de varios factores. Según el syllabus:

1. **Objetivos claros y criterios de salida (*exit criteria*) medibles.** Evaluar a los participantes nunca debe ser un objetivo.
2. **Elegir el tipo de revisión adecuado** para los objetivos, el tipo de producto, los participantes, las necesidades del proyecto y el contexto.
3. **Revisar en partes pequeñas**, para que los revisores no pierdan la concentración durante la revisión individual ni en la reunión.
4. **Dar retroalimentación** de la revisión a los interesados y a los autores, para que mejoren el producto y sus actividades.
5. **Dar tiempo suficiente** a los participantes para prepararse.
6. **Contar con el apoyo de la dirección** para el proceso de revisión.
7. **Hacer de la revisión parte de la cultura** de la organización, para promover el aprendizaje y la mejora del proceso.
8. **Capacitar a todos los participantes**, para que sepan cumplir su rol.
9. **Facilitar las reuniones.**

> ⚠️ **Cuidado:** el primer factor tiene una trampa. Evaluar a las personas nunca puede ser el objetivo de la revisión, y el moderador debe cuidar un ambiente en el que todos puedan hablar libremente.

> 💡 **Analogía QA:** revisar un *pull request* de mil líneas en una sola sesión hace fácil perder la concentración. El factor de las partes pequeñas dice lo mismo: revisa por módulo o por historia.

> 🎯 **En el examen:** el objetivo es K1: **recordar** los factores que contribuyen al éxito. Son nueve; si asocias cada uno con su idea central (objetivos, tipo, tamaño, retroalimentación, tiempo, apoyo, cultura, capacitación y facilitación), te ayuda a reconocerlos.

**Moraleja:** una revisión funciona cuando cada persona sabe su rol, el tipo elegido coincide con el objetivo y el equipo puede hablar sin miedo. Evaluar personas nunca debe ser el objetivo.

➡️ Ya terminaste las lecciones del módulo. Comprueba lo que aprendiste en el [Reto M3](/docs/istqb/m3-reto).
