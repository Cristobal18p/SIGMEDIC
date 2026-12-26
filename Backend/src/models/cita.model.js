import crypto from "crypto";
import db from "../config/db.js";
import { AppError } from "../utils/errores.js";
import { aMinutos, ahoraEnClinica, diaDeLaSemana } from "../utils/fechas.js";

const DURACION_CITA_MIN = 60;

const CAMPOS_CITA = `
  c.id_cita,
  c.id_medico,
  c.id_paciente,
  c.numero_seguimiento,
  c.estado AS estado_cita,
  c.tipo_cita,
  c.tipo_solicitud,
  c.preferencia_turno,
  c.fecha_solicitud,
  c.fecha_cita,
  TO_CHAR(c.hora_cita, 'HH24:MI') AS hora_cita,
  c.fecha_confirmacion,
  c.cancelado_por,
  p.nombre || ' ' || p.apellido AS paciente_nombre,
  u.nombre || ' ' || u.apellido AS medico_nombre,
  e.nombre_especialidad AS especialidad`;

const DESDE_CITAS = `
  FROM citas c
  JOIN pacientes p ON p.id_paciente = c.id_paciente
  JOIN medicos m ON m.id_medico = c.id_medico
  JOIN usuario_sistema u ON u.id_usuario = m.id_usuario
  JOIN especialidades e ON e.id_especialidad = m.id_especialidad`;

// El número funciona como clave de acceso del paciente a su cita, así que debe
// ser imposible de adivinar. Sin 0/O ni 1/I para que sea fácil de copiar.
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const generarNumeroSeguimiento = () => {
  const codigo = Array.from(
    { length: 8 },
    () => ALFABETO[crypto.randomInt(ALFABETO.length)]
  ).join("");
  return `SEG-${ahoraEnClinica().fecha.slice(0, 4)}-${codigo}`;
};

const turno = (hora) => (hora < "12:00" ? "AM" : "PM");

// La fecha debe ser futura y caer en una franja de la agenda del médico. Que
// la franja esté libre lo garantiza el índice único de la tabla.
const validarHorario = async (id_medico, fecha_cita, hora_cita) => {
  const ahora = ahoraEnClinica();
  if (`${fecha_cita} ${hora_cita}` <= `${ahora.fecha} ${ahora.hora}`) {
    throw new AppError(400, "La fecha y la hora de la cita ya pasaron.");
  }

  const { rows } = await db.query(
    `SELECT hora_inicio, hora_fin FROM disponibilidad_medicos
     WHERE id_medico = $1 AND dia_semana = $2`,
    [id_medico, diaDeLaSemana(fecha_cita)]
  );
  const minutos = aMinutos(hora_cita);
  const disponible = rows.some((d) => {
    const inicio = aMinutos(d.hora_inicio);
    return (
      minutos >= inicio &&
      minutos < aMinutos(d.hora_fin) &&
      (minutos - inicio) % DURACION_CITA_MIN === 0
    );
  });
  if (!disponible) {
    throw new AppError(409, "El médico no atiende en ese horario.");
  }
};

export const getCitaPorId = async (id_cita) => {
  const result = await db.query(
    `SELECT ${CAMPOS_CITA} ${DESDE_CITAS} WHERE c.id_cita = $1`,
    [id_cita]
  );
  return result.rows[0] || null;
};

const getCitaExistente = async (id_cita) => {
  const cita = await getCitaPorId(id_cita);
  if (!cita) throw new AppError(404, "Cita no encontrada.");
  return cita;
};

export const createCitaWeb = async (id_paciente, data) => {
  const result = await db.query(
    `INSERT INTO citas (
       id_paciente, id_medico, numero_seguimiento, tipo_cita,
       preferencia_turno, fecha_solicitud, tipo_solicitud, estado, creado_por
     ) VALUES ($1, $2, $3, $4, $5, $6, 'web', 'pendiente', 'paciente')
     RETURNING numero_seguimiento, estado AS estado_cita`,
    [
      id_paciente,
      data.id_medico,
      generarNumeroSeguimiento(),
      data.tipo_cita,
      data.preferencia_turno,
      ahoraEnClinica().fecha,
    ]
  );
  return result.rows[0];
};

export const createCitaRecepcion = async (data) => {
  const { id_paciente, id_medico, tipo_cita, fecha_cita, hora_cita } = data;
  await validarHorario(id_medico, fecha_cita, hora_cita);

  const result = await db.query(
    `INSERT INTO citas (
       id_paciente, id_medico, numero_seguimiento, tipo_cita,
       preferencia_turno, fecha_solicitud, fecha_confirmacion,
       fecha_cita, hora_cita, tipo_solicitud, estado, creado_por
     ) VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8,
               'presencial', 'confirmada', 'recepcion')
     RETURNING id_cita`,
    [
      id_paciente,
      id_medico,
      generarNumeroSeguimiento(),
      tipo_cita,
      turno(hora_cita),
      ahoraEnClinica().fecha,
      fecha_cita,
      hora_cita,
    ]
  );
  return getCitaPorId(result.rows[0].id_cita);
};

