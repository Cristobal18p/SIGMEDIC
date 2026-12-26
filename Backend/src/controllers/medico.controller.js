import * as MedicoModel from "../models/medico.model.js";
import { AppError } from "../utils/errores.js";

export const getMedicos = async (req, res) => {
  res.json(await MedicoModel.findAllMedicos());
};

export const getMedicosDetalle = async (req, res) => {
  res.json(await MedicoModel.findAllMedicosDetalle());
};

export const getDisponibilidadPorMedico = async (req, res) => {
  res.json(await MedicoModel.getDisponibilidadPorMedico(req.params.id));
};

export const createMedico = async (req, res) => {
  res.status(201).json(await MedicoModel.createMedico(req.body));
};

export const updateMedico = async (req, res) => {
  const medico = await MedicoModel.updateMedico(req.params.id, req.body);
  if (!medico) throw new AppError(404, "Médico no encontrado.");
  res.json(medico);
};
