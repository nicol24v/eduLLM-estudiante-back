# Módulo A: Experiencia de Juego del Estudiante — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir `eduLLM-Estudiante-Back` (microservicio REST) y `eduLLM-Estudiante-Front` (SPA React) que permitan al estudiante autenticado unirse a una sala de juego por código, participar en el quiz en tiempo real con experiencia gamificada (sonidos, imágenes, animaciones, retroalimentación inmediata) y ver sus resultados finales; aplicando cambios menores retrocompatibles al back del profesor para persistir respuestas individuales y enriquecer el protocolo socket.

**Architecture:** El front del estudiante (puerto 8003) conecta por HTTP al gateway para login y pre-join, luego abre un WebSocket (con JWT en el handshake) a través del gateway hacia el back del profesor (puerto 8085). Antes de conectar el socket, el front llama al student back para resolver el `id_estudiante_materia` del alumno — el ID que el back del profesor usa como `playerId` al persistir resultados en PostgreSQL.

**Tech Stack:** Node.js 18 + Express + Prisma 5 + Jest (student back) · React 18 + Vite + MUI v5 + Tailwind + Zustand + Socket.io-client v4 + Axios + Vitest (student front) · Prisma 5 + Jest (profesor back changes)

## Global Constraints

- Todos los proyectos usan Node 18+.
- El student back sigue exactamente el mismo patrón que `eduLLM-Profesor-BACK-dashboard`: `AppError`, `catchAsync`, `auth.middleware` (lee `X-User-Id`/`X-User-Role`/`X-Username` inyectados por el gateway).
- El student front sigue el patrón del `eduLLM-Front-Profesor`: React 18 + Vite + MUI v5 + Tailwind + Zustand + react-router-dom v6 + Axios.
- **No ejecutar migraciones de BD** — la BD es gestionada por `eduLLM-Admin-Back`. Usar solo `prisma db pull` + `prisma generate`.
- **No modificar el protocolo socket existente** — solo agregar campos al ACK de `player:answer` y al evento enviado al manager.
- `retroalimentacion` en `tbl_t_opcion` ya existe en la BD real; solo falta sincronizar el schema Prisma via `db pull`.
- Rutas del student front: `/login`, `/` (home), `/join`, `/game/:code`.
- Student front corre en puerto 8003.
- Todos los archivos de sonido se copian de `C:\Users\User\Desktop\EduQuiz\MindBuzz\packages\web\public\sounds\` al student front.

---

## Mapa de archivos

### Profesor Back — modificaciones
| Archivo | Acción |
|---|---|
| `prisma/schema.prisma` | Sync via `db pull` — aparece `retroalimentacion` en `tbl_t_opcion` |
| `src/application/usecases/CreateGameUseCase.js` | Validar una sola partida activa + incluir `retroalimentacion` |
| `src/domain/game/GamePlayer.js` | Agregar `#answerHistory`, modificar `recordAnswer()` |
| `src/domain/game/GameRoom.js` | Modificar `recordAnswer()` para pasar `pregunta_id` + retornar `retroalimentacion` |
| `src/infrastructure/persistence/PrismaGameRepository.js` | Persistir `tbl_t_respuesta` en `finalizeGame()` |
| `package.json` | Agregar `jest`, `@jest/globals` como devDependencies |
| `jest.config.js` | Nuevo — configuración Jest |
| `tests/domain/GamePlayer.test.js` | Nuevo — tests unitarios |
| `tests/domain/GameRoom.test.js` | Nuevo — tests unitarios |

### Student Back — nuevo proyecto
| Archivo | Acción |
|---|---|
| `package.json` | Nuevo |
| `server.js` | Nuevo |
| `src/app.js` | Nuevo |
| `src/config/prisma.js` | Nuevo |
| `src/config/logger.js` | Nuevo |
| `src/middlewares/auth.middleware.js` | Nuevo |
| `src/middlewares/requireEstudiante.js` | Nuevo |
| `src/middlewares/errorHandler.js` | Nuevo |
| `src/middlewares/logger.middleware.js` | Nuevo |
| `src/middlewares/sanitize.middleware.js` | Nuevo |
| `src/routes/index.js` | Nuevo |
| `src/routes/v1/game.routes.js` | Nuevo |
| `src/controllers/game.controller.js` | Nuevo |
| `src/services/game.service.js` | Nuevo |
| `src/repositories/game.repository.js` | Nuevo |
| `src/utils/AppError.js` | Nuevo |
| `src/utils/catchAsync.js` | Nuevo |
| `prisma/schema.prisma` | Sync via `db pull` |
| `.env.example` | Nuevo |
| `Dockerfile` | Nuevo |
| `jest.config.js` | Nuevo |
| `tests/game.repository.test.js` | Nuevo |

### Student Front — nuevo proyecto
| Archivo | Acción |
|---|---|
| `package.json` | Nuevo (via `npm create vite`) |
| `vite.config.js` | Nuevo |
| `tailwind.config.js` | Nuevo |
| `postcss.config.js` | Nuevo |
| `index.html` | Nuevo |
| `src/main.jsx` | Nuevo |
| `src/App.jsx` | Nuevo |
| `src/router.jsx` | Nuevo |
| `src/stores/useAuthStore.js` | Nuevo |
| `src/stores/useGameStore.js` | Nuevo |
| `src/services/api.js` | Nuevo |
| `src/services/gameService.js` | Nuevo |
| `src/components/ProtectedRoute.jsx` | Nuevo |
| `src/components/Layout.jsx` | Nuevo |
| `src/pages/login/LoginPage.jsx` | Nuevo |
| `src/pages/home/HomePage.jsx` | Nuevo |
| `src/pages/join/JoinPage.jsx` | Nuevo |
| `src/pages/game/GamePage.jsx` | Nuevo |
| `src/hooks/usePlayerSocket.js` | Nuevo |
| `src/hooks/useGameAudio.js` | Nuevo |
| `src/features/game/components/AnswerButton.jsx` | Nuevo |
| `src/features/game/components/Timer.jsx` | Nuevo |
| `src/features/game/components/QuestionMedia.jsx` | Nuevo |
| `src/features/game/components/ScoreDisplay.jsx` | Nuevo |
| `src/features/game/components/PlayerList.jsx` | Nuevo |
| `src/features/game/states/WaitingRoom.jsx` | Nuevo |
| `src/features/game/states/GameStart.jsx` | Nuevo |
| `src/features/game/states/Prepared.jsx` | Nuevo |
| `src/features/game/states/Question.jsx` | Nuevo |
| `src/features/game/states/Answers.jsx` | Nuevo |
| `src/features/game/states/PostAnswer.jsx` | Nuevo |
| `src/features/game/states/Leaderboard.jsx` | Nuevo |
| `src/features/game/states/FinalResults.jsx` | Nuevo |
| `public/sounds/*.mp3` | Copiados de MindBuzz |
| `src/tests/stores/useAuthStore.test.js` | Nuevo |
| `src/tests/stores/useGameStore.test.js` | Nuevo |

---

## Task 1: Profesor Back — Sincronizar Prisma + Setup Jest

**Files:**
- Modify: `C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard\package.json`
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard\jest.config.js`
- Modify: `C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard\prisma\schema.prisma` (via db pull)

**Interfaces:**
- Produces: `jest` disponible para las tasks 2-4; `retroalimentacion` visible en el schema Prisma

- [ ] **Step 1: Instalar Jest como devDependency en el profesor back**

```bash
cd "C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard"
npm install --save-dev jest @jest/globals
```

Esperado: `jest` aparece en `devDependencies` del `package.json`.

- [ ] **Step 2: Crear `jest.config.js`**

```js
// C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard\jest.config.js
'use strict';

module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  clearMocks: true,
};
```

- [ ] **Step 3: Agregar script `test` en `package.json`**

En `scripts` del `package.json` agregar:
```json
"test": "jest"
```

- [ ] **Step 4: Sincronizar schema Prisma con la BD real**

```bash
cd "C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard"
npx prisma db pull
npx prisma generate
```

Verificar que `retroalimentacion` aparece en el modelo `tbl_t_opcion` del `prisma/schema.prisma`.

- [ ] **Step 5: Crear carpeta de tests**

```bash
mkdir -p "C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard\tests\domain"
```

- [ ] **Step 6: Verificar que Jest funciona**

```bash
cd "C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard"
npx jest --passWithNoTests
```

Esperado: `Test Suites: 0 skipped` (sin errores).

- [ ] **Step 7: Commit**

```bash
cd "C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard"
git add package.json jest.config.js prisma/schema.prisma
git commit -m "chore: add Jest + sync Prisma schema (retroalimentacion in tbl_t_opcion)"
```

---

## Task 2: Profesor Back — GamePlayer con historial de respuestas

**Files:**
- Modify: `C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard\src\domain\game\GamePlayer.js`
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard\tests\domain\GamePlayer.test.js`

**Interfaces:**
- Produces: `player.recordAnswer(points, { pregunta_id, opcionId })` — firma nueva con 2 args
- Produces: `player.answerHistory` — getter que retorna `[{ pregunta_id, opcionId, tiempo_ms, puntaje }]`

- [ ] **Step 1: Escribir el test que falla**

```js
// tests/domain/GamePlayer.test.js
'use strict';

const { describe, it, expect, beforeEach } = require('@jest/globals');
const GamePlayer = require('../../src/domain/game/GamePlayer');

describe('GamePlayer', () => {
  let player;

  beforeEach(() => {
    player = new GamePlayer({ socketId: 'sock1', playerId: '42', nickname: 'Juan' });
  });

  it('starts with empty answerHistory', () => {
    expect(player.answerHistory).toEqual([]);
  });

  it('recordAnswer accumulates history entry', () => {
    player.setAnswerTime(3000);
    player.recordAnswer(800, { pregunta_id: 1, opcionId: 5 });

    expect(player.answerHistory).toHaveLength(1);
    expect(player.answerHistory[0]).toEqual({
      pregunta_id: 1,
      opcionId: 5,
      tiempo_ms: 3000,
      puntaje: 800,
    });
  });

  it('recordAnswer increments score and correctAnswers on correct answer', () => {
    player.setAnswerTime(2000);
    player.recordAnswer(700, { pregunta_id: 1, opcionId: 5 });

    expect(player.score).toBe(700);
    expect(player.correctAnswers).toBe(1);
  });

  it('recordAnswer does not increment correctAnswers on incorrect answer (0 pts)', () => {
    player.setAnswerTime(2000);
    player.recordAnswer(0, { pregunta_id: 2, opcionId: 3 });

    expect(player.score).toBe(0);
    expect(player.correctAnswers).toBe(0);
  });

  it('accumulates multiple answers', () => {
    player.setAnswerTime(1000);
    player.recordAnswer(900, { pregunta_id: 1, opcionId: 2 });
    player.setAnswerTime(2000);
    player.recordAnswer(0, { pregunta_id: 2, opcionId: 7 });

    expect(player.answerHistory).toHaveLength(2);
    expect(player.score).toBe(900);
  });
});
```

- [ ] **Step 2: Correr el test para verificar que falla**

```bash
cd "C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard"
npx jest tests/domain/GamePlayer.test.js
```

Esperado: FAIL — `TypeError: player.recordAnswer is not a function` o argumentos incorrectos.

- [ ] **Step 3: Implementar los cambios en `GamePlayer.js`**

