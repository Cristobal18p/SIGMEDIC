import * as HistorialModel from "../models/historial.model.js";
import { AppError } from "../utils/errores.js";

const exigir = (historial) => {
  if (!historial) throw new AppError(404, "Historial no encontrado.");
  return historial;
};

export const getHistoriales = async (req, res) => {
  res.json(await HistorialModel.getHistorialPorMedico(req.usuario.id_medico));
};

export const getHistorial = async (req, res) => {
  const { id_medico } = req.usuario;
  res.json(exigir(await HistorialModel.getHistorialById(req.params.id, id_medico)));
};

export const createHistorial = async (req, res) => {
  const { id_medico } = req.usuario;
  res.status(201).json(await HistorialModel.createHistorial(id_medico, req.body));
};

export const updateHistorial = async (req, res) => {
  const { id_medico } = req.usuario;
  res.json(
    exigir(await HistorialModel.updateHistorial(req.params.id, id_medico, req.body))
  );
};
