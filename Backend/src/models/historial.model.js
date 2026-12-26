import db from "../config/db.js";
import { AppError } from "../utils/errores.js";

const CAMPOS = `
  h.id_consulta, h.id_cita, h.sintomas, h.diagnostico, h.tratamiento,
  TO_CHAR(h.fecha_registro, 'YYYY-MM-DD HH24:MI') AS fecha_registro`;

// Todas las consultas reciben id_medico: cada médico solo accede a las suyas.
export const getHistorialPorMedico = async (id_medico) => {
  const result = await db.query(
    `SELECT ${CAMPOS}, c.numero_seguimiento,
       p.nombre || ' ' || p.apellido AS paciente_nombre
     FROM historial_consulta h
     JOIN citas c ON c.id_cita = h.id_cita
     JOIN pacientes p ON p.id_paciente = c.id_paciente
     WHERE c.id_medico = $1
     ORDER BY h.fecha_registro DESC`,
    [id_medico]
  );
  return result.rows;
};

export const getHistorialById = async (id_consulta, id_medico) => {
  const result = await db.query(
    `SELECT ${CAMPOS}
     FROM historial_consulta h
     JOIN citas c ON c.id_cita = h.id_cita
     WHERE h.id_consulta = $1 AND c.id_medico = $2`,
    [id_consulta, id_medico]
  );
  return result.rows[0] || null;
};

// Marcar la cita y guardar la consulta deben ocurrir juntos o no ocurrir.
export const createHistorial = (id_medico, data) =>
  db.transaction(async (tx) => {
    const cita = await tx.query(
      `UPDATE citas SET estado = 'atendida'
       WHERE id_cita = $1 AND id_medico = $2
         AND estado IN ('confirmada', 'atendida')
       RETURNING id_cita`,
      [data.id_cita, id_medico]
    );
    if (!cita.rows[0]) {
      throw new AppError(404, "No tiene una cita confirmada con ese identificador.");
    }

    const result = await tx.query(
      `INSERT INTO historial_consulta AS h
         (id_cita, sintomas, diagnostico, tratamiento)
       VALUES ($1, $2, $3, $4)
       RETURNING ${CAMPOS}`,
      [data.id_cita, data.sintomas, data.diagnostico, data.tratamiento]
    );
    return result.rows[0];
  });

export const updateHistorial = async (id_consulta, id_medico, data) => {
  const result = await db.query(
    `UPDATE historial_consulta h
     SET sintomas = COALESCE($3, h.sintomas),
         diagnostico = COALESCE($4, h.diagnostico),
         tratamiento = COALESCE($5, h.tratamiento)
     FROM citas c
     WHERE h.id_consulta = $1 AND c.id_cita = h.id_cita AND c.id_medico = $2
     RETURNING ${CAMPOS}`,
    [
      id_consulta,
      id_medico,
      data.sintomas ?? null,
      data.diagnostico ?? null,
      data.tratamiento ?? null,
    ]
  );
  return result.rows[0] || null;
};
