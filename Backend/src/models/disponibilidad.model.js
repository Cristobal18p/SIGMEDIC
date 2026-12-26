import db from "../config/db.js";
import { AppError } from "../utils/errores.js";

const verificarSolapamiento = async (id_medico, data, idIgnorado = 0) => {
  const { rows } = await db.query(
    `SELECT 1 FROM disponibilidad_medicos
     WHERE id_medico = $1 AND dia_semana = $2
       AND hora_inicio < $4 AND hora_fin > $3
       AND id_disponibilidad <> $5`,
    [id_medico, data.dia_semana, data.hora_inicio, data.hora_fin, idIgnorado]
  );
  if (rows.length > 0) {
    throw new AppError(409, "El horario se solapa con otro del mismo médico.");
  }
};

export const findAllDisponibilidad = async () => {
  const result = await db.query(`
    SELECT 
      dm.id_disponibilidad,
      dm.id_medico,
      dm.dia_semana,
      TO_CHAR(dm.hora_inicio, 'HH24:MI:SS') AS hora_inicio,
      TO_CHAR(dm.hora_fin, 'HH24:MI:SS') AS hora_fin,
      u.nombre || ' ' || u.apellido AS nombre_medico,
      e.nombre_especialidad AS especialidad
    FROM disponibilidad_medicos dm
    LEFT JOIN medicos m ON dm.id_medico = m.id_medico
    LEFT JOIN usuario_sistema u ON m.id_usuario = u.id_usuario
    LEFT JOIN especialidades e ON m.id_especialidad = e.id_especialidad
    ORDER BY 
      ARRAY_POSITION(ARRAY['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'], dm.dia_semana::text),
      dm.hora_inicio
  `);
  return result.rows;
};

export const findDisponibilidadById = async (id_disponibilidad) => {
  const result = await db.query(
    `SELECT 
      dm.id_disponibilidad,
      dm.id_medico,
      dm.dia_semana,
      TO_CHAR(dm.hora_inicio, 'HH24:MI:SS') AS hora_inicio,
      TO_CHAR(dm.hora_fin, 'HH24:MI:SS') AS hora_fin
    FROM disponibilidad_medicos dm
    WHERE dm.id_disponibilidad = $1`,
    [id_disponibilidad]
  );
  return result.rows[0];
};

export const findDisponibilidadByMedico = async (id_medico) => {
  const result = await db.query(
    `SELECT 
      dm.id_disponibilidad,
      dm.id_medico,
      dm.dia_semana,
      TO_CHAR(dm.hora_inicio, 'HH24:MI:SS') AS hora_inicio,
      TO_CHAR(dm.hora_fin, 'HH24:MI:SS') AS hora_fin,
      u.nombre || ' ' || u.apellido AS nombre_medico,
      e.nombre_especialidad AS especialidad
    FROM disponibilidad_medicos dm
    JOIN medicos m ON dm.id_medico = m.id_medico
    JOIN usuario_sistema u ON m.id_usuario = u.id_usuario
    JOIN especialidades e ON m.id_especialidad = e.id_especialidad
    WHERE dm.id_medico = $1
    ORDER BY 
      ARRAY_POSITION(ARRAY['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'], dm.dia_semana::text),
      dm.hora_inicio`,
    [id_medico]
  );
  return result.rows;
};

export const createDisponibilidad = async (data) => {
  const { id_medico, dia_semana, hora_inicio, hora_fin } = data;
  await verificarSolapamiento(id_medico, data);

  const result = await db.query(
    `INSERT INTO disponibilidad_medicos (id_medico, dia_semana, hora_inicio, hora_fin)
     VALUES ($1, $2, $3, $4)
     RETURNING 
       id_disponibilidad,
       id_medico,
       dia_semana,
       TO_CHAR(hora_inicio, 'HH24:MI:SS') AS hora_inicio,
       TO_CHAR(hora_fin, 'HH24:MI:SS') AS hora_fin`,
    [id_medico, dia_semana, hora_inicio, hora_fin]
  );

  return result.rows[0];
};

export const updateDisponibilidad = async (id_disponibilidad, data) => {
  const { dia_semana, hora_inicio, hora_fin } = data;
  const actual = await findDisponibilidadById(id_disponibilidad);
  if (!actual) return null;
  await verificarSolapamiento(actual.id_medico, data, id_disponibilidad);

  const result = await db.query(
    `UPDATE disponibilidad_medicos
     SET dia_semana = $1,
         hora_inicio = $2,
         hora_fin = $3
     WHERE id_disponibilidad = $4
     RETURNING 
       id_disponibilidad,
       id_medico,
       dia_semana,
       TO_CHAR(hora_inicio, 'HH24:MI:SS') AS hora_inicio,
       TO_CHAR(hora_fin, 'HH24:MI:SS') AS hora_fin`,
    [dia_semana, hora_inicio, hora_fin, id_disponibilidad]
  );

  return result.rows[0];
};

export const deleteDisponibilidad = async (id_disponibilidad) => {
  // Hard delete - eliminar registro permanentemente
  const result = await db.query(
    `DELETE FROM disponibilidad_medicos
     WHERE id_disponibilidad = $1
     RETURNING id_disponibilidad`,
    [id_disponibilidad]
  );

  return result.rows[0];
};