Reemplazar el contenido completo del archivo:

```js
// src/domain/game/GamePlayer.js
'use strict';

class GamePlayer {
  #socketId;
  #playerId;
  #nickname;
  #score;
  #correctAnswers;
  #currentAnswerTime;
  #answerHistory;

  constructor({ socketId, playerId, nickname }) {
    this.#socketId = socketId;
    this.#playerId = playerId;
    this.#nickname = nickname;
    this.#score = 0;
    this.#correctAnswers = 0;
    this.#currentAnswerTime = null;
    this.#answerHistory = [];
  }

  get socketId() { return this.#socketId; }
  get playerId() { return this.#playerId; }
  get nickname() { return this.#nickname; }
  get score() { return this.#score; }
  get correctAnswers() { return this.#correctAnswers; }
  get answerHistory() { return [...this.#answerHistory]; }

  updateSocket(socketId) {
    this.#socketId = socketId;
  }

  recordAnswer(points, { pregunta_id, opcionId }) {
    this.#score += points;
    if (points > 0) this.#correctAnswers += 1;
    this.#answerHistory.push({
      pregunta_id,
      opcionId,
      tiempo_ms: this.#currentAnswerTime,
      puntaje: points,
    });
    this.#currentAnswerTime = null;
  }

  setAnswerTime(timestamp) {
    this.#currentAnswerTime = timestamp;
  }

  getAnswerTime() {
    return this.#currentAnswerTime;
  }

  toLeaderboardEntry(position) {
    return {
      position,
      playerId: this.#playerId,
      nickname: this.#nickname,
      score: this.#score,
      correctAnswers: this.#correctAnswers,
    };
  }

  toJSON() {
    return {
      socketId: this.#socketId,
      playerId: this.#playerId,
      nickname: this.#nickname,
      score: this.#score,
      correctAnswers: this.#correctAnswers,
    };
  }
}

module.exports = GamePlayer;
```

- [ ] **Step 4: Correr el test para verificar que pasa**

```bash
npx jest tests/domain/GamePlayer.test.js
```

Esperado: PASS — 5 tests passed.

- [ ] **Step 5: Commit**

```bash
git add src/domain/game/GamePlayer.js tests/domain/GamePlayer.test.js
git commit -m "feat: GamePlayer tracks per-answer history for tbl_t_respuesta persistence"
```

---

## Task 3: Profesor Back — GameRoom enriquece recordAnswer + CreateGameUseCase

**Files:**
- Modify: `C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard\src\domain\game\GameRoom.js`
- Modify: `C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard\src\application\usecases\CreateGameUseCase.js`
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard\tests\domain\GameRoom.test.js`

**Interfaces:**
- Consumes: `player.recordAnswer(points, { pregunta_id, opcionId })` de Task 2
- Produces: `room.recordAnswer()` retorna `{ accepted, isCorrect, points, retroalimentacion, correctOpcionId }` cuando aceptada

- [ ] **Step 1: Escribir el test que falla**

```js
// tests/domain/GameRoom.test.js
'use strict';

const { describe, it, expect, beforeEach } = require('@jest/globals');
const GameRoom = require('../../src/domain/game/GameRoom');
const GameStatus = require('../../src/domain/game/GameStatus');

const makePrueba = () => ({
  id_prueba: 1,
  titulo: 'Test Quiz',
  preguntas: [
    {
      id_pregunta: 10,
      texto: '¿Cuánto es 2+2?',
      tipo: 'single_choice',
      tiempo_limite: 30,
      cooldown: 5,
      image_url: null,
      opciones: [
        { id_opcion: 1, texto: 'Tres', orden: 1, es_correcta: false, retroalimentacion: null },
        { id_opcion: 2, texto: 'Cuatro', orden: 2, es_correcta: true, retroalimentacion: 'La suma de 2+2 es 4.' },
        { id_opcion: 3, texto: 'Cinco', orden: 3, es_correcta: false, retroalimentacion: null },
      ],
    },
  ],
});

describe('GameRoom.recordAnswer', () => {
  let room;

  beforeEach(() => {
    room = new GameRoom({
      partidaId: 99,
      codigoAcceso: 'TEST01',
      prueba: makePrueba(),
      managerSocketId: 'mgr1',
    });
    room.startQuestion(0);
    room.openAnswers();
  });

  it('rejects answer when room has no player', () => {
    const result = room.recordAnswer({ playerId: 'p1', opcionId: 2 });
    expect(result.accepted).toBe(false);
  });

  it('accepts correct answer and returns retroalimentacion', () => {
    room.addPlayer({ playerId: 'p1', nickname: 'Ana', socketId: 's1',
      recordAnswer: jest.fn(), setAnswerTime: jest.fn(), getAnswerTime: jest.fn(() => null), updateSocket: jest.fn() });

    // Use real GamePlayer for integration
    const GamePlayer = require('../../src/domain/game/GamePlayer');
    const player = new GamePlayer({ socketId: 's2', playerId: 'p2', nickname: 'Luis' });
    room.addPlayer(player);

    const result = room.recordAnswer({ playerId: 'p2', opcionId: 2 });

    expect(result.accepted).toBe(true);
    expect(result.isCorrect).toBe(true);
    expect(result.retroalimentacion).toBe('La suma de 2+2 es 4.');
    expect(result.correctOpcionId).toBe(2);
    expect(typeof result.points).toBe('number');
  });

  it('accepts incorrect answer with 0 points and correct retroalimentacion', () => {
    const GamePlayer = require('../../src/domain/game/GamePlayer');
    const player = new GamePlayer({ socketId: 's3', playerId: 'p3', nickname: 'Pedro' });
    room.addPlayer(player);

    const result = room.recordAnswer({ playerId: 'p3', opcionId: 1 });

    expect(result.accepted).toBe(true);
    expect(result.isCorrect).toBe(false);
    expect(result.points).toBe(0);
    expect(result.retroalimentacion).toBe('La suma de 2+2 es 4.');
  });

  it('rejects duplicate answer from same player', () => {
    const GamePlayer = require('../../src/domain/game/GamePlayer');
    const player = new GamePlayer({ socketId: 's4', playerId: 'p4', nickname: 'Rosa' });
    room.addPlayer(player);

    room.recordAnswer({ playerId: 'p4', opcionId: 2 });
    const second = room.recordAnswer({ playerId: 'p4', opcionId: 1 });

    expect(second.accepted).toBe(false);
    expect(second.duplicate).toBe(true);
  });
});
```

- [ ] **Step 2: Correr el test para verificar que falla**

```bash
cd "C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard"
npx jest tests/domain/GameRoom.test.js
```

Esperado: FAIL — `retroalimentacion` undefined en el resultado.

- [ ] **Step 3: Modificar `GameRoom.recordAnswer()` para pasar `pregunta_id` al player y retornar `retroalimentacion`**

Reemplazar solo el método `recordAnswer` en `src/domain/game/GameRoom.js`:

```js
recordAnswer({ playerId, opcionId }) {
  if (this.#answersClosed) return { accepted: false };

  const player = this.#players.get(playerId);
  if (!player) return { accepted: false };

  if (player.getAnswerTime() !== null) return { accepted: false, duplicate: true };

  const question = this.getCurrentQuestion();
  if (!question) return { accepted: false };

  const elapsed = this.getElapsedMs();
  player.setAnswerTime(elapsed);

  const correctOption = question.opciones.find((o) => o.es_correcta);
  const isCorrect = correctOption?.id_opcion === opcionId;

  const points = scoring.calculate({
    isCorrect,
    questionTimeSeconds: question.tiempo_limite,
    elapsedMs: elapsed,
  });

  player.recordAnswer(points, { pregunta_id: question.id_pregunta, opcionId });

  return {
    accepted: true,
    isCorrect,
    points,
    retroalimentacion: correctOption?.retroalimentacion ?? null,
    correctOpcionId: correctOption?.id_opcion ?? null,
  };
}
```

- [ ] **Step 4: Modificar `CreateGameUseCase.js` — agregar validación + retroalimentacion**

En `CreateGameUseCase.execute()`, después de obtener `dbPrueba` y antes de generar el código, agregar:

```js
// Validar que no haya partida activa para esta materia
const partidaActiva = await prisma.tbl_t_partida.findFirst({
  where: {
    tbl_t_prueba: { profesor_materia_id: dbPrueba.profesor_materia_id },
    estado_partida: { in: ['esperando', 'en_curso'] },
    estado: true,
  },
});
if (partidaActiva) {
  throw new AppError(
    'Ya existe una partida activa para esta materia',
    409,
    'PARTIDA_ACTIVA',
  );
}
```

En el mapeo de opciones dentro de `CreateGameUseCase.execute()`, cambiar:

```js
// ANTES
opciones: p.tbl_t_opcion.map((o) => ({
  id_opcion: o.id_opcion,
  texto: o.texto,
  orden: o.orden,
  es_correcta: o.es_correcta,
})),

// DESPUÉS
opciones: p.tbl_t_opcion.map((o) => ({
  id_opcion: o.id_opcion,
  texto: o.texto,
  orden: o.orden,
  es_correcta: o.es_correcta,
  retroalimentacion: o.retroalimentacion ?? null,
})),
```

- [ ] **Step 5: Correr los tests para verificar que pasan**

```bash
npx jest tests/domain/
```

Esperado: PASS — todos los tests de GamePlayer y GameRoom.

- [ ] **Step 6: Commit**

```bash
git add src/domain/game/GameRoom.js src/application/usecases/CreateGameUseCase.js tests/domain/GameRoom.test.js
git commit -m "feat: enrich recordAnswer with retroalimentacion + validate one active game per subject"
```

---

## Task 4: Profesor Back — PrismaGameRepository persiste tbl\_t\_respuesta

**Files:**
- Modify: `C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard\src\infrastructure\persistence\PrismaGameRepository.js`

**Interfaces:**
- Consumes: `room.getPlayer(playerId)` retorna player con `.answerHistory` de Task 2
- Consumes: `entry.playerId` de `room.getLeaderboard()` es string

- [ ] **Step 1: Modificar `PrismaGameRepository.finalizeGame()` para persistir respuestas individuales**

El método `finalizeGame` ya tiene la transacción. Reemplazar el bloque completo del `for (const entry of leaderboard)` con la versión que persiste `tbl_t_respuesta`:

```js
async finalizeGame(room) {
  const leaderboard = room.getLeaderboard();

  await prisma.$transaction(async (tx) => {
    await tx.tbl_t_partida.update({
      where: { id_partida: room.partidaId },
      data: {
        estado_partida: 'finalizada',
        finalizado_en: new Date(),
        fecha_modificacion: new Date(),
      },
    });

    for (const entry of leaderboard) {
      if (!entry.playerId) continue;

      const estudianteMateriaId = parseInt(entry.playerId, 10);
      if (isNaN(estudianteMateriaId)) continue;

      let peId;

      const pe = await tx.tbl_t_partida_estudiante.findFirst({
        where: {
          partida_id: room.partidaId,
          estudiante_materia_id: estudianteMateriaId,
          estado: true,
        },
      });

      if (pe) {
        await tx.tbl_t_partida_estudiante.update({
          where: { id_partida_estudiante: pe.id_partida_estudiante },
          data: {
            puntaje_total: entry.score,
            respuestas_correctas: entry.correctAnswers,
            fecha_modificacion: new Date(),
          },
        });
        peId = pe.id_partida_estudiante;
      } else {
        const created = await tx.tbl_t_partida_estudiante.create({
          data: {
            partida_id: room.partidaId,
            estudiante_materia_id: estudianteMateriaId,
            nickname_opcional: entry.nickname,
            puntaje_total: entry.score,
            respuestas_correctas: entry.correctAnswers,
            usuario_creacion: 0,
          },
        });
        peId = created.id_partida_estudiante;
      }

      const player = room.getPlayer(String(entry.playerId));
      if (player && player.answerHistory.length > 0) {
        for (const answer of player.answerHistory) {
          await tx.tbl_t_respuesta.create({
            data: {
              partida_estudiante_id: peId,
              pregunta_id: answer.pregunta_id,
              opcion_seleccionada_id: answer.opcionId,
              tiempo_ms: answer.tiempo_ms ?? 0,
              puntaje_obtenido: answer.puntaje,
              usuario_creacion: 0,
            },
          });
        }
      }
    }
  });
}
```

- [ ] **Step 2: Verificar que los tests existentes aún pasan**

```bash
cd "C:\Users\User\Desktop\EduQuiz\eduLLM-Profesor-BACK-dashboard"
npx jest
```

Esperado: PASS — todos los tests pasan.

- [ ] **Step 3: Commit**

```bash
git add src/infrastructure/persistence/PrismaGameRepository.js
git commit -m "feat: persist tbl_t_respuesta per player per question on game finalization"
```

---

## Task 5: Student Back — Scaffold del proyecto

**Files:**
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\package.json`
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\server.js`
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\src\app.js`
- Create: todos los archivos de config, middlewares y utils listados en el mapa de archivos
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\.env.example`
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\jest.config.js`

**Interfaces:**
- Produces: servidor Express en el puerto `process.env.PORT` que lee `X-User-Id` / `X-User-Role` del gateway y expone `/api/estudiante`

- [ ] **Step 1: Inicializar `package.json`**

```bash
cd "C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back"
npm init -y
```

- [ ] **Step 2: Instalar dependencias**

```bash
npm install express helmet cors express-rate-limit express-validator cookie-parser dotenv winston zod @prisma/client
npm install --save-dev nodemon prisma jest @jest/globals supertest
```

- [ ] **Step 3: Crear `package.json` final**

Editar `package.json` para que quede:

```json
{
  "name": "edullm-estudiante-backend",
  "version": "1.0.0",
  "description": "Microservicio backend para el módulo de estudiantes - eduLLM",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "npx prisma generate && nodemon server.js",
    "test": "jest",
    "prisma:pull": "prisma db pull",
    "prisma:generate": "prisma generate",
    "docker:dev": "npx prisma generate && nodemon --legacy-watch server.js"
  },
  "dependencies": {
    "@prisma/client": "^5.8.0",
    "cookie-parser": "^1.4.7",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "express-rate-limit": "^7.1.5",
    "express-validator": "^7.3.2",
    "helmet": "^7.1.0",
    "winston": "^3.11.0",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@jest/globals": "^29.0.0",
    "jest": "^29.0.0",
    "nodemon": "^3.0.2",
    "prisma": "^5.8.0",
    "supertest": "^6.3.0"
  }
}
```

- [ ] **Step 4: Crear `jest.config.js`**

```js
// C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\jest.config.js
'use strict';
module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  clearMocks: true,
};
```

- [ ] **Step 5: Crear `src/utils/AppError.js`**

```js
// src/utils/AppError.js
'use strict';

class AppError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
  }
}

module.exports = AppError;
```

- [ ] **Step 6: Crear `src/utils/catchAsync.js`**

```js
// src/utils/catchAsync.js
'use strict';

const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = catchAsync;
```

- [ ] **Step 7: Crear `src/config/logger.js`**

```js
// src/config/logger.js
'use strict';

const { createLogger, format, transports } = require('winston');

const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: format.combine(
    format.timestamp(),
    format.errors({ stack: true }),
    format.json(),
  ),
  transports: [new transports.Console()],
});

module.exports = logger;
```

- [ ] **Step 8: Crear `src/config/prisma.js`**

```js
// src/config/prisma.js
'use strict';

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error'] : ['error'],
});

module.exports = prisma;
```

- [ ] **Step 9: Crear middlewares**

```js
// src/middlewares/auth.middleware.js
'use strict';

module.exports = (req, _res, next) => {
  req.userId = req.headers['x-user-id']
    ? parseInt(req.headers['x-user-id'], 10)
    : null;
  req.userRole = req.headers['x-user-role'] || null;
  req.username = req.headers['x-user-name'] || null;
  next();
};
```

```js
// src/middlewares/requireEstudiante.js
'use strict';

const AppError = require('../utils/AppError');

module.exports = (req, _res, next) => {
  if (!req.userId) {
    return next(new AppError('No autenticado', 401, 'UNAUTHENTICATED'));
  }
  if (req.userRole !== 'estudiante') {
    return next(new AppError('Acceso denegado', 403, 'FORBIDDEN'));
  }
  next();
};
```

```js
// src/middlewares/errorHandler.js
'use strict';

const logger = require('../config/logger');

const errorHandler = (err, _req, res, _next) => {
  if (err.isOperational) {
    return res.status(err.statusCode).json({ ok: false, error: err.message, code: err.code });
  }
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({ ok: false, error: 'Error interno del servidor' });
};

module.exports = { errorHandler };
```

```js
// src/middlewares/logger.middleware.js
'use strict';

const logger = require('../config/logger');

const logRequest = (req, _res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`, { userId: req.userId });
  next();
};

