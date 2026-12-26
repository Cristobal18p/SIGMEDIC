import { z } from "zod";
import { emailOpcional, fecha, texto, textoOpcional } from "./comun.schema.js";

// Formatos panameños: 8-123-456, E-8-12345, PE-12-345, 8-NT-1-2345
const cedula = z
  .string("La cédula es obligatoria")
  .trim()
  .toUpperCase()
  .max(20, "La cédula no es válida")
  .regex(/^[A-Z0-9]+(-[A-Z0-9]+){2,3}$/, "La cédula debe tener el formato 8-123-456");

export const createPacienteSchema = z.object({
  body: z.object({
    nombre: texto("Nombre", 2),
    apellido: texto("Apellido", 2),
    cedula,
    fecha_nacimiento: fecha,
    telefono: textoOpcional("Teléfono", 30),
    email: emailOpcional,
  }),
});

export const validarPacienteSchema = z.object({
  body: z.object({ cedula, fecha_nacimiento: fecha }),
});

export const cedulaSchema = z.object({ params: z.object({ cedula }) });
