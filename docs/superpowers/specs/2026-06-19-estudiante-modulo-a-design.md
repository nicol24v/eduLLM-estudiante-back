# Diseño — Módulo A: Experiencia de Juego del Estudiante

**Fecha:** 2026-06-19  
**Proyecto:** EduQuiz — Plataforma web Ciencias Naturales con IA  
**Scope:** Módulo A — juego en tiempo real (RF.17, RF.18, RF.19 parcial)  
**Proyectos implicados:** `eduLLM-Estudiante-Back` (nuevo), `eduLLM-Estudiante-Front` (nuevo), `eduLLM-Profesor-BACK-dashboard` (cambios menores)

---

## 1. Contexto

El ecosistema EduQuiz es una arquitectura de microservicios dockerizados:

| Servicio | Stack | Puerto interno | Responsabilidad |
|---|---|---|---|
| `eduLLM-Gateway` | Java/Spring | — | Valida JWT, enruta HTTP y WebSocket |
| `eduLLM-Auth` | Java/Spring Boot | 8081 | Emite JWT vía `POST /api/auth/login` |
| `eduLLM-Admin-Back` | — | — | Gestiona la BD `edu_llm` (migraciones) |
| `eduLLM-Profesor-BACK-dashboard` | Node.js + Express + Socket.io | 8085 | Cuestionarios, sala de juego, socket server |
| `eduLLM-RAG` | Python | — | Tutor virtual (Módulo B) |
| `eduLLM-Estudiante-Back` | Node.js + Express + Prisma | nuevo | APIs REST del estudiante |
| `eduLLM-Estudiante-Front` | React + Vite | 8003 | SPA del estudiante |

La BD compartida es PostgreSQL `edu_llm` (schema `comun`). Ningún microservicio ejecuta migraciones propias — la BD la administra `eduLLM-Admin-Back`.

El servidor de sockets ya está en el back del profesor (`SocketServer.js`). Los estudiantes se conectan a ese servidor como `role=player`. El student back **no tiene servidor socket**.

---

## 2. Arquitectura del Módulo A

```
[Estudiante Browser :8003]
       │
       ├── HTTP ──────────────────► [Gateway] ──► [Auth MS]          login
       ├── HTTP ──────────────────► [Gateway] ──► [Student Back]     pre-join
       │
       └── WebSocket ─────────────► [Gateway] ──► [Profesor Back :8085]
           query: { role: 'player' }                  └── SQLite (in-memory)
           auth:  { token: jwt }                      └── PostgreSQL edu_llm
```

**Decisión clave (Enfoque A):** Antes de conectar el socket, el front llama al student back para resolver el `id_estudiante_materia` del alumno autenticado para la materia del cuestionario. Este ID se usa como `playerId` en `player:join`. El back del profesor lo usa en `PrismaGameRepository.finalizeGame()` para persistir resultados.

---

## 3. Flujo completo del estudiante

```
1. /login          → POST gateway/api/auth/login { username, password }
                     Respuesta: JWT → guardado en useAuthStore (localStorage)
                     Redirige a /

2. /              → Pantalla principal con botón "Unirse a sala" → /join

3. /join           → Estudiante ingresa código de sala (ej. ABC123)
                     GET gateway/api/estudiante/game/pre-join?codigoAcceso=ABC123
                     Header: Authorization: Bearer <jwt>
                     Gateway inyecta X-User-Id, X-User-Role, X-Username
                     Student Back devuelve: { id_estudiante_materia, nombre, apellido_paterno }
                     Front guarda en useAuthStore y navega a /game/ABC123

4. /game/:code     → Socket connect: io(GATEWAY_URL, {
                         query: { role: 'player' },
                         auth: { token: jwt }
                       })
                     Emite: player:join { codigoAcceso, playerId: id_estudiante_materia, nickname }
                     → Máquina de estados según eventos del socket
```

---

## 4. Máquina de estados del juego (front)

| Estado | Disparado por | Componente renderizado |
|---|---|---|
| `SHOW_ROOM` | ACK de `player:join` | `WaitingRoom` |
| `SHOW_START` | `game:started` | `GameStart` |
| `SHOW_PREPARED` | Transición local tras `game:leaderboard` (entre preguntas) | `Prepared` |
| `SHOW_QUESTION` | `game:question` — pregunta visible, opciones deshabilitadas, cooldown corriendo | `Question` |
| `SELECT_ANSWER` | `game:open_answers` — opciones habilitadas | `Answers` |
| `POST_ANSWER` | ACK de `player:answer` (estado local) | `PostAnswer` |
| `SHOW_LEADERBOARD` | `game:leaderboard` | `Leaderboard` |
| `FINISHED` | `game:finished` | `FinalResults` |

