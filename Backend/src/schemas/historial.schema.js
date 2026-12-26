import { z } from "zod";
import { id, texto } from "./comun.schema.js";

const consulta = {
  sintomas: texto("Síntomas", 1, 5000),
  diagnostico: texto("Diagnóstico", 1, 5000),
  tratamiento: texto("Tratamiento", 1, 5000),
};

export const createHistorialSchema = z.object({
  body: z.object({ id_cita: id, ...consulta }),
});
export const updateHistorialSchema = z.object({
  params: z.object({ id }),
  body: z.object(consulta).partial(),
});