module.exports = { logRequest };
```

```js
// src/middlewares/sanitize.middleware.js
'use strict';

const globalSanitizer = (req, _res, next) => {
  next();
};

module.exports = { globalSanitizer };
```

- [ ] **Step 10: Crear `src/routes/index.js`**

```js
// src/routes/index.js
'use strict';

const { Router } = require('express');
const gameRoutes = require('./v1/game.routes');

const router = Router();
router.use('/game', gameRoutes);

module.exports = router;
```

- [ ] **Step 11: Crear `src/app.js`**

```js
// src/app.js
'use strict';

const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { logRequest } = require('./middlewares/logger.middleware');
const { errorHandler } = require('./middlewares/errorHandler');
const authMiddleware = require('./middlewares/auth.middleware');
const { globalSanitizer } = require('./middlewares/sanitize.middleware');
const routes = require('./routes');

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 200,
}));
app.use(logRequest);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(require('cookie-parser')());
app.use(authMiddleware);
app.use(globalSanitizer);

app.use('/api/estudiante', routes);

app.use(errorHandler);

module.exports = app;
```

- [ ] **Step 12: Crear `server.js`**

```js
// server.js
'use strict';

require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const logger = require('./src/config/logger');

const PORT = process.env.PORT || 8086;
const server = http.createServer(app);

server.listen(PORT, () => {
  logger.info(`Student MS running on port ${PORT}`);
});
```

- [ ] **Step 13: Crear `.env.example`**

```env
# .env.example
PORT=8086
DATABASE_URL=postgresql://user:password@host:5432/edu_llm?schema=comun
NODE_ENV=development
LOG_LEVEL=info
RATE_LIMIT_MAX=200
```

- [ ] **Step 14: Sincronizar schema Prisma**

```bash
cd "C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back"
# Copiar .env desde .env.example y completar DATABASE_URL con credenciales reales
npx prisma db pull
npx prisma generate
```

- [ ] **Step 15: Verificar que el servidor arranca**

```bash
node server.js
```

Esperado: `Student MS running on port 8086` en consola.

- [ ] **Step 16: Commit**

```bash
cd "C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back"
git init
git add .
git commit -m "feat: scaffold student back microservice"
```

---

## Task 6: Student Back — Endpoint pre-join

**Files:**
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\src\repositories\game.repository.js`
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\src\services\game.service.js`
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\src\controllers\game.controller.js`
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\src\routes\v1\game.routes.js`
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\tests\game.repository.test.js`

**Interfaces:**
- Produces: `GET /api/estudiante/game/pre-join?codigoAcceso=XXX` retorna `{ ok: true, data: { id_estudiante_materia, nombre, apellido_paterno } }`

- [ ] **Step 1: Escribir el test que falla**

```js
// tests/game.repository.test.js
'use strict';

const { describe, it, expect, jest, beforeEach } = require('@jest/globals');

jest.mock('../src/config/prisma', () => ({
  tbl_t_partida: { findFirst: jest.fn() },
  tbl_t_prueba: { findUnique: jest.fn() },
  tbl_t_profesor_materia: { findUnique: jest.fn() },
  tbl_m_usuario: { findUnique: jest.fn() },
  tbl_m_estudiante: { findFirst: jest.fn() },
  tbl_m_estudiante_materia: { findFirst: jest.fn() },
}));

const prisma = require('../src/config/prisma');
const { resolvePreJoin } = require('../src/repositories/game.repository');
const AppError = require('../src/utils/AppError');

describe('resolvePreJoin', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('throws 404 when room not found', async () => {
    prisma.tbl_t_partida.findFirst.mockResolvedValue(null);
    await expect(resolvePreJoin('NOEXIST', 1)).rejects.toThrow(AppError);
    await expect(resolvePreJoin('NOEXIST', 1)).rejects.toMatchObject({ statusCode: 404 });
  });

  it('throws 400 when room already started', async () => {
    prisma.tbl_t_partida.findFirst.mockResolvedValue({ prueba_id: 1, estado_partida: 'en_curso' });
    await expect(resolvePreJoin('ABC123', 1)).rejects.toMatchObject({ statusCode: 400 });
  });

  it('throws 403 when student not enrolled in subject', async () => {
    prisma.tbl_t_partida.findFirst.mockResolvedValue({ prueba_id: 1, estado_partida: 'esperando' });
    prisma.tbl_t_prueba.findUnique.mockResolvedValue({ profesor_materia_id: 5 });
    prisma.tbl_t_profesor_materia.findUnique.mockResolvedValue({ materia_id: 10 });
    prisma.tbl_m_usuario.findUnique.mockResolvedValue({ primer_nombre: 'Juan', apellido_paterno: 'Perez' });
    prisma.tbl_m_estudiante.findFirst.mockResolvedValue({ id_estudiante: 3 });
    prisma.tbl_m_estudiante_materia.findFirst.mockResolvedValue(null);

    await expect(resolvePreJoin('ABC123', 1)).rejects.toMatchObject({ statusCode: 403 });
  });

  it('returns id_estudiante_materia and name on success', async () => {
    prisma.tbl_t_partida.findFirst.mockResolvedValue({ prueba_id: 1, estado_partida: 'esperando' });
    prisma.tbl_t_prueba.findUnique.mockResolvedValue({ profesor_materia_id: 5 });
    prisma.tbl_t_profesor_materia.findUnique.mockResolvedValue({ materia_id: 10 });
    prisma.tbl_m_usuario.findUnique.mockResolvedValue({ primer_nombre: 'Juan', apellido_paterno: 'Perez' });
    prisma.tbl_m_estudiante.findFirst.mockResolvedValue({ id_estudiante: 3 });
    prisma.tbl_m_estudiante_materia.findFirst.mockResolvedValue({ id_estudiante_materia: 42 });

    const result = await resolvePreJoin('ABC123', 1);

    expect(result).toEqual({
      id_estudiante_materia: 42,
      nombre: 'Juan',
      apellido_paterno: 'Perez',
    });
  });
});
```

