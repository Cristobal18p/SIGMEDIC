import { z } from "zod";
import { hora, id } from "./comun.schema.js";

const DIAS = {
  lunes: "Lunes",
  martes: "Martes",
  miercoles: "Miércoles",
  jueves: "Jueves",
  viernes: "Viernes",
  sabado: "Sábado",
  domingo: "Domingo",
};

// Acepta "miercoles", "Miércoles", etc. y lo guarda como lo exige la tabla
const dia_semana = z
  .string("El día es obligatorio")
  .transform(
    (dia) => DIAS[dia.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")]
  )
  .refine(Boolean, "El día no es válido");

const horario = { dia_semana, hora_inicio: hora, hora_fin: hora };
const enOrden = (d) => d.hora_inicio < d.hora_fin;
const mensaje = "La hora de fin debe ser posterior a la de inicio";

export const createDisponibilidadSchema = z.object({
  body: z.object({ id_medico: id, ...horario }).refine(enOrden, mensaje),
});
export const updateDisponibilidadSchema = z.object({
  params: z.object({ id }),
  body: z.object(horario).refine(enOrden, mensaje),
});