`POST_ANSWER` y `SHOW_PREPARED` son estados **locales del front** — no vienen del servidor. `POST_ANSWER` se activa tras el ACK de `player:answer` y se reemplaza cuando llega `game:leaderboard` o `game:question`. `SHOW_PREPARED` se activa localmente al recibir `game:leaderboard` (animación breve de transición) antes de que el servidor envíe la siguiente `game:question`.

### Eventos socket escuchados por el estudiante

| Evento | Acción |
|---|---|
| `game:player_joined` | Actualizar lista de jugadores en sala de espera |
| `game:player_left` | Remover jugador de la lista |
| `game:started` | Transición a `SHOW_START` |
| `game:question` | Transición a `SHOW_PREPARED` → `SHOW_QUESTION` |
| `game:open_answers` | Transición a `SELECT_ANSWER` |
| `game:leaderboard` | Transición a `SHOW_LEADERBOARD` |
| `game:finished` | Transición a `FINISHED` |
| `game:kicked` | Redirigir a `/join` con mensaje de error |

### Eventos socket emitidos por el estudiante

| Evento | Cuándo |
|---|---|
| `player:join` | Al llegar a `/game/:code` |
| `player:answer` | Al seleccionar opción en `SELECT_ANSWER` |
| `player:leave` | Solo en `SHOW_ROOM` (salir voluntariamente) |

---

## 5. Pantallas del front

### `/login`
- Formulario email + password
- `POST` al gateway → auth MS
- JWT guardado en `useAuthStore`
- Si ya tiene JWT válido → redirect a `/`

### `/` (Home)
- Navbar con nombre del estudiante + botón Logout
- Botón principal "Unirse a sala" → navega a `/join`
- (Módulo B: aquí irán historial, perfil, etc.)

### `/join`
- Input para el código de sala (6 caracteres)
- Al enviar: `GET /api/estudiante/game/pre-join?codigoAcceso=XXX`
- Errores manejados: sala no encontrada (404), ya inició (400), estudiante no matriculado en esa materia (403)
- Al éxito: guardar `id_estudiante_materia` + nickname en store → navegar a `/game/:code`

### `/game/:code` — estados

**SHOW_ROOM (WaitingRoom)**
- Código de sala visible
- Lista de participantes conectados (actualiza con `game:player_joined` / `game:player_left`)
- Mensaje "Esperando que el profesor inicie la prueba..."

**SHOW_START (GameStart)**
- Título del quiz
- Total de preguntas
- Animación de inicio

**SHOW_PREPARED (Prepared)**
- Countdown visual "Prepárate..." antes de abrir las respuestas

**SHOW_QUESTION (Question)**
- Pregunta visible (texto + imagen si aplica)
- Opciones visibles pero deshabilitadas (cooldown activo)
- Timer corriendo

**SELECT_ANSWER (Answers)**
- Opciones activas con colores (rojo/azul/amarillo/verde) e íconos (triángulo/rombo/círculo/cuadrado)
- Timer activo
- Al seleccionar: emite `player:answer` → transición a `POST_ANSWER`

**POST_ANSWER (PostAnswer)**
- ✔ Respuesta Correcta / ✖ Respuesta Incorrecta (con la correcta resaltada)
- Puntos obtenidos: `+X pts`
- Retroalimentación: texto de `tbl_t_opcion.retroalimentacion` de la opción correcta
- Puntaje acumulado
- "Esperando al profesor..."

**SHOW_LEADERBOARD (Leaderboard)**
- Tabla de posiciones con posición del estudiante resaltada
- Nickname, puntaje, posición

**FINISHED (FinalResults)**
- Puntaje final + posición `#N`
- Lista pregunta a pregunta: texto, opción elegida (✔/✖), opción correcta si erró, puntos
- Botón "Hablar con tu tutor virtual" (placeholder — Módulo B)
- Botón "Volver al inicio" → `/`

---

## 6. Estado Zustand

### `useAuthStore`
```js
{
  token: string | null,
  id_usuario: number | null,
  nombre: string | null,
  apellido_paterno: string | null,
  rol: string | null,
  id_estudiante_materia: number | null,  // guardado tras pre-join
  login(token, userData),
  setPreJoinData(id_estudiante_materia, nombre, apellido_paterno),
  logout(),
}
```