- [ ] **Step 2: Correr el test para verificar que falla**

```bash
cd "C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back"
npx jest tests/game.repository.test.js
```

Esperado: FAIL — `Cannot find module '../src/repositories/game.repository'`.

- [ ] **Step 3: Crear `src/repositories/game.repository.js`**

```js
// src/repositories/game.repository.js
'use strict';

const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

async function resolvePreJoin(codigoAcceso, idUsuario) {
  const partida = await prisma.tbl_t_partida.findFirst({
    where: { codigo_acceso: codigoAcceso, estado: true },
  });
  if (!partida) {
    throw new AppError('Sala no encontrada', 404, 'SALA_NOT_FOUND');
  }
  if (partida.estado_partida !== 'esperando') {
    throw new AppError('La partida ya ha comenzado o finalizó', 400, 'SALA_NOT_AVAILABLE');
  }

  const prueba = await prisma.tbl_t_prueba.findUnique({
    where: { id_prueba: partida.prueba_id },
  });
  const profesorMateria = await prisma.tbl_t_profesor_materia.findUnique({
    where: { id_profesor_materia: prueba.profesor_materia_id },
  });
  const materiaId = profesorMateria.materia_id;

  const usuario = await prisma.tbl_m_usuario.findUnique({
    where: { id_usuario: idUsuario },
    select: { primer_nombre: true, apellido_paterno: true },
  });

  const estudiante = await prisma.tbl_m_estudiante.findFirst({
    where: { id_usuario: idUsuario, estado: true },
  });
  if (!estudiante) {
    throw new AppError('Perfil de estudiante no encontrado', 404, 'ESTUDIANTE_NOT_FOUND');
  }

  const matricula = await prisma.tbl_m_estudiante_materia.findFirst({
    where: {
      id_estudiante: estudiante.id_estudiante,
      id_materia: materiaId,
      estado: true,
      fecha_retiro: null,
    },
  });
  if (!matricula) {
    throw new AppError(
      'No estás matriculado en la materia de este cuestionario',
      403,
      'NOT_ENROLLED',
    );
  }

  return {
    id_estudiante_materia: matricula.id_estudiante_materia,
    nombre: usuario?.primer_nombre ?? '',
    apellido_paterno: usuario?.apellido_paterno ?? '',
  };
}

module.exports = { resolvePreJoin };
```

- [ ] **Step 4: Correr el test para verificar que pasa**

```bash
npx jest tests/game.repository.test.js
```

Esperado: PASS — 4 tests passed.

- [ ] **Step 5: Crear `src/services/game.service.js`**

```js
// src/services/game.service.js
'use strict';

const { resolvePreJoin } = require('../repositories/game.repository');

async function getPreJoinData(codigoAcceso, idUsuario) {
  return resolvePreJoin(codigoAcceso, idUsuario);
}

module.exports = { getPreJoinData };
```

- [ ] **Step 6: Crear `src/controllers/game.controller.js`**

```js
// src/controllers/game.controller.js
'use strict';

const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { getPreJoinData } = require('../services/game.service');

const preJoin = catchAsync(async (req, res, next) => {
  if (!req.userId) return next(new AppError('No autenticado', 401, 'UNAUTHENTICATED'));

  const { codigoAcceso } = req.query;
  if (!codigoAcceso || typeof codigoAcceso !== 'string') {
    return next(new AppError('codigoAcceso es requerido', 400, 'MISSING_PARAM'));
  }

  const data = await getPreJoinData(codigoAcceso.toUpperCase(), req.userId);
  res.json({ ok: true, data });
});

module.exports = { preJoin };
```

- [ ] **Step 7: Crear `src/routes/v1/game.routes.js`**

```js
// src/routes/v1/game.routes.js
'use strict';

const { Router } = require('express');
const requireEstudiante = require('../../middlewares/requireEstudiante');
const { preJoin } = require('../../controllers/game.controller');

const router = Router();

router.get('/pre-join', requireEstudiante, preJoin);

module.exports = router;
```

- [ ] **Step 8: Probar el endpoint manualmente**

```bash
node server.js &
curl -H "X-User-Id: 1" -H "X-User-Role: estudiante" "http://localhost:8086/api/estudiante/game/pre-join?codigoAcceso=ABC123"
```

Esperado con sala inexistente: `{"ok":false,"error":"Sala no encontrada","code":"SALA_NOT_FOUND"}`.

- [ ] **Step 9: Commit**

```bash
git add src/ tests/
git commit -m "feat: add pre-join endpoint to resolve id_estudiante_materia before socket join"
```

---

## Task 7: Student Back — Dockerfile

**Files:**
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\Dockerfile`
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\.dockerignore`
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Back\.gitignore`

**Interfaces:**
- Produces: imagen Docker que expone el puerto 8086

- [ ] **Step 1: Crear `Dockerfile`**

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY prisma ./prisma
RUN npx prisma generate

COPY . .

EXPOSE 8086

CMD ["node", "server.js"]
```

- [ ] **Step 2: Crear `.dockerignore`**

```
node_modules
.env
logs
*.log
```

- [ ] **Step 3: Crear `.gitignore`**

```
node_modules/
.env
logs/
*.log
dist/
```

- [ ] **Step 4: Commit**

```bash
git add Dockerfile .dockerignore .gitignore
git commit -m "chore: add Dockerfile for student back microservice"
```

---

## Task 8: Student Front — Scaffold del proyecto

**Files:**
- Create: `C:\Users\User\Desktop\EduQuiz\eduLLM-Estudiante-Front\` (proyecto completo)

**Interfaces:**
- Produces: app Vite+React con MUI+Tailwind que arranca en puerto 8003; Vitest configurado

- [ ] **Step 1: Crear el proyecto con Vite**

```bash
cd "C:\Users\User\Desktop\EduQuiz"
npm create vite@latest eduLLM-Estudiante-Front -- --template react
cd eduLLM-Estudiante-Front
```

- [ ] **Step 2: Instalar dependencias de UI y estado**

```bash
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled
npm install react-router-dom@6 axios zustand socket.io-client
npm install react-hook-form @hookform/resolvers zod
npm install notistack jwt-decode
```

- [ ] **Step 3: Instalar dependencias de desarrollo**

```bash
npm install -D tailwindcss postcss autoprefixer
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
npx tailwindcss init -p
```

- [ ] **Step 4: Configurar Tailwind en `tailwind.config.js`**

```js
// tailwind.config.js
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {} },
  plugins: [],
}
```

- [ ] **Step 5: Configurar Vite en `vite.config.js`**

```js
// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: { port: 8003 },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/tests/setup.js',
  },
})
```

- [ ] **Step 6: Agregar script de tests en `package.json`**

En `scripts` agregar:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 7: Crear carpeta de tests y setup**

```bash
mkdir -p src/tests/stores
```

```js
// src/tests/setup.js
import '@testing-library/jest-dom'
```

- [ ] **Step 8: Crear `.env.example`**

```env
# .env.example
VITE_API_URL=http://localhost:8080
VITE_SOCKET_URL=http://localhost:8080
```

Copiar a `.env` y ajustar la URL del gateway según el entorno.

- [ ] **Step 9: Agregar estilos base en `src/index.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Roboto', sans-serif; background: #f5f5f5; }
```

- [ ] **Step 10: Copiar archivos de sonido desde MindBuzz**

```bash
mkdir -p public/sounds
cp "C:\Users\User\Desktop\EduQuiz\MindBuzz\packages\web\public\sounds\*.mp3" public/sounds/
```

- [ ] **Step 11: Verificar que Vite arranca**

```bash
npm run dev
```

Esperado: servidor en `http://localhost:8003` con la pantalla por defecto de Vite.

- [ ] **Step 12: Commit**

```bash
git init
git add .
git commit -m "chore: scaffold student front Vite+React+MUI+Tailwind"
```

---

## Task 9: Student Front — Stores (useAuthStore + useGameStore)

**Files:**
- Create: `src/stores/useAuthStore.js`
- Create: `src/stores/useGameStore.js`
- Create: `src/tests/stores/useAuthStore.test.js`
- Create: `src/tests/stores/useGameStore.test.js`

**Interfaces:**
- Produces: `useAuthStore` — token, idUsuario, idEstudianteMateria, login(), setPreJoinData(), logout()
- Produces: `useGameStore` — status, score, answerHistory, initGame(), setQuestion(), openAnswers(), submitAnswer(), setLeaderboard(), setFinished(), reset()

- [ ] **Step 1: Escribir tests de useAuthStore**

```js
// src/tests/stores/useAuthStore.test.js
import { describe, it, expect, beforeEach } from 'vitest'
import { useAuthStore } from '../../stores/useAuthStore'
import { act } from '@testing-library/react'

beforeEach(() => {
  act(() => useAuthStore.getState().logout())
})

describe('useAuthStore', () => {
  it('starts with null token', () => {
    expect(useAuthStore.getState().token).toBeNull()
  })

  it('login stores token and user data', () => {
    act(() => {
      useAuthStore.getState().login('jwt123', { id_usuario: 5, rol: 'estudiante' })
    })
    const state = useAuthStore.getState()
    expect(state.token).toBe('jwt123')
    expect(state.idUsuario).toBe(5)
    expect(state.rol).toBe('estudiante')
  })

  it('setPreJoinData stores enrollment id and name', () => {
    act(() => {
      useAuthStore.getState().setPreJoinData(42, 'Juan', 'Pérez')
    })
    const state = useAuthStore.getState()
    expect(state.idEstudianteMateria).toBe(42)
    expect(state.nombre).toBe('Juan')
    expect(state.apellidoPaterno).toBe('Pérez')
  })

  it('logout clears all state', () => {
    act(() => {
      useAuthStore.getState().login('jwt', { id_usuario: 1, rol: 'estudiante' })
      useAuthStore.getState().logout()
    })
    expect(useAuthStore.getState().token).toBeNull()
    expect(useAuthStore.getState().idUsuario).toBeNull()
  })
})
```

- [ ] **Step 2: Escribir tests de useGameStore**

