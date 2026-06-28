'use strict';

const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');

const historyRepository = {
  async findListByUsuario(idUsuario, idMateria) {
    return prisma.tbl_t_partida_estudiante.findMany({
      where: {
        estado: true,
        tbl_m_estudiante_materia: {
          estado: true,
          tbl_m_estudiante: { id_usuario: idUsuario, estado: true },
          ...(idMateria ? { id_materia: Number(idMateria) } : {}),
        },
      },
      select: {
        id_partida_estudiante: true,
        puntaje_total: true,
        respuestas_correctas: true,
        fecha_creacion: true,
        tbl_m_estudiante_materia: {
          select: {
            tbl_m_materia: { select: { id_materia: true, nombre: true } },
          },
        },
        tbl_t_partida: {
          select: {
            tbl_t_prueba: {
              select: {
                titulo: true,
                _count: { select: { tbl_t_pregunta: { where: { estado: true } } } },
              },
            },
          },
        },
      },
      orderBy: { fecha_creacion: 'desc' },
    });
  },

  async findDetailById(idPartidaEstudiante, idUsuario) {
    const partida = await prisma.tbl_t_partida_estudiante.findFirst({
      where: {
        id_partida_estudiante: Number(idPartidaEstudiante),
        estado: true,
        tbl_m_estudiante_materia: {
          tbl_m_estudiante: { id_usuario: idUsuario },
        },
      },
      select: {
        id_partida_estudiante: true,
        puntaje_total: true,
        respuestas_correctas: true,
        tbl_m_estudiante_materia: {
          select: {
            tbl_m_materia: { select: { id_materia: true, nombre: true } },
          },
        },
        tbl_t_partida: {
          select: {
            tbl_t_prueba: {
              select: {
                titulo: true,
                _count: { select: { tbl_t_pregunta: { where: { estado: true } } } },
              },
            },
          },
        },
      },
    });

    if (!partida) throw new AppError('Partida no encontrada', 404, 'NOT_FOUND');

    const respuestas = await prisma.tbl_t_respuesta.findMany({
      where: { partida_estudiante_id: Number(idPartidaEstudiante), estado: true },
      select: {
        id_respuesta: true,
        puntaje_obtenido: true,
        tiempo_ms: true,
        tbl_t_pregunta: {
          select: {
            texto: true,
            tbl_t_opcion: {
              where: { estado: true },
              orderBy: { orden: 'asc' },
              select: { id_opcion: true, texto: true, es_correcta: true, retroalimentacion: true },
            },
          },
        },
        tbl_t_opcion: { select: { id_opcion: true, texto: true } },
      },
      orderBy: { id_respuesta: 'asc' },
    });

    return { partida, respuestas };
  },

  async findStatsByUsuario(idUsuario) {
    const matriculas = await prisma.tbl_m_estudiante_materia.findMany({
      where: {
        estado: true,
        tbl_m_estudiante: { id_usuario: idUsuario, estado: true },
      },
      select: {
        id_estudiante_materia: true,
        tbl_m_materia: { select: { id_materia: true, nombre: true } },
        tbl_t_partida_estudiante: {
          where: { estado: true },
          select: { puntaje_total: true },
        },
      },
    });

    return matriculas
      .filter((m) => m.tbl_t_partida_estudiante.length > 0)
      .map((m) => {
        const partidas = m.tbl_t_partida_estudiante;
        const total = partidas.length;
        const promedio = Math.round(
          partidas.reduce((acc, p) => acc + (p.puntaje_total || 0), 0) / total,
        );
        return {
          id_estudiante_materia: m.id_estudiante_materia,
          materia: m.tbl_m_materia,
          total_partidas: total,
          promedio_puntaje: promedio,
        };
      });
  },
};

module.exports = historyRepository;
