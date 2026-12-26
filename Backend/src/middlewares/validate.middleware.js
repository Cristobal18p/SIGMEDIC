import { AppError } from "../utils/errores.js";

// Valida body y params, y los reemplaza por los datos ya convertidos: los
// campos que el esquema no declara se descartan.
export const validate = (schema) => (req, res, next) => {
  const resultado = schema.safeParse({ body: req.body, params: req.params });

  if (!resultado.success) {
    const detalles = resultado.error.issues.map((e) => ({
      path: e.path.join("."),
      message: e.message,
    }));
    throw new AppError(400, detalles[0].message, detalles);
  }

  Object.assign(req, resultado.data);
  next();
};