```js
// src/tests/stores/useGameStore.test.js
import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from '../../stores/useGameStore'
import { act } from '@testing-library/react'

const mockQuestion = {
  index: 0,
  total: 5,
  texto: '¿Cuánto es 2+2?',
  tiempo_limite: 30,
  cooldown: 5,
  image_url: null,
  opciones: [
    { id_opcion: 1, texto: 'Tres', orden: 1, es_correcta: false, retroalimentacion: null },
    { id_opcion: 2, texto: 'Cuatro', orden: 2, es_correcta: true, retroalimentacion: 'Es 4.' },
  ],
}

beforeEach(() => { act(() => useGameStore.getState().reset()) })

describe('useGameStore', () => {
  it('initGame sets status to SHOW_ROOM', () => {
    act(() => useGameStore.getState().initGame('ABC123', 'Quiz Test', 5))
    expect(useGameStore.getState().status).toBe('SHOW_ROOM')
    expect(useGameStore.getState().codigoAcceso).toBe('ABC123')
  })

  it('setQuestion sets status to SHOW_QUESTION and resets myAnswer', () => {
    act(() => useGameStore.getState().setQuestion(mockQuestion))
    const state = useGameStore.getState()
    expect(state.status).toBe('SHOW_QUESTION')
    expect(state.currentQuestion).toEqual(mockQuestion)
    expect(state.myAnswer).toBeNull()
  })

  it('submitAnswer sets POST_ANSWER and accumulates score', () => {
    act(() => useGameStore.getState().setQuestion(mockQuestion))
    act(() => useGameStore.getState().submitAnswer(2, { isCorrect: true, points: 800, retroalimentacion: 'Es 4.', correctOpcionId: 2 }))
    const state = useGameStore.getState()
    expect(state.status).toBe('POST_ANSWER')
    expect(state.score).toBe(800)
    expect(state.myAnswer.isCorrect).toBe(true)
    expect(state.answerHistory).toHaveLength(1)
  })

  it('setLeaderboard sets SHOW_LEADERBOARD and myPosition', () => {
    const lb = [
      { position: 1, playerId: '99', nickname: 'Otro', score: 900, correctAnswers: 5 },
      { position: 2, playerId: '42', nickname: 'Yo', score: 800, correctAnswers: 4 },
    ]
    act(() => useGameStore.getState().setLeaderboard(lb, '42'))
    expect(useGameStore.getState().status).toBe('SHOW_LEADERBOARD')
    expect(useGameStore.getState().myPosition).toBe(2)
  })

  it('reset clears all state', () => {
    act(() => useGameStore.getState().initGame('X', 'Q', 3))
    act(() => useGameStore.getState().reset())
    expect(useGameStore.getState().status).toBeNull()
    expect(useGameStore.getState().score).toBe(0)
  })
})
```

- [ ] **Step 3: Correr tests para verificar que fallan**

```bash
npm test
```

Esperado: FAIL — stores no existen.

- [ ] **Step 4: Crear `src/stores/useAuthStore.js`**

```js
// src/stores/useAuthStore.js
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      idUsuario: null,
      nombre: null,
      apellidoPaterno: null,
      rol: null,
      idEstudianteMateria: null,

      login: (token, userData) => set({
        token,
        idUsuario: userData.id_usuario,
        rol: userData.rol,
      }),

      setPreJoinData: (idEstudianteMateria, nombre, apellidoPaterno) =>
        set({ idEstudianteMateria, nombre, apellidoPaterno }),

      logout: () => set({
        token: null,
        idUsuario: null,
        nombre: null,
        apellidoPaterno: null,
        rol: null,
        idEstudianteMateria: null,
      }),
    }),
    {
      name: 'estudiante-auth',
      partialize: (state) => ({
        token: state.token,
        idUsuario: state.idUsuario,
        nombre: state.nombre,
        apellidoPaterno: state.apellidoPaterno,
        rol: state.rol,
      }),
    },
  ),
)
```

- [ ] **Step 5: Crear `src/stores/useGameStore.js`**

```js
// src/stores/useGameStore.js
import { create } from 'zustand'

export const useGameStore = create((set, get) => ({
  status: null,
  codigoAcceso: null,
  quizTitle: null,
  totalPreguntas: null,
  currentQuestion: null,
  myAnswer: null,
  score: 0,
  leaderboard: [],
  myPosition: null,
  answerHistory: [],

  initGame: (codigoAcceso, quizTitle, totalPreguntas) =>
    set({ codigoAcceso, quizTitle, totalPreguntas, status: 'SHOW_ROOM' }),

  setQuestion: (questionData) =>
    set({ currentQuestion: questionData, myAnswer: null, status: 'SHOW_QUESTION' }),

  openAnswers: () => set({ status: 'SELECT_ANSWER' }),

  submitAnswer: (opcionId, ackResult) => {
    const { currentQuestion, score, answerHistory } = get()
    const correctOption = currentQuestion?.opciones?.find((o) => o.es_correcta)
    set({
      status: 'POST_ANSWER',
      myAnswer: {
        opcionId,
        isCorrect: ackResult.isCorrect,
        points: ackResult.points,
        retroalimentacion: ackResult.retroalimentacion ?? null,
        correctOpcionId: ackResult.correctOpcionId ?? correctOption?.id_opcion ?? null,
      },
      score: score + (ackResult.points ?? 0),
      answerHistory: [
        ...answerHistory,
        {
          pregunta_id: currentQuestion?.id_pregunta ?? null,
          texto: currentQuestion?.texto ?? '',
          opciones: currentQuestion?.opciones ?? [],
          selectedOpcionId: opcionId,
          isCorrect: ackResult.isCorrect,
          correctOpcionId: ackResult.correctOpcionId ?? correctOption?.id_opcion ?? null,
          retroalimentacion: ackResult.retroalimentacion ?? null,
          points: ackResult.points,
        },
      ],
    })
  },

  setLeaderboard: (leaderboard, myPlayerId) => {
    const myEntry = leaderboard.find((e) => String(e.playerId) === String(myPlayerId))
    set({ status: 'SHOW_LEADERBOARD', leaderboard, myPosition: myEntry?.position ?? null })
  },

  setFinished: (leaderboard, myPlayerId) => {
    const myEntry = leaderboard.find((e) => String(e.playerId) === String(myPlayerId))
    set({ status: 'FINISHED', leaderboard, myPosition: myEntry?.position ?? null })
  },

  setStatus: (status) => set({ status }),

  reset: () => set({
    status: null, codigoAcceso: null, quizTitle: null, totalPreguntas: null,
    currentQuestion: null, myAnswer: null, score: 0, leaderboard: [],
    myPosition: null, answerHistory: [],
  }),
}))
```

- [ ] **Step 6: Correr tests para verificar que pasan**

```bash
npm test
```

Esperado: PASS — todos los tests de stores.

- [ ] **Step 7: Commit**

```bash
git add src/stores/ src/tests/
git commit -m "feat: add useAuthStore and useGameStore with tests"
```

---

## Task 10: Student Front — Servicios HTTP + Router + Layout

**Files:**
- Create: `src/services/api.js`
- Create: `src/services/gameService.js`
- Create: `src/components/ProtectedRoute.jsx`
- Create: `src/components/Layout.jsx`
- Create: `src/router.jsx`
- Create: `src/App.jsx`
- Modify: `src/main.jsx`

**Interfaces:**
- Produces: `gameService.preJoin(codigoAcceso)` → `{ id_estudiante_materia, nombre, apellido_paterno }`
- Produces: `<ProtectedRoute>` — redirige a `/login` si no hay token
- Produces: `<Layout>` — AppBar con nombre del usuario y botón logout

- [ ] **Step 1: Crear `src/services/api.js`**

```js
// src/services/api.js
import axios from 'axios'
import { useAuthStore } from '../stores/useAuthStore'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  },
)

export default api
```

- [ ] **Step 2: Crear `src/services/gameService.js`**

```js
// src/services/gameService.js
import api from './api'

export const gameService = {
  preJoin: async (codigoAcceso) => {
    const { data } = await api.get(`/api/estudiante/game/pre-join`, {
      params: { codigoAcceso },
    })
    return data.data
  },

  login: async (username, password) => {
    const { data } = await api.post('/api/auth/login', { username, password })
    return data
  },
}
```

- [ ] **Step 3: Crear `src/components/ProtectedRoute.jsx`**

```jsx
// src/components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../stores/useAuthStore'

export default function ProtectedRoute({ children }) {
  const token = useAuthStore((s) => s.token)
  if (!token) return <Navigate to="/login" replace />
  return children
}
```

- [ ] **Step 4: Crear `src/components/Layout.jsx`**

```jsx
// src/components/Layout.jsx
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/useAuthStore'
import { useGameStore } from '../stores/useGameStore'

export default function Layout({ children }) {
  const navigate = useNavigate()
  const { nombre, apellidoPaterno, logout } = useAuthStore()
  const reset = useGameStore((s) => s.reset)

  const handleLogout = () => {
    reset()
    logout()
    navigate('/login', { replace: true })
  }

  const displayName = [nombre, apellidoPaterno].filter(Boolean).join(' ')

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static" sx={{ bgcolor: '#1976d2' }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
            EduQuiz
          </Typography>
          {displayName && (
            <Typography variant="body2" sx={{ mr: 2 }}>
              {displayName}
            </Typography>
          )}
          <Button color="inherit" onClick={handleLogout}>
            Cerrar sesión
          </Button>
        </Toolbar>
      </AppBar>
      <Box sx={{ flex: 1 }}>{children}</Box>
    </Box>
  )
}
```

- [ ] **Step 5: Crear `src/router.jsx`**

```jsx
// src/router.jsx
import { createBrowserRouter } from 'react-router-dom'
import LoginPage from './pages/login/LoginPage'
import HomePage from './pages/home/HomePage'
import JoinPage from './pages/join/JoinPage'
import GamePage from './pages/game/GamePage'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout>
          <HomePage />
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/join',
    element: (
      <ProtectedRoute>
        <Layout>
          <JoinPage />
        </Layout>
      </ProtectedRoute>
    ),
  },
  {
    path: '/game/:code',
    element: (
      <ProtectedRoute>
        <GamePage />
      </ProtectedRoute>
    ),
  },
])
```

- [ ] **Step 6: Crear `src/App.jsx`**

```jsx
// src/App.jsx
import { RouterProvider } from 'react-router-dom'
import { SnackbarProvider } from 'notistack'
import { router } from './router'

export default function App() {
  return (
    <SnackbarProvider maxSnack={3} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
      <RouterProvider router={router} />
    </SnackbarProvider>
  )
}
```

- [ ] **Step 7: Actualizar `src/main.jsx`**

```jsx
// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { CssBaseline } from '@mui/material'
import './index.css'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CssBaseline />
    <App />
  </React.StrictMode>,
)
```

- [ ] **Step 8: Commit**

```bash
git add src/
git commit -m "feat: add HTTP services, router, ProtectedRoute and Layout with logout"
```

---

## Task 11: Student Front — LoginPage + HomePage + JoinPage

**Files:**
- Create: `src/pages/login/LoginPage.jsx`
- Create: `src/pages/home/HomePage.jsx`
- Create: `src/pages/join/JoinPage.jsx`

**Interfaces:**
- Consumes: `gameService.login()`, `gameService.preJoin()`, `useAuthStore.login()`, `useAuthStore.setPreJoinData()`

- [ ] **Step 1: Crear `src/pages/login/LoginPage.jsx`**

```jsx
// src/pages/login/LoginPage.jsx
import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { Box, Card, CardContent, TextField, Button, Typography, Alert } from '@mui/material'
import { useAuthStore } from '../../stores/useAuthStore'
import { gameService } from '../../services/gameService'
import { jwtDecode } from 'jwt-decode'

export default function LoginPage() {
  const navigate = useNavigate()
  const { token, login } = useAuthStore()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (token) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { token: jwt } = await gameService.login(username, password)
      const decoded = jwtDecode(jwt)
      if (decoded.rol !== 'estudiante') {
        setError('Acceso solo para estudiantes.')
        return
      }
      login(jwt, { id_usuario: Number(decoded.sub), rol: decoded.rol })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales incorrectas')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#e3f2fd' }}>
      <Card sx={{ width: 380, p: 2 }}>
        <CardContent>
          <Typography variant="h5" fontWeight={700} textAlign="center" mb={3} color="primary">
            EduQuiz — Estudiante
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <form onSubmit={handleSubmit}>
            <TextField
              label="Usuario"
              fullWidth
              margin="normal"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <TextField
              label="Contraseña"
              type="password"
              fullWidth
              margin="normal"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }} disabled={loading}>
              {loading ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  )
}
```

