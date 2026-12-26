import { z } from "zod";
import { emailOpcional, id, texto, textoOpcional } from "./comun.schema.js";

const contrasena = z
  .string("La contraseña es obligatoria")
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .max(72, "La contraseña debe tener como máximo 72 caracteres");

const usuario = {
  nombre_usuario: texto("Usuario", 3, 50),
  nombre: texto("Nombre"),
  apellido: texto("Apellido"),
  rol: z.enum(["admin", "gerente", "recepcionista", "medico"], "El rol no es válido"),
  estado: z.enum(["activo", "inactivo", "bloqueado"], "El estado no es válido"),
};

const medico = {
  id_especialidad: id,
  email_contacto: emailOpcional,
  telefono_contacto: textoOpcional("Teléfono", 30),
};

export const createUsuarioSchema = z.object({
  body: z.object({ ...usuario, contrasena }),
});
export const updateUsuarioSchema = z.object({
  params: z.object({ id }),
  body: z.object({ ...usuario, contrasena: contrasena.optional() }),
});
export const createMedicoSchema = z.object({
  body: z.object({ id_usuario: id, ...medico }),
});
export const updateMedicoSchema = z.object({
  params: z.object({ id }),
  body: z.object(medico),
});
