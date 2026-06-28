# Módulo B: Historial de Cuestionarios — Implementation Plan

**Estado: IMPLEMENTADO**

**Goal:** Historial de cuestionarios del estudiante — lista filtrable por materia, detalle de respuestas, y tarjetas de promedio por materia en la página principal.

**Alcance excluido:** Perfil (deferido), Tutor virtual (ya existe en otra API), Gateway config (manual).

---

## Back-end — Archivos creados/modificados

| Archivo | Acción |
|---|---|
| `src/repositories/history.repository.js` | Creado |
| `src/services/history.service.js` | Creado |
| `src/controllers/history.controller.js` | Creado |
| `src/routes/v1/history.routes.js` | Creado |
| `src/routes/index.js` | Modificado — monta `/history` |
| `tests/history.repository.test.js` | Creado — 6 tests, todos pasando |

## Front-end — Archivos creados/modificados

| Archivo | Acción |
|---|---|
| `src/services/historyService.js` | Creado |
| `src/pages/history/HistoryListPage.jsx` | Creado |
| `src/pages/history/HistoryDetailPage.jsx` | Creado |
| `src/pages/home/HomePage.jsx` | Modificado — tarjetas de promedio por materia |
| `src/router.jsx` | Modificado — rutas `/history` y `/history/:id` |
| `src/components/Layout.jsx` | Modificado — link "Historial" en AppBar |

## Endpoints implementados

- `GET /api/estudiante/history/stats` → promedio y total de partidas por materia (para tarjetas del home)
- `GET /api/estudiante/history?materiaId=X` → lista de cuestionarios con filtro opcional por materia
- `GET /api/estudiante/history/:id` → detalle: partida + respuestas con preguntas, opciones y retroalimentación
