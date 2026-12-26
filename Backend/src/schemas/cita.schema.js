import { z } from "zod";
import { fecha, hora, id } from "./comun.schema.js";

const tipo_cita = z.enum(["nueva", "control"], "El tipo de cita no es válido");
const params = z.object({ id });

// El paciente no elige fecha ni hora: las asigna recepción al confirmar.
export const solicitarCitaSchema = z.object({
  body: z.object({
    id_medico: id,
    tipo_cita,
    preferencia_turno: z.enum(["AM", "PM"], "El turno no es válido"),
  }),
});

export const createCitaSchema = z.object({
  body: z.object({
    id_paciente: id,
    id_medico: id,
    tipo_cita,
    fecha_cita: fecha,
    hora_cita: hora,
  }),
});

export const horarioCitaSchema = z.object({
  params,
  body: z.object({ fecha_cita: fecha, hora_cita: hora }),
});

export const estadoCitaSchema = z.object({
  params,
  body: z.object({
    estado: z.literal("atendida", "Solo se puede marcar la cita como atendida"),
  }),
});
