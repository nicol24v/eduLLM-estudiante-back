# Flujo Completo - Prueba Gamificada en Tiempo Real

## 1. Profesor crea la sala

```text
┌─────────────────────────────────────────────────────────────┐
│                    CREAR PRUEBA                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                    Código de Sala                           │
│                                                             │
│                         482913                              │
│                                                             │
│      Comparte este código con los estudiantes               │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ Estudiantes conectados (5)                                  │
│                                                             │
│ ● Juan Pérez                                                │
│ ● María Gómez                                               │
│ ● Carlos Ruiz                                               │
│ ● Ana Torres                                                │
│ ● Pedro López                                               │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                 [ COMENZAR PRUEBA ]                         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Estudiante ingresa a la sala

```text
┌─────────────────────────────────────────────────────────────┐
│                     SALA: 482913                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Bienvenido, Juan Pérez                                      │
│                                                             │
│ Participantes conectados (5)                                │
│                                                             │
│ ● Juan Pérez                                                │
│ ● María Gómez                                               │
│ ● Carlos Ruiz                                               │
│ ● Ana Torres                                                │
│ ● Pedro López                                               │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Esperando que el profesor inicie la prueba                  │
│                                                             │
│                          ⏳                                 │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Pregunta activa para el profesor

```text
┌─────────────────────────────────────────────────────────────┐
│ Pregunta 1 de 10                                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ ¿Cuánto es 5 + 7?                                           │
│                                                             │
│ A. 10                                                       │
│ B. 12                                                       │
│ C. 15                                                       │
│ D. 17                                                       │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ Tiempo restante: 00:45                                      │
│                                                             │
│ Respondieron: 18 / 25                                       │
│                                                             │
│ ██████████████████░░░░░░░                                   │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                [ FINALIZAR PREGUNTA ]                       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Pregunta activa para el estudiante

```text
┌─────────────────────────────────────────────────────────────┐
│ Pregunta 1 de 10                                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ ¿Cuánto es 5 + 7?                                           │
│                                                             │
│ ┌───────────────────┐      ┌───────────────────┐            │
│ │ A. 10             │      │ B. 12             │            │
│ └───────────────────┘      └───────────────────┘            │
│                                                             │
│ ┌───────────────────┐      ┌───────────────────┐            │
│ │ C. 15             │      │ D. 17             │            │
│ └───────────────────┘      └───────────────────┘            │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ ⏳ Tiempo restante: 00:45                                   │
└─────────────────────────────────────────────────────────────┘│ 
```

---

## 5. Estudiante después de responder

```text
┌─────────────────────────────────────────────────────────────┐
│ Pregunta 1 de 10                                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Tu respuesta fue enviada                                    │
│                                                             │
│ Opción seleccionada: B                                      │
│                                                             │
│ Puntos obtenidos: +100 ⭐                                   │
│                                                             │
│ Puntaje acumulado: 450                                      │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Esperando la siguiente pregunta...                          │
│                                                             │
│                          ⏳                                 │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 6. Resultado mostrado al estudiante

### Si respondió correctamente

```text
┌─────────────────────────────────────────────────────────────┐
│ Resultado - Pregunta 1                                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Tu respuesta: B. 12 ✔                                       │
│                                                             │
│ +100 puntos ⭐                                               │
│                                                             │
│ Puntaje acumulado: 450                                      │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ Explicación                                                 │
│                                                             │
│ 5 + 7 = 12                                                  │
│                                                             │
│ La suma correcta de ambos números es 12.                    │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Esperando al profesor...                                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Si respondió incorrectamente

```text
┌─────────────────────────────────────────────────────────────┐
│ Resultado - Pregunta 1                                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Tu respuesta: A. 10 ✖                                       │
│                                                             │
│ Respuesta correcta: B. 12 ✔                                 │
│                                                             │
│ +0 puntos                                                   │
│                                                             │
│ Puntaje acumulado: 350                                      │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ Explicación                                                 │
│                                                             │
│ 5 + 7 = 12                                                  │
│                                                             │
│ La suma correcta de ambos números es 12.                    │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Esperando al profesor...                                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 7. Profesor visualiza resultados de la pregunta

```text
┌─────────────────────────────────────────────────────────────┐
│ Resultado Pregunta 1                                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Correctas: 20                                               │
│ Incorrectas: 5                                              │
│                                                             │
│ A. 10    ███ 3                                              │
│ B. 12    ████████████████████ 20                            │
│ C. 15    █ 1                                                │
│ D. 17    █ 1                                                │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                [ SIGUIENTE PREGUNTA ]                       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

# Pantalla Final - Profesor

## Podio de Ganadores

```text
┌─────────────────────────────────────────────────────────────┐
│                  RESULTADOS FINALES                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                        🏆 PODIO                             │
│                                                             │
│                      🥇 Juan Pérez                          │
│                         950 pts                             │
│                                                             │
│            🥈 María Gómez      🥉 Carlos Ruiz               │
│               900 pts             850 pts                  │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Ranking completo                                            │
│                                                             │
│ 1. Juan Pérez      950 pts                                  │
│ 2. María Gómez     900 pts                                  │
│ 3. Carlos Ruiz     850 pts                                  │
│ 4. Ana Torres      780 pts                                  │
│ 5. Pedro López     720 pts                                  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

# Pantalla Final - Estudiante

## Historial de respuestas

```text
┌─────────────────────────────────────────────────────────────┐
│                  MI DESEMPEÑO                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Puntaje final: 850 ⭐                                       │
│ Posición: #3                                                │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Pregunta 1                                                  │
│ Mi respuesta: A. 10 ✖                                       │
│ Correcta: B. 12 ✔                                           │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Pregunta 2                                                  │
│ Mi respuesta: C. 20 ✔                                       │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Pregunta 3                                                  │
│ Mi respuesta: D. 40 ✖                                       │
│ Correcta: B. 30 ✔                                           │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│ Pregunta 4                                                  │
│ Mi respuesta: A. 15 ✔                                       │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│             [ HABLA CON TU TUTOR VIRTUAL ]                  │
└─────────────────────────────────────────────────────────────┘
```

# Estados de la Sala

```text
WAITING_ROOM
      │
      ▼
QUIZ_STARTED
      │
      ▼
QUESTION_ACTIVE
      │
      ▼
ANSWER_SUBMITTED
      │
      ▼
SHOW_EXPLANATION
      │
      ▼
NEXT_QUESTION
      │
      ▼
QUESTION_ACTIVE
      │
      ▼
FINAL_RANKING
```

DOCENTE                    SERVIDOR                  ESTUDIANTE
   │                          │                          │
   │── game:start ──────────► │                          │
   │                          │── game:start ──────────► │
   │                          │                          │
   │── game:next ───────────► │                          │
   │  (docente decide         │── game:question ────────►│
   │   mostrar pregunta)      │   (servidor retransmite) │
   │                          │                          │
   │                          │◄──── game:answer ────────│
   │◄─ game:player_answered ──│                          │
   │◄─ game:all_answered ─────│  (cuando todos           │
   │                          │   respondieron)          │
   │                          │                          │
   │── game:next ───────────► │                          │
   │  (docente ve que         │── game:question ────────►│
   │   todos respondieron     │                          │
   │   y decide avanzar)      │                          │
   │                          │                          │
   │── game:end ────────────► │                          │
   │                          │── game:end ─────────────►│

   La diferencia clave es:

Docente → tiene el control total del ritmo de la partida
Servidor → solo recibe, valida y retransmite a quien corresponde
Estudiante → reacciona a lo que el docente decide, nunca avanza solo