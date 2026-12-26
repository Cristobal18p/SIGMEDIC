import { z } from "zod";

export const id = z.coerce
  .number("El identificador no es válido")
  .int("El identificador no es válido")
  .positive("El identificador no es válido")
  .max(2147483647, "El identificador no es válido");

export const fecha = z.iso.date("La fecha debe tener el formato AAAA-MM-DD");

export const hora = z
  .string("La hora es obligatoria")
  .regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "La hora no es válida")
  .transform((h) => h.slice(0, 5));

export const texto = (nombre, min = 1, max = 100) =>
  z
    .string(`${nombre}: campo obligatorio`)
    .trim()
    .min(min, `${nombre}: mínimo ${min} caracteres`)
    .max(max, `${nombre}: máximo ${max} caracteres`);

export const textoOpcional = (nombre, max = 100) =>
  z
    .string()
    .trim()
    .max(max, `${nombre}: máximo ${max} caracteres`)
    .nullish()
    .transform((v) => v || null);

export const emailOpcional = z
  .union([z.literal(""), z.email("El correo electrónico no es válido")])
  .nullish()
  .transform((v) => v || null);

export const conId = z.object({ params: z.object({ id }) });