### `useGameStore`
```js
{
  status: GameStatus | null,
  codigoAcceso: string | null,
  quizTitle: string | null,
  totalPreguntas: number | null,
  currentQuestion: {
    index, total, texto, opciones, tiempo_limite, cooldown, image_url
  } | null,
  myAnswer: {
    opcionId, isCorrect, points, retroalimentacion, correctOpcionId
  } | null,
  score: number,                // acumulado local
  leaderboard: LeaderboardEntry[],
  myPosition: number | null,
  answerHistory: [{             // para pantalla FINISHED
    pregunta_id, texto, opciones,
    selectedOpcionId, isCorrect, correctOpcionId,
    retroalimentacion, points
  }],
  setStatus(status),
  setQuestion(questionData),
  submitAnswer(opcionId, ackResult),  // guarda myAnswer + empuja a answerHistory
  setLeaderboard(leaderboard, myPlayerId),
  reset(),
}
```

---

## 7. Student Back — `eduLLM-Estudiante-Back`

### Stack
Node.js + Express + Prisma 5 — idéntico al `eduLLM-Profesor-BACK-dashboard`.

### Estructura de archivos
```
eduLLM-Estudiante-Back/
├── server.js
├── src/
│   ├── app.js
│   ├── config/
│   │   ├── prisma.js
│   │   └── logger.js
│   ├── middlewares/
│   │   ├── auth.middleware.js      lee X-User-Id, X-User-Role, X-Username
│   │   ├── requireEstudiante.js    valida rol=estudiante
│   │   ├── errorHandler.js
│   │   └── logger.middleware.js
│   ├── routes/v1/
│   │   └── game.routes.js
│   ├── controllers/
│   │   └── game.controller.js
│   ├── services/
│   │   └── game.service.js
│   ├── repositories/
│   │   └── game.repository.js
│   └── utils/
│       ├── AppError.js
│       └── catchAsync.js
├── prisma/schema.prisma
├── .env.example
├── Dockerfile
└── package.json
```

### Endpoint Módulo A

```
GET /api/estudiante/game/pre-join?codigoAcceso=ABC123
Auth: X-User-Id (inyectado por gateway)
Role: estudiante

Lógica (game.repository.js):
  1. SELECT tbl_t_partida WHERE codigo_acceso = ? AND estado_partida = 'esperando'
     → 404 si no existe | 400 si ya inició/finalizó
  2. SELECT tbl_t_prueba → profesor_materia_id → tbl_t_profesor_materia → materia_id
  3. SELECT tbl_m_estudiante WHERE id_usuario = X-User-Id → id_estudiante
  4. SELECT tbl_m_estudiante_materia WHERE id_estudiante = ? AND id_materia = ?
     → 403 si no está matriculado
  5. Devuelve { id_estudiante_materia, nombre, apellido_paterno }

Respuesta 200:
{
  "id_estudiante_materia": 42,
  "nombre": "Juan",
  "apellido_paterno": "Pérez"
}
```

---

## 8. Cambios en `eduLLM-Profesor-BACK-dashboard`

Todos los cambios son menores y retrocompatibles. Ninguno modifica el protocolo socket existente excepto agregar campos al ACK de `player:answer`.

### 8.1 `CreateGameUseCase.js` — validar un juego activo por materia

Antes de crear la partida, verificar:
```js
const activa = await prisma.tbl_t_partida.findFirst({
  where: {
    tbl_t_prueba: { profesor_materia_id: dbPrueba.profesor_materia_id },
    estado_partida: { in: ['esperando', 'en_curso'] },
    estado: true,
  },
});
if (activa) throw new AppError('Ya existe una partida activa para esta materia', 409, 'PARTIDA_ACTIVA');
```

### 8.2 `CreateGameUseCase.js` — incluir `retroalimentacion` en opciones

Después de `prisma db pull` (la columna ya existe en la BD):
```js
opciones: p.tbl_t_opcion.map((o) => ({
  id_opcion: o.id_opcion,
  texto: o.texto,
  orden: o.orden,
  es_correcta: o.es_correcta,
  retroalimentacion: o.retroalimentacion,  // agregar
})),
```

### 8.3 `GamePlayer.js` — historial de respuestas

```js
#answerHistory = [];

recordAnswer(points, { pregunta_id, opcionId }) {
  this.#score += points;
  if (points > 0) this.#correctAnswers += 1;
  this.#answerHistory.push({ pregunta_id, opcionId, tiempo_ms: this.#currentAnswerTime, puntaje: points });
  this.#currentAnswerTime = null;
}

get answerHistory() { return this.#answerHistory; }
```

