import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

const esProduccion = process.env.NODE_ENV === "production";
const SECRETOS_DE_EJEMPLO = ["super_secreto_desarrollo", "cambia_este_valor"];

const obtenerSecretoJwt = () => {
  const secreto = process.env.JWT_SECRET;
  const esInseguro =
    !secreto || secreto.length < 32 || SECRETOS_DE_EJEMPLO.includes(secreto);

  if (!esInseguro) return secreto;
  if (esProduccion) {
    throw new Error(
      "JWT_SECRET debe definirse en producción con al menos 32 caracteres aleatorios"
    );
  }
  // En desarrollo basta un secreto temporal: las sesiones caducan al reiniciar.
  console.warn("JWT_SECRET ausente o inseguro: se usará uno temporal.");
  return crypto.randomBytes(32).toString("hex");
};

// Modo demo: PostgreSQL embebido (PGlite) con datos ficticios. Se activa con
// `npm run demo` o MODO_DEMO=true aunque exista un .env con otra base de datos,
// y también cuando no hay ninguna configurada.
const modoDemo =
  process.argv.includes("--demo") ||
  process.env.MODO_DEMO === "true" ||
  !(process.env.DATABASE_URL || process.env.DB_HOST);

export const env = {
  esProduccion,
  puerto: Number(process.env.PORT) || 3000,
  jwtSecret: obtenerSecretoJwt(),
  zonaHoraria: process.env.ZONA_HORARIA || "America/Panama",
  // Número de proxies delante de la app (necesario para limitar por IP real)
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
  modoDemo,
};
