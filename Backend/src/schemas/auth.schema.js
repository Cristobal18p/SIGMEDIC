import { z } from "zod";
import { texto } from "./comun.schema.js";

export const loginSchema = z.object({
  body: z.object({
    nombre_usuario: texto("Usuario"),
    contrasena: z.string("Contraseña: campo obligatorio").min(1).max(72),
  }),
});
