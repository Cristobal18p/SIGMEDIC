import rateLimit, { ipKeyGenerator } from "express-rate-limit";

const comun = {
  windowMs: 15 * 60 * 1000,
  standardHeaders: true,
  legacyHeaders: false,
};

export const limiteGlobal = rateLimit({
  ...comun,
  limit: 1000,
  message: { message: "Demasiadas peticiones. Intente de nuevo en 15 minutos." },
});

// Solo cuentan los intentos fallidos, y por usuario: el personal que comparte
// la conexión de la clínica no se bloquea entre sí.
export const limiteLogin = rateLimit({
  ...comun,
  limit: 5,
  skipSuccessfulRequests: true,
  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip)}|${String(req.body?.nombre_usuario).toLowerCase()}`,
  message: {
    message: "Demasiados intentos fallidos. Intente de nuevo en 15 minutos.",
  },
});

// Endpoints públicos con los que alguien podría intentar adivinar datos
export const limiteConsultaPublica = rateLimit({
  ...comun,
  limit: 20,
  skipSuccessfulRequests: true,
  message: { message: "Demasiados intentos. Intente de nuevo en 15 minutos." },
});