// Vista pública: sin nombre, correo ni identificadores del paciente
export const getDetalleCitaPorSeguimiento = async (numero_seguimiento) => {
  const result = await db.query(
    `SELECT
       c.numero_seguimiento,
       c.estado AS estado_cita,
       c.tipo_cita,
       TO_CHAR(c.fecha_solicitud, 'DD/MM/YYYY') AS fecha_solicitud,
       TO_CHAR(c.fecha_cita, 'DD/MM/YYYY') AS fecha_cita,
       TO_CHAR(c.hora_cita, 'HH12:MI AM') AS hora_cita,
       TO_CHAR(c.fecha_confirmacion, 'DD/MM/YYYY') AS fecha_confirmacion,
       u.nombre || ' ' || u.apellido AS medico_nombre,
       e.nombre_especialidad AS especialidad
     ${DESDE_CITAS}
     WHERE c.numero_seguimiento = $1`,
    [numero_seguimiento]
  );
  return result.rows[0] || null;
};

export const getCitas = async ({ paciente, medico, especialidad } = {}) => {
  const filtros = [
    ["p.nombre || ' ' || p.apellido", paciente],
    ["u.nombre || ' ' || u.apellido", medico],
    ["e.nombre_especialidad", especialidad],
  ].filter(([, valor]) => typeof valor === "string" && valor);

  const where = filtros
    .map(([columna], i) => `${columna} ILIKE $${i + 1}`)
    .join(" AND ");

  const result = await db.query(
    `SELECT ${CAMPOS_CITA} ${DESDE_CITAS}
     ${where && `WHERE ${where}`}
     ORDER BY c.fecha_cita DESC NULLS LAST, c.hora_cita ASC`,
    filtros.map(([, valor]) => `%${valor}%`)
  );
  return result.rows;
};

export const obtenerCitasPorMedico = async (id_medico) => {
  const result = await db.query(
    `SELECT ${CAMPOS_CITA} ${DESDE_CITAS}
     WHERE c.id_medico = $1 AND c.estado IN ('confirmada', 'atendida')
     ORDER BY c.fecha_cita ASC, c.hora_cita ASC`,
    [id_medico]
  );
  return result.rows;
};

// El paciente solo puede cancelar mientras la cita está pendiente. La condición
// va en el UPDATE para que no compita con una confirmación simultánea.
export const cancelarCita = async (numero_seguimiento, cancelado_por) => {
  const cancelables =
    cancelado_por === "paciente" ? ["pendiente"] : ["pendiente", "confirmada"];

  const result = await db.query(
    `UPDATE citas SET estado = 'cancelada', cancelado_por = $2
     WHERE numero_seguimiento = $1 AND estado = ANY($3)
     RETURNING numero_seguimiento, estado AS estado_cita, cancelado_por`,
    [numero_seguimiento, cancelado_por, cancelables]
  );
  if (result.rows[0]) return result.rows[0];

  if (!(await getDetalleCitaPorSeguimiento(numero_seguimiento))) {
    throw new AppError(404, "Cita no encontrada.");
  }
  throw new AppError(409, "La cita ya no se puede cancelar.");
};

const asignarHorario = async (id_cita, estadoActual, fecha_cita, hora_cita) => {
  const cita = await getCitaExistente(id_cita);
  await validarHorario(cita.id_medico, fecha_cita, hora_cita);

  const result = await db.query(
    `UPDATE citas
     SET estado = 'confirmada', fecha_cita = $2, hora_cita = $3,
         fecha_confirmacion = $4
     WHERE id_cita = $1 AND estado = $5
     RETURNING id_cita`,
    [id_cita, fecha_cita, hora_cita, ahoraEnClinica().fecha, estadoActual]
  );
  if (!result.rows[0]) {
    throw new AppError(409, `La cita no está ${estadoActual}.`);
  }
  return getCitaPorId(id_cita);
};

export const confirmarCita = (id_cita, fecha_cita, hora_cita) =>
  asignarHorario(id_cita, "pendiente", fecha_cita, hora_cita);

export const reprogramarCita = (id_cita, fecha_cita, hora_cita) =>
  asignarHorario(id_cita, "confirmada", fecha_cita, hora_cita);

export const marcarAtendida = async (id_cita, id_medico) => {
  const result = await db.query(
    `UPDATE citas SET estado = 'atendida'
     WHERE id_cita = $1 AND id_medico = $2 AND estado = 'confirmada'
     RETURNING id_cita`,
    [id_cita, id_medico]
  );
  if (!result.rows[0]) {
    throw new AppError(404, "No tiene una cita confirmada con ese identificador.");
  }
  return getCitaPorId(id_cita);
};