### 8.4 `GameRoom.recordAnswer()` — pasar pregunta y opción al player

```js
recordAnswer({ playerId, opcionId }) {
  // ... lógica existente ...
  const pregunta = this.getCurrentQuestion();
  player.recordAnswer(points, { pregunta_id: pregunta.id_pregunta, opcionId });
  return { accepted: true, isCorrect, points, retroalimentacion: correctOption.retroalimentacion };
}
```

Donde `correctOption` es `pregunta.opciones.find(o => o.es_correcta)`.

### 8.5 `PlayerSocketHandler.js` — ACK enriquecido

El ACK de `player:answer` ya devuelve `result` de `SubmitAnswerUseCase`. Como `GameRoom.recordAnswer()` ahora incluye `retroalimentacion`, el ACK llega automáticamente al front con ese campo.

### 8.6 `PrismaGameRepository.finalizeGame()` — persistir `tbl_t_respuesta`

Dentro de la transacción existente, después de crear/actualizar `tbl_t_partida_estudiante`:
```js
for (const answer of player.answerHistory) {
  await tx.tbl_t_respuesta.create({
    data: {
      partida_estudiante_id: pe.id_partida_estudiante,
      pregunta_id: answer.pregunta_id,
      opcion_seleccionada_id: answer.opcionId,
      tiempo_ms: answer.tiempo_ms,
      puntaje_obtenido: answer.puntaje,
      usuario_creacion: 0,
    },
  });
}
```

---

## 9. Historial del estudiante (preview Módulo B)

Los datos que `tbl_t_respuesta` + `tbl_t_partida_estudiante` + `tbl_t_partida` + `tbl_t_prueba` permitirán mostrar en Módulo B:

**Vista lista:**
- Título del quiz, materia, fecha de partida, puntaje total, posición, aciertos/total

**Vista detalle:**
- Por pregunta: texto, opción elegida (✔/✖), opción correcta (si erró), retroalimentación, puntos obtenidos

---

## 10. Sonidos e imágenes (Módulo A — RF.17)

Ambos forman parte de la experiencia gamificada del RF.17 y se implementan en Módulo A.

### Imágenes de preguntas
El evento `game:question` ya incluye `image_url: string | null` enviado por el back del profesor. El componente `Question.jsx` y `Answers.jsx` renderizan la imagen si `image_url` no es null, usando el componente `QuestionMedia.jsx`.

### Efectos de sonido
Los archivos de audio se copian de MindBuzz a `/public/sounds/` del student front. Se reproducen mediante un hook `useGameAudio.js` que escucha los cambios de estado del `useGameStore`:

| Archivo | Momento de reproducción |
|---|---|
| `show.mp3` | Al recibir `game:question` (pantalla SHOW_QUESTION) |
| `answersMusic.mp3` | Al entrar en `SELECT_ANSWER` |
| `answersSound.mp3` | Al seleccionar una opción (antes del ACK) |
| `boump.mp3` | Respuesta correcta (ACK `isCorrect=true`) |
| `results.mp3` | Al entrar en `SHOW_LEADERBOARD` |
| `snearRoll.mp3` | Transición al leaderboard final (`FINISHED`) |
| `three.mp3` / `second.mp3` / `first.mp3` | Posición #3 / #2 / #1 en pantalla `FinalResults` |

El hook detiene la música anterior antes de reproducir la siguiente para evitar superposición.

---

## 11. Requerimientos funcionales cubiertos

| RF | Descripción | Estado |
|---|---|---|
| RF.17 | Experiencia gamificada con código de acceso, tiempo real, animaciones, sonidos, imágenes, retroalimentación inmediata | ✅ Módulo A |
| RF.18 | Puntaje final + posición en ranking | ✅ Módulo A |
| RF.19 | Lista de preguntas incorrectas con respuesta correcta | ✅ Módulo A (pantalla FINISHED) |
| RF.20 | Tutor virtual post-cuestionario | 🔜 Módulo B (botón placeholder en FINISHED) |

---

## 12. Lo que NO cubre este spec (Módulo B)

- Historial de partidas del estudiante (REST API + pantalla)
- Perfil y configuración de cuenta
- Tutor virtual conversacional (integración con `eduLLM-RAG`)
- Persistencia de `tbl_t_respuesta` ya está lista desde Módulo A