- [ ] **Step 2: Crear `src/pages/home/HomePage.jsx`**

```jsx
// src/pages/home/HomePage.jsx
import { Box, Button, Typography, Container } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../stores/useAuthStore'
import SportsEsportsIcon from '@mui/icons-material/SportsEsports'

export default function HomePage() {
  const navigate = useNavigate()
  const nombre = useAuthStore((s) => s.nombre)

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 10, textAlign: 'center' }}>
        <Typography variant="h4" fontWeight={700} mb={1}>
          {nombre ? `¡Hola, ${nombre}!` : '¡Bienvenido!'}
        </Typography>
        <Typography variant="body1" color="text.secondary" mb={6}>
          Ingresa el código de sala que te compartió tu profesor para unirte a una prueba.
        </Typography>
        <Button
          variant="contained"
          size="large"
          startIcon={<SportsEsportsIcon />}
          onClick={() => navigate('/join')}
          sx={{ px: 6, py: 2, fontSize: '1.1rem', borderRadius: 3 }}
        >
          Unirse a sala
        </Button>
      </Box>
    </Container>
  )
}
```

- [ ] **Step 3: Crear `src/pages/join/JoinPage.jsx`**

```jsx
// src/pages/join/JoinPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Card, CardContent, TextField, Button, Typography, Alert, Container } from '@mui/material'
import { useAuthStore } from '../../stores/useAuthStore'
import { gameService } from '../../services/gameService'

export default function JoinPage() {
  const navigate = useNavigate()
  const { setPreJoinData } = useAuthStore()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleJoin = async (e) => {
    e.preventDefault()
    setError('')
    const trimmed = code.trim().toUpperCase()
    if (!trimmed) return

    setLoading(true)
    try {
      const data = await gameService.preJoin(trimmed)
      setPreJoinData(data.id_estudiante_materia, data.nombre, data.apellido_paterno)
      navigate(`/game/${trimmed}`)
    } catch (err) {
      const status = err.response?.status
      if (status === 404) setError('Sala no encontrada. Verifica el código.')
      else if (status === 400) setError('La prueba ya comenzó. No puedes unirte.')
      else if (status === 403) setError('No estás matriculado en la materia de este cuestionario.')
      else setError('Error al unirse. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8, display: 'flex', justifyContent: 'center' }}>
        <Card sx={{ width: '100%', p: 2 }}>
          <CardContent>
            <Typography variant="h5" fontWeight={700} textAlign="center" mb={3}>
              Ingresar código de sala
            </Typography>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            <form onSubmit={handleJoin}>
              <TextField
                label="Código de sala"
                fullWidth
                margin="normal"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                inputProps={{ maxLength: 6, style: { textAlign: 'center', fontSize: '2rem', letterSpacing: '0.5rem' } }}
                placeholder="ABC123"
                required
              />
              <Button type="submit" variant="contained" fullWidth sx={{ mt: 2 }} disabled={loading || code.trim().length < 4}>
                {loading ? 'Buscando sala...' : 'Unirse'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </Box>
    </Container>
  )
}
```

- [ ] **Step 4: Verificar navegación en el browser**

```bash
npm run dev
```

Visitar `http://localhost:8003/login` → debe mostrar formulario. Visitar `/` sin login → debe redirigir a `/login`.

- [ ] **Step 5: Commit**

```bash
git add src/pages/
git commit -m "feat: add LoginPage, HomePage and JoinPage"
```

---

## Task 12: Student Front — usePlayerSocket hook

**Files:**
- Create: `src/hooks/usePlayerSocket.js`

**Interfaces:**
- Consumes: `useAuthStore` — token, idEstudianteMateria, nombre, apellidoPaterno
- Consumes: `useGameStore` — initGame, setQuestion, openAnswers, submitAnswer, setLeaderboard, setFinished, setStatus, reset
- Produces: `{ socket, sendAnswer, leaveRoom }` — hook para usar en GamePage

- [ ] **Step 1: Crear `src/hooks/usePlayerSocket.js`**

```js
// src/hooks/usePlayerSocket.js
import { useEffect, useRef, useCallback } from 'react'
import { io } from 'socket.io-client'
import { useNavigate } from 'react-router-dom'
import { useSnackbar } from 'notistack'
import { useAuthStore } from '../stores/useAuthStore'
import { useGameStore } from '../stores/useGameStore'

export function usePlayerSocket(codigoAcceso) {
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()
  const socketRef = useRef(null)

  const { token, idEstudianteMateria, nombre, apellidoPaterno } = useAuthStore()
  const {
    initGame, setQuestion, openAnswers,
    submitAnswer, setLeaderboard, setFinished, setStatus, reset,
  } = useGameStore()

  const nickname = [nombre, apellidoPaterno].filter(Boolean).join(' ') || 'Estudiante'

  useEffect(() => {
    if (!codigoAcceso || !token || !idEstudianteMateria) return

    const socket = io(import.meta.env.VITE_SOCKET_URL, {
      query: { role: 'player' },
      auth: { token },
      transports: ['websocket'],
    })
    socketRef.current = socket

    socket.on('connect', () => {
      socket.emit(
        'player:join',
        { codigoAcceso, playerId: String(idEstudianteMateria), nickname },
        (res) => {
          if (!res?.ok) {
            enqueueSnackbar(res?.error || 'No se pudo unir a la sala', { variant: 'error' })
            navigate('/join', { replace: true })
            return
          }
          initGame(codigoAcceso, res.data?.titulo ?? '', res.data?.totalPreguntas ?? 0)
        },
      )
    })

    socket.on('game:player_joined', (data) => {
      useGameStore.setState((s) => {
        if (s.status !== 'SHOW_ROOM') return s
        return { ...s }
      })
    })

    socket.on('game:started', ({ titulo, totalPreguntas }) => {
      setStatus('SHOW_START')
    })

    socket.on('game:question', (questionData) => {
      setQuestion(questionData)
    })

    socket.on('game:open_answers', () => {
      openAnswers()
    })

    socket.on('game:leaderboard', ({ leaderboard }) => {
      setLeaderboard(leaderboard, String(idEstudianteMateria))
    })

    socket.on('game:finished', ({ leaderboard }) => {
      setFinished(leaderboard, String(idEstudianteMateria))
    })

    socket.on('game:kicked', () => {
      enqueueSnackbar('Fuiste expulsado de la sala', { variant: 'warning' })
      reset()
      navigate('/join', { replace: true })
    })

    socket.on('disconnect', () => {
      enqueueSnackbar('Conexión perdida. Reconectando...', { variant: 'info' })
    })

    return () => {
      socket.disconnect()
    }
  }, [codigoAcceso, token, idEstudianteMateria])

  const sendAnswer = useCallback((opcionId) => {
    const socket = socketRef.current
    if (!socket || !idEstudianteMateria) return

    socket.emit(
      'player:answer',
      { codigoAcceso, playerId: String(idEstudianteMateria), opcionId },
      (res) => {
        if (res?.ok && res.data?.accepted) {
          submitAnswer(opcionId, res.data)
        }
      },
    )
  }, [codigoAcceso, idEstudianteMateria, submitAnswer])

  const leaveRoom = useCallback(() => {
    socketRef.current?.emit('player:leave')
    reset()
    navigate('/join', { replace: true })
  }, [reset, navigate])

  return { sendAnswer, leaveRoom }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/usePlayerSocket.js
git commit -m "feat: add usePlayerSocket hook with all game socket events"
```

---

## Task 13: Student Front — Componentes base del juego

**Files:**
- Create: `src/features/game/components/AnswerButton.jsx`
- Create: `src/features/game/components/Timer.jsx`
- Create: `src/features/game/components/QuestionMedia.jsx`
- Create: `src/features/game/components/ScoreDisplay.jsx`
- Create: `src/features/game/components/PlayerList.jsx`

**Interfaces:**
- Produces: `<AnswerButton color index label disabled onClick>` — botón de opción con color e ícono
- Produces: `<Timer seconds totalSeconds>` — barra de progreso regresiva
- Produces: `<QuestionMedia url>` — imagen de la pregunta o null

- [ ] **Step 1: Crear `src/features/game/components/AnswerButton.jsx`**

```jsx
// src/features/game/components/AnswerButton.jsx
import { Button, Box } from '@mui/material'

const COLORS = ['#e53935', '#1e88e5', '#f9a825', '#43a047']
const ICONS = ['▲', '◆', '●', '■']

export default function AnswerButton({ index, label, disabled, onClick, selected }) {
  const color = COLORS[index % 4]
  const icon = ICONS[index % 4]

  return (
    <Button
      variant="contained"
      fullWidth
      disabled={disabled}
      onClick={onClick}
      sx={{
        bgcolor: selected ? `${color}cc` : color,
        '&:hover': { bgcolor: `${color}dd` },
        '&.Mui-disabled': { bgcolor: `${color}88`, color: 'white' },
        color: 'white',
        fontWeight: 700,
        fontSize: '1rem',
        p: 2,
        borderRadius: 2,
        textTransform: 'none',
        justifyContent: 'flex-start',
        gap: 2,
        border: selected ? '3px solid white' : '3px solid transparent',
      }}
    >
      <Box component="span" sx={{ fontSize: '1.2rem' }}>{icon}</Box>
      {label}
    </Button>
  )
}
```

- [ ] **Step 2: Crear `src/features/game/components/Timer.jsx`**

```jsx
// src/features/game/components/Timer.jsx
import { Box, LinearProgress, Typography } from '@mui/material'
import { useEffect, useState } from 'react'

export default function Timer({ totalSeconds, onExpire }) {
  const [remaining, setRemaining] = useState(totalSeconds)

  useEffect(() => {
    setRemaining(totalSeconds)
    const interval = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(interval)
          onExpire?.()
          return 0
        }
        return r - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [totalSeconds])

  const pct = (remaining / totalSeconds) * 100
  const color = pct > 50 ? 'success' : pct > 25 ? 'warning' : 'error'

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h6" textAlign="center" fontWeight={700} mb={0.5}>
        ⏱ {remaining}s
      </Typography>
      <LinearProgress variant="determinate" value={pct} color={color} sx={{ height: 10, borderRadius: 5 }} />
    </Box>
  )
}
```

- [ ] **Step 3: Crear `src/features/game/components/QuestionMedia.jsx`**

```jsx
// src/features/game/components/QuestionMedia.jsx
export default function QuestionMedia({ url }) {
  if (!url) return null
  return (
    <img
      src={url}
      alt="Imagen de la pregunta"
      style={{ maxWidth: '100%', maxHeight: 220, objectFit: 'contain', borderRadius: 8, marginBottom: 12 }}
    />
  )
}
```

- [ ] **Step 4: Crear `src/features/game/components/ScoreDisplay.jsx`**

```jsx
// src/features/game/components/ScoreDisplay.jsx
import { Chip } from '@mui/material'
import StarIcon from '@mui/icons-material/Star'

export default function ScoreDisplay({ score }) {
  return (
    <Chip
      icon={<StarIcon />}
      label={`${score} pts`}
      color="warning"
      sx={{ fontWeight: 700, fontSize: '1rem', px: 1 }}
    />
  )
}
```

- [ ] **Step 5: Crear `src/features/game/components/PlayerList.jsx`**

