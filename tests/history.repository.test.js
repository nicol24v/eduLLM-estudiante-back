'use strict';

const { describe, it, expect, beforeEach } = require('@jest/globals');

jest.mock('../src/config/prisma', () => ({
  tbl_t_partida_estudiante: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
  },
  tbl_t_respuesta: { findMany: jest.fn() },
  tbl_m_estudiante_materia: { findMany: jest.fn() },
}));

const prisma = require('../src/config/prisma');
const historyRepository = require('../src/repositories/history.repository');
const AppError = require('../src/utils/AppError');

beforeEach(() => jest.clearAllMocks());

describe('findListByUsuario', () => {
  it('llama findMany con el id_usuario correcto', async () => {
    prisma.tbl_t_partida_estudiante.findMany.mockResolvedValue([]);
    const result = await historyRepository.findListByUsuario(7, null);
    expect(prisma.tbl_t_partida_estudiante.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          tbl_m_estudiante_materia: expect.objectContaining({
            tbl_m_estudiante: expect.objectContaining({ id_usuario: 7 }),
          }),
        }),
      }),
    );
    expect(result).toEqual([]);
  });

  it('aplica filtro de materia cuando se proporciona idMateria', async () => {
    prisma.tbl_t_partida_estudiante.findMany.mockResolvedValue([]);
    await historyRepository.findListByUsuario(1, '3');
    expect(prisma.tbl_t_partida_estudiante.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          tbl_m_estudiante_materia: expect.objectContaining({ id_materia: 3 }),
        }),
      }),
    );
  });
});

describe('findDetailById', () => {
  it('lanza 404 si la partida no existe', async () => {
    prisma.tbl_t_partida_estudiante.findFirst.mockResolvedValue(null);
    await expect(historyRepository.findDetailById(99, 1)).rejects.toMatchObject({ statusCode: 404 });
  });

  it('retorna partida y respuestas cuando existe', async () => {
    prisma.tbl_t_partida_estudiante.findFirst.mockResolvedValue({ id_partida_estudiante: 1 });
    prisma.tbl_t_respuesta.findMany.mockResolvedValue([{ id_respuesta: 10, puntaje_obtenido: 100 }]);
    const result = await historyRepository.findDetailById(1, 1);
    expect(result.partida.id_partida_estudiante).toBe(1);
    expect(result.respuestas).toHaveLength(1);
  });
});

describe('findStatsByUsuario', () => {
  it('retorna promedio correcto por materia', async () => {
    prisma.tbl_m_estudiante_materia.findMany.mockResolvedValue([
      {
        id_estudiante_materia: 5,
        tbl_m_materia: { id_materia: 2, nombre: 'Matemáticas' },
        tbl_t_partida_estudiante: [
          { puntaje_total: 80 },
          { puntaje_total: 60 },
        ],
      },
    ]);
    const result = await historyRepository.findStatsByUsuario(1);
    expect(result).toHaveLength(1);
    expect(result[0].promedio_puntaje).toBe(70);
    expect(result[0].total_partidas).toBe(2);
    expect(result[0].materia.nombre).toBe('Matemáticas');
  });

  it('excluye materias sin partidas', async () => {
    prisma.tbl_m_estudiante_materia.findMany.mockResolvedValue([
      {
        id_estudiante_materia: 1,
        tbl_m_materia: { id_materia: 1, nombre: 'Historia' },
        tbl_t_partida_estudiante: [],
      },
    ]);
    const result = await historyRepository.findStatsByUsuario(1);
    expect(result).toHaveLength(0);
  });
});
