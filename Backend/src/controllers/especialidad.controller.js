import { findAllEspecialidades } from "../models/especialidad.model.js";

export const getEspecialidades = async (req, res) => {
  res.json(await findAllEspecialidades());
};