```jsx
// src/features/game/components/PlayerList.jsx
import { List, ListItem, ListItemText, Badge } from '@mui/material'
import PersonIcon from '@mui/icons-material/Person'

export default function PlayerList({ players = [] }) {
  return (
    <List dense>
      {players.map((p) => (
        <ListItem key={p.playerId}>
          <PersonIcon sx={{ mr: 1, color: '#1976d2' }} />
          <ListItemText primary={p.nickname} />
        </ListItem>
      ))}
    </List>
  )
}
```

- [ ] **Step 6: Commit**

```bash
git add src/features/
git commit -m "feat: add base game components (AnswerButton, Timer, QuestionMedia, ScoreDisplay, PlayerList)"
```

---

## Task 14: Student Front — Estados del juego: WaitingRoom, GameStart, Prepared, Question, Answers

**Files:**
- Create: `src/features/game/states/WaitingRoom.jsx`
- Create: `src/features/game/states/GameStart.jsx`
- Create: `src/features/game/states/Prepared.jsx`
- Create: `src/features/game/states/Question.jsx`
- Create: `src/features/game/states/Answers.jsx`

**Interfaces:**
- Consumes: `useGameStore` — status, currentQuestion, quizTitle, totalPreguntas
- Consumes: `sendAnswer` de `usePlayerSocket`

- [ ] **Step 1: Crear `src/features/game/states/WaitingRoom.jsx`**

```jsx
// src/features/game/states/WaitingRoom.jsx
import { Box, Typography, Chip, Divider, CircularProgress } from '@mui/material'
import PeopleIcon from '@mui/icons-material/People'

export default function WaitingRoom({ players = [], code, onLeave }) {
  return (
    <Box sx={{ textAlign: 'center', p: 4 }}>
      <Typography variant="h5" fontWeight={700} mb={1}>
        Sala: <Chip label={code} color="primary" sx={{ fontWeight: 700, fontSize: '1.2rem' }} />
      </Typography>
      <Typography variant="body1" color="text.secondary" mb={3}>
        Esperando que el profesor inicie la prueba...
      </Typography>
      <CircularProgress sx={{ mb: 3 }} />
      <Divider sx={{ mb: 2 }} />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <PeopleIcon color="primary" />
        <Typography fontWeight={600}>Participantes ({players.length})</Typography>
      </Box>
      {players.map((p) => (
        <Chip key={p.playerId} label={p.nickname} sx={{ m: 0.5 }} />
      ))}
    </Box>
  )
}
```

- [ ] **Step 2: Crear `src/features/game/states/GameStart.jsx`**

```jsx
// src/features/game/states/GameStart.jsx
import { Box, Typography, CircularProgress } from '@mui/material'

export default function GameStart({ quizTitle, totalPreguntas }) {
  return (
    <Box sx={{ textAlign: 'center', p: 6 }}>
      <Typography variant="h3" fontWeight={700} mb={2} color="primary">
        ¡La prueba comienza!
      </Typography>
      <Typography variant="h5" mb={1}>{quizTitle}</Typography>
      <Typography variant="body1" color="text.secondary" mb={4}>
        {totalPreguntas} preguntas · ¡Prepárate!
      </Typography>
      <CircularProgress size={60} />
    </Box>
  )
}
```

- [ ] **Step 3: Crear `src/features/game/states/Prepared.jsx`**

```jsx
// src/features/game/states/Prepared.jsx
import { Box, Typography } from '@mui/material'

export default function Prepared() {
  return (
    <Box sx={{ textAlign: 'center', p: 6 }}>
      <Typography variant="h2" fontWeight={700} mb={2}>⏳</Typography>
      <Typography variant="h4" fontWeight={700}>Prepárate...</Typography>
      <Typography variant="body1" color="text.secondary" mt={2}>
        La siguiente pregunta está por comenzar
      </Typography>
    </Box>
  )
}
```

- [ ] **Step 4: Crear `src/features/game/states/Question.jsx`**

```jsx
// src/features/game/states/Question.jsx
import { Box, Typography, Grid, Paper } from '@mui/material'
import Timer from '../components/Timer'
import QuestionMedia from '../components/QuestionMedia'
import AnswerButton from '../components/AnswerButton'
import ScoreDisplay from '../components/ScoreDisplay'
import { useGameStore } from '../../../stores/useGameStore'

export default function Question() {
  const { currentQuestion, score } = useGameStore()
  if (!currentQuestion) return null

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Pregunta {currentQuestion.index + 1} de {currentQuestion.total}
        </Typography>
        <ScoreDisplay score={score} />
      </Box>
      <Timer totalSeconds={currentQuestion.tiempo_limite} />
      <Paper elevation={2} sx={{ p: 3, mt: 2, mb: 3, borderRadius: 3 }}>
        <QuestionMedia url={currentQuestion.image_url} />
        <Typography variant="h5" fontWeight={700} textAlign="center">
          {currentQuestion.texto}
        </Typography>
      </Paper>
      <Grid container spacing={2}>
        {currentQuestion.opciones.map((op, i) => (
          <Grid item xs={12} sm={6} key={op.id_opcion}>
            <AnswerButton index={i} label={op.texto} disabled />
          </Grid>
        ))}
      </Grid>
      <Typography variant="body2" color="text.secondary" textAlign="center" mt={2}>
        Espera... las respuestas se habilitarán en un momento
      </Typography>
    </Box>
  )
}
```

- [ ] **Step 5: Crear `src/features/game/states/Answers.jsx`**

```jsx
// src/features/game/states/Answers.jsx
import { Box, Typography, Grid, Paper } from '@mui/material'
import { useState } from 'react'
import Timer from '../components/Timer'
import QuestionMedia from '../components/QuestionMedia'
import AnswerButton from '../components/AnswerButton'
import ScoreDisplay from '../components/ScoreDisplay'
import { useGameStore } from '../../../stores/useGameStore'

export default function Answers({ sendAnswer }) {
  const { currentQuestion, score } = useGameStore()
  const [selected, setSelected] = useState(null)

  if (!currentQuestion) return null

  const handleSelect = (opcionId) => {
    if (selected !== null) return
    setSelected(opcionId)
    sendAnswer(opcionId)
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          Pregunta {currentQuestion.index + 1} de {currentQuestion.total}
        </Typography>
        <ScoreDisplay score={score} />
      </Box>
      <Timer totalSeconds={currentQuestion.tiempo_limite} />
      <Paper elevation={2} sx={{ p: 3, mt: 2, mb: 3, borderRadius: 3 }}>
        <QuestionMedia url={currentQuestion.image_url} />
        <Typography variant="h5" fontWeight={700} textAlign="center">
          {currentQuestion.texto}
        </Typography>
      </Paper>
      <Grid container spacing={2}>
        {currentQuestion.opciones.map((op, i) => (
          <Grid item xs={12} sm={6} key={op.id_opcion}>
            <AnswerButton
              index={i}
              label={op.texto}
              disabled={selected !== null}
              selected={selected === op.id_opcion}
              onClick={() => handleSelect(op.id_opcion)}
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}
```

- [ ] **Step 6: Commit**

```bash
git add src/features/game/states/
git commit -m "feat: add game state components WaitingRoom, GameStart, Prepared, Question, Answers"
```

---

## Task 15: Student Front — Estados: PostAnswer, Leaderboard, FinalResults

**Files:**
- Create: `src/features/game/states/PostAnswer.jsx`
- Create: `src/features/game/states/Leaderboard.jsx`
- Create: `src/features/game/states/FinalResults.jsx`

**Interfaces:**
- Consumes: `useGameStore` — myAnswer, score, leaderboard, myPosition, answerHistory, quizTitle

- [ ] **Step 1: Crear `src/features/game/states/PostAnswer.jsx`**

```jsx
// src/features/game/states/PostAnswer.jsx
import { Box, Typography, Paper, Chip, CircularProgress, Alert } from '@mui/material'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import ScoreDisplay from '../components/ScoreDisplay'
import { useGameStore } from '../../../stores/useGameStore'

export default function PostAnswer() {
  const { myAnswer, score, currentQuestion } = useGameStore()
  if (!myAnswer) return null

  const { isCorrect, points, retroalimentacion } = myAnswer
  const selectedOption = currentQuestion?.opciones?.find((o) => o.id_opcion === myAnswer.opcionId)

  return (
    <Box sx={{ p: 3, textAlign: 'center' }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 3, mb: 3, bgcolor: isCorrect ? '#e8f5e9' : '#ffebee' }}>
        {isCorrect ? (
          <CheckCircleIcon sx={{ fontSize: 64, color: '#43a047', mb: 1 }} />
        ) : (
          <CancelIcon sx={{ fontSize: 64, color: '#e53935', mb: 1 }} />
        )}
        <Typography variant="h5" fontWeight={700} mb={1}>
          {isCorrect ? '¡Respuesta Correcta!' : 'Respuesta Incorrecta'}
        </Typography>
        <Typography variant="body1" color="text.secondary" mb={2}>
          Tu respuesta: <strong>{selectedOption?.texto ?? '—'}</strong>
        </Typography>
        <Typography variant="h4" fontWeight={700} color={isCorrect ? 'success.main' : 'text.secondary'} mb={2}>
          {isCorrect ? `+${points} pts` : '+0 pts'}
        </Typography>
        {retroalimentacion && (
          <Alert severity="info" sx={{ textAlign: 'left', mt: 1 }}>
            <strong>Explicación:</strong> {retroalimentacion}
          </Alert>
        )}
      </Paper>
      <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, alignItems: 'center' }}>
        <ScoreDisplay score={score} />
        <Typography variant="body2" color="text.secondary">
          Esperando al profesor...
        </Typography>
        <CircularProgress size={20} />
      </Box>
    </Box>
  )
}
```

- [ ] **Step 2: Crear `src/features/game/states/Leaderboard.jsx`**

