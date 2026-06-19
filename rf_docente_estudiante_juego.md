# Requerimientos Funcionales — Docente y Estudiante (Módulo del Juego)

*Plataforma web EduQuiz — Ciencias Naturales con IA generativa y técnicas RAG*

---

## Docente

### R.F.09 — Dashboard principal del Docente

**Descripción:** El sistema debe proporcionar al docente un panel principal con indicadores clave de su materia, incluyendo el total de estudiantes asignados, el número de cuestionarios creados y una lista de cuestionarios pendientes con acceso directo a su creación y ejecución.

**Rol:** Docente

---

### R.F.10 — Creación manual de cuestionarios

**Descripción:** El sistema debe permitir al docente crear cuestionarios de forma manual, definiendo nombre, tema o subtema, entre 5 y 10 preguntas de opción múltiple con una sola respuesta correcta, tiempo límite por pregunta, y la posibilidad de adjuntar imagen o video. El sistema debe generar automáticamente un código de acceso numérico único al guardar el cuestionario.

**Rol:** Docente

---

### R.F.11 — Creación de cuestionarios con IA generativa (RAG)

**Descripción:** El sistema debe permitir al docente generar preguntas de opción múltiple de forma automática mediante IA generativa y técnicas RAG aplicadas sobre el libro de Ciencias Naturales, a partir de un tema o subtema especificado. Las preguntas generadas deben mostrarse para revisión, edición o eliminación antes de ser guardadas, siguiendo el mismo formato que los cuestionarios creados manualmente.

**Rol:** Docente

---

### R.F.12 — Gestión de cuestionarios

**Descripción:** El sistema debe permitir al docente listar, visualizar el detalle, editar y eliminar los cuestionarios almacenados en su biblioteca. Los cuestionarios que ya hayan sido iniciados no podrán ser editados, únicamente visualizados.

**Rol:** Docente

---

### R.F.13 — Ejecución del cuestionario en tiempo real

**Descripción:** El sistema debe permitir al docente iniciar y controlar la ejecución de un cuestionario en tiempo real, avanzando manualmente entre preguntas, visualizando el temporizador activo y el contador de respuestas recibidas. La sincronización entre el docente y los estudiantes conectados debe realizarse mediante comunicación en tiempo real con Socket.io.

**Rol:** Docente

---

### R.F.14 — Visualización de resultados y ranking completo — Docente

**Descripción:** Al finalizar el cuestionario, el sistema debe mostrar al docente una tabla completa de posiciones con el nombre, puntaje y posición de cada estudiante, ordenada de mayor a menor puntaje. Los resultados deben quedar registrados en el historial del docente.

**Rol:** Docente

---

### R.F.15 — Historial de cuestionarios del Docente

**Descripción:** El sistema debe permitir al docente acceder al historial de cuestionarios aplicados, con su nombre, fecha de aplicación y número de estudiantes participantes, con acceso al detalle de cada uno.

**Rol:** Docente

---

### R.F.16 — Dashboard del Docente con gráficos de resultados

**Descripción:** El sistema debe proporcionar al docente una sección de análisis con tres tipos de gráficos: barras horizontales con puntajes por estudiante, barras verticales con promedios por cuestionario, y gráfico de pastel con distribución de rangos de puntaje. Los gráficos deben actualizarse al seleccionar un cuestionario específico.

**Rol:** Docente

---

## Estudiante

### R.F.17 — Experiencia gamificada del Estudiante durante el test

**Descripción:** El sistema debe permitir al estudiante ingresar al cuestionario mediante un código de acceso y responder las preguntas en tiempo real con una experiencia gamificada que incluya animaciones, efectos de sonido para respuestas correctas e incorrectas, temporizador visible y retroalimentación inmediata. El avance entre preguntas debe estar sincronizado con el control del docente.

**Rol:** Estudiante

---

### R.F.18 — Visualización de puntaje y ranking individual — Estudiante

**Descripción:** Al finalizar el cuestionario, el sistema debe mostrar al estudiante su puntaje obtenido y su posición en el ranking general del grupo, con animación de resultados. El puntaje debe quedar registrado en el historial del estudiante.

**Rol:** Estudiante

---

### R.F.19 — Retroalimentación de respuestas incorrectas

**Descripción:** El sistema debe mostrar al estudiante, al finalizar el cuestionario, la lista de preguntas respondidas incorrectamente indicando la opción seleccionada y la respuesta correcta. La retroalimentación debe ser accesible desde la pantalla de resultados con navegación entre preguntas incorrectas.

**Rol:** Estudiante

---

### R.F.20 — Tutor virtual post-cuestionario (RAG)

**Descripción:** El sistema debe proporcionar al estudiante un tutor virtual conversacional basado en IA generativa y técnicas RAG, accesible de forma opcional al finalizar el cuestionario. El tutor debe responder preguntas en lenguaje natural sobre el tema evaluado utilizando el libro de Ciencias Naturales como fuente, con respuestas adecuadas al nivel del estudiante.

**Rol:** Estudiante
