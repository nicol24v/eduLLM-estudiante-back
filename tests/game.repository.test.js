'use strict';

const { describe, it, expect, beforeEach } = require('@jest/globals');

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