```jsx
// src/features/game/states/Leaderboard.jsx
import { Box, Typography, Table, TableBody, TableCell, TableRow, TableHead, Paper, Chip, CircularProgress } from '@mui/material'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import { useGameStore } from '../../../stores/useGameStore'
import { useAuthStore } from '../../../stores/useAuthStore'

const MEDALS = { 1: '🥇', 2: '🥈', 3: '🥉' }

export default function Leaderboard() {
  const { leaderboard, myPosition } = useGameStore()
  const idEstudianteMateria = useAuthStore((s) => s.idEstudianteMateria)

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <EmojiEventsIcon color="warning" />
        <Typography variant="h5" fontWeight={700}>Tabla de posiciones</Typography>
      </Box>
      {myPosition && (
        <Chip label={`Tu posición: #${myPosition}`} color="primary" sx={{ mb: 2, fontWeight: 700 }} />
      )}
      <Paper>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: '#f5f5f5' }}>
              <TableCell>#</TableCell>
              <TableCell>Jugador</TableCell>
              <TableCell align="right">Puntos</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leaderboard.map((entry) => {
              const isMe = String(entry.playerId) === String(idEstudianteMateria)
              return (
                <TableRow key={entry.playerId} sx={{ bgcolor: isMe ? '#e3f2fd' : 'inherit' }}>
                  <TableCell>{MEDALS[entry.position] || `#${entry.position}`}</TableCell>
                  <TableCell fontWeight={isMe ? 700 : 400}>
                    {entry.nickname}{isMe && ' (tú)'}
                  </TableCell>
                  <TableCell align="right">{entry.score}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Paper>
      <Box sx={{ textAlign: 'center', mt: 3 }}>
        <CircularProgress size={24} />
        <Typography variant="body2" color="text.secondary" mt={1}>
          Esperando al profesor...
        </Typography>
      </Box>
    </Box>
  )
}
```

- [ ] **Step 3: Crear `src/features/game/states/FinalResults.jsx`**

```jsx
// src/features/game/states/FinalResults.jsx
import { Box, Typography, Button, Paper, Chip, Divider, Alert, Stack } from '@mui/material'
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import { useNavigate } from 'react-router-dom'
import { useGameStore } from '../../../stores/useGameStore'

export default function FinalResults() {
  const navigate = useNavigate()
  const { score, myPosition, answerHistory, quizTitle, reset } = useGameStore()

  const handleHome = () => {
    reset()
    navigate('/')
  }

  return (
    <Box sx={{ p: 3, maxWidth: 700, mx: 'auto' }}>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <EmojiEventsIcon sx={{ fontSize: 64, color: '#f9a825' }} />
        <Typography variant="h4" fontWeight={700} mt={1}>{quizTitle}</Typography>
        <Typography variant="h2" fontWeight={700} color="primary" mt={1}>{score} pts</Typography>
        {myPosition && (
          <Chip label={`Posición #${myPosition}`} color="success" sx={{ mt: 1, fontWeight: 700, fontSize: '1rem' }} />
        )}
      </Box>

      <Typography variant="h6" fontWeight={700} mb={2}>Mi desempeño</Typography>

      <Stack spacing={2}>
        {answerHistory.map((entry, i) => {
          const selected = entry.opciones.find((o) => o.id_opcion === entry.selectedOpcionId)
          const correct = entry.opciones.find((o) => o.id_opcion === entry.correctOpcionId)
          return (
            <Paper key={i} elevation={1} sx={{ p: 2, borderRadius: 2, borderLeft: `4px solid ${entry.isCorrect ? '#43a047' : '#e53935'}` }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                {entry.isCorrect
                  ? <CheckCircleIcon color="success" fontSize="small" />
                  : <CancelIcon color="error" fontSize="small" />}
                <Typography fontWeight={600} variant="body2">Pregunta {i + 1}</Typography>
                <Chip size="small" label={`+${entry.points} pts`} color={entry.isCorrect ? 'success' : 'default'} />
              </Box>
              <Typography variant="body1" mb={1}>{entry.texto}</Typography>
              <Typography variant="body2">
                Tu respuesta: <strong>{selected?.texto ?? '—'}</strong>
                {!entry.isCorrect && correct && (
                  <> · Correcta: <strong>{correct.texto}</strong></>
                )}
              </Typography>
              {entry.retroalimentacion && (
                <Alert severity="info" sx={{ mt: 1 }}>{entry.retroalimentacion}</Alert>
              )}
            </Paper>
          )
        })}
      </Stack>

      <Stack direction="row" spacing={2} sx={{ mt: 4 }}>
        <Button variant="outlined" fullWidth disabled>
          Hablar con tu tutor virtual (próximamente)
        </Button>
        <Button variant="contained" fullWidth onClick={handleHome}>
          Volver al inicio
        </Button>
      </Stack>
    </Box>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add src/features/game/states/PostAnswer.jsx src/features/game/states/Leaderboard.jsx src/features/game/states/FinalResults.jsx
git commit -m "feat: add PostAnswer, Leaderboard and FinalResults game state components"
```

---

## Task 16: Student Front — useGameAudio hook + GamePage (orquestador)

**Files:**
- Create: `src/hooks/useGameAudio.js`
- Create: `src/pages/game/GamePage.jsx`

**Interfaces:**
- Consumes: todos los estados del juego de `useGameStore`
- Consumes: `usePlayerSocket` hook de Task 12
- Produces: página completa que orquesta la experiencia del juego

- [ ] **Step 1: Crear `src/hooks/useGameAudio.js`**

```js
// src/hooks/useGameAudio.js
import { useEffect, useRef } from 'react'

const SFX = {
  show: '/sounds/show.mp3',
  answersMusic: '/sounds/answersMusic.mp3',
  answersSound: '/sounds/answersSound.mp3',
  boump: '/sounds/boump.mp3',
  results: '/sounds/results.mp3',
  snearRoll: '/sounds/snearRoll.mp3',
  first: '/sounds/first.mp3',
  second: '/sounds/second.mp3',
  third: '/sounds/three.mp3',
}

export function useGameAudio(status, isCorrect, myPosition) {
  const currentRef = useRef(null)

  const play = (key) => {
    if (currentRef.current) {
      currentRef.current.pause()
      currentRef.current.currentTime = 0
    }
    const audio = new Audio(SFX[key])
    audio.volume = 0.6
    audio.play().catch(() => {})
    currentRef.current = audio
  }

  useEffect(() => {
    if (status === 'SHOW_QUESTION') play('show')
    else if (status === 'SELECT_ANSWER') play('answersMusic')
    else if (status === 'SHOW_LEADERBOARD') play('results')
    else if (status === 'FINISHED') {
      play('snearRoll')
      if (myPosition === 1) setTimeout(() => play('first'), 2000)
      else if (myPosition === 2) setTimeout(() => play('second'), 2000)
      else if (myPosition === 3) setTimeout(() => play('third'), 2000)
    }
  }, [status])

  useEffect(() => {
    if (status === 'POST_ANSWER') {
      play(isCorrect ? 'boump' : 'answersSound')
    }
  }, [status, isCorrect])

  return { playSound: play }
}
```

- [ ] **Step 2: Crear `src/pages/game/GamePage.jsx`**

```jsx
// src/pages/game/GamePage.jsx
import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Box, Container } from '@mui/material'
import { useAuthStore } from '../../stores/useAuthStore'
import { useGameStore } from '../../stores/useGameStore'
import { usePlayerSocket } from '../../hooks/usePlayerSocket'
import { useGameAudio } from '../../hooks/useGameAudio'

import WaitingRoom from '../../features/game/states/WaitingRoom'
import GameStart from '../../features/game/states/GameStart'
import Prepared from '../../features/game/states/Prepared'
import Question from '../../features/game/states/Question'
import Answers from '../../features/game/states/Answers'
import PostAnswer from '../../features/game/states/PostAnswer'
import Leaderboard from '../../features/game/states/Leaderboard'
import FinalResults from '../../features/game/states/FinalResults'

const STATE_BG = {
  SHOW_ROOM: '#e3f2fd',
  SHOW_START: '#1a237e',
  SHOW_PREPARED: '#1a237e',
  SHOW_QUESTION: '#121212',
  SELECT_ANSWER: '#121212',
  POST_ANSWER: '#212121',
  SHOW_LEADERBOARD: '#1a237e',
  FINISHED: '#f5f5f5',
}

const STATE_COLOR = {
  SHOW_START: 'white',
  SHOW_PREPARED: 'white',
  SHOW_QUESTION: 'white',
  SELECT_ANSWER: 'white',
  POST_ANSWER: 'white',
  SHOW_LEADERBOARD: 'white',
}

export default function GamePage() {
  const { code } = useParams()
  const navigate = useNavigate()
  const { idEstudianteMateria, token } = useAuthStore()
  const { status, myAnswer, myPosition, quizTitle, totalPreguntas, leaderboard } = useGameStore()

  useEffect(() => {
    if (!token || !idEstudianteMateria) {
      navigate('/join', { replace: true })
    }
  }, [token, idEstudianteMateria])

  const { sendAnswer, leaveRoom } = usePlayerSocket(code)
  useGameAudio(status, myAnswer?.isCorrect, myPosition)

  const bg = STATE_BG[status] || '#f5f5f5'
  const color = STATE_COLOR[status] || 'inherit'

  const renderState = () => {
    switch (status) {
      case 'SHOW_ROOM':
        return <WaitingRoom players={leaderboard} code={code} onLeave={leaveRoom} />
      case 'SHOW_START':
        return <GameStart quizTitle={quizTitle} totalPreguntas={totalPreguntas} />
      case 'SHOW_PREPARED':
        return <Prepared />
      case 'SHOW_QUESTION':
        return <Question />
      case 'SELECT_ANSWER':
        return <Answers sendAnswer={sendAnswer} />
      case 'POST_ANSWER':
        return <PostAnswer />
      case 'SHOW_LEADERBOARD':
        return <Leaderboard />
      case 'FINISHED':
        return <FinalResults />
      default:
        return null
    }
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: bg, color, transition: 'background-color 0.4s' }}>
      <Container maxWidth="md" sx={{ py: 2 }}>
        {renderState()}
      </Container>
    </Box>
  )
}
```

- [ ] **Step 3: Verificar el flujo completo en el browser**

Con el back del profesor corriendo y una sala activa:
1. Abrir `http://localhost:8003/login` → ingresar credenciales de estudiante
2. En home → clic "Unirse a sala"
3. Ingresar código de sala → debe redirigir a `/game/:code`
4. Ver sala de espera con lista de participantes
5. Cuando el profesor inicia → ver transición a pantalla de pregunta
6. Seleccionar respuesta → ver PostAnswer con retroalimentación
7. Al finalizar → ver FinalResults con historial de respuestas

- [ ] **Step 4: Commit final**

```bash
git add src/hooks/useGameAudio.js src/pages/game/GamePage.jsx
git commit -m "feat: complete game experience with audio, state machine orchestrator"
```

---

## Self-Review

### Cobertura del spec

| Sección | Task(s) |
|---|---|
| Arquitectura Módulo A | Tasks 1-7 (back profesor), Tasks 5-7 (student back) |
| Flujo completo estudiante | Tasks 10-12 (login, pre-join), Task 12 (socket) |
| Máquina de estados | Task 16 (GamePage), Tasks 14-15 (state components) |
| WaitingRoom | Task 14 |
| GameStart + Prepared | Task 14 |
| Question + Answers (SELECT_ANSWER) | Task 14 |
| PostAnswer con retroalimentación | Task 15 |
| Leaderboard | Task 15 |
| FinalResults con historial | Task 15 |
| Sonidos (useGameAudio) | Task 16 |
| Imágenes (QuestionMedia) | Task 13 |
| useAuthStore + useGameStore | Task 9 |
| pre-join endpoint | Task 6 |
| Dockerfile student back | Task 7 |
| Validar un juego activo por materia | Task 3 |
| retroalimentacion en ACK | Task 3 |
| GamePlayer answerHistory | Task 2 |
| tbl_t_respuesta persiste al finalizar | Task 4 |
| Prisma db pull (retroalimentacion) | Task 1 |
| Logout | Task 10 (Layout) |
| ProtectedRoute | Task 10 |

### Verificación de tipos y nombres consistentes

- `sendAnswer(opcionId)` — definido en Task 12, consumido en Task 14 ✓
- `submitAnswer(opcionId, ackResult)` — definido en Task 9 (store), llamado en Task 12 ✓
- `setPreJoinData(id, nombre, apellidoPaterno)` — definido en Task 9, llamado en Task 11 ✓
- `player.recordAnswer(points, { pregunta_id, opcionId })` — Task 2, consumido en Task 3 ✓
- `room.recordAnswer()` retorna `{ retroalimentacion, correctOpcionId }` — Task 3, ACK pasa por `SubmitAnswerUseCase` al front ✓

### Gaps

Ninguno — todos los RF.17/18/19 están cubiertos. RF.20 tiene placeholder en FinalResults.
