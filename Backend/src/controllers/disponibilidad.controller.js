import * as DisponibilidadModel from "../models/disponibilidad.model.js";
import { AppError } from "../utils/errores.js";

const exigir = (disponibilidad) => {
  if (!disponibilidad) throw new AppError(404, "Disponibilidad no encontrada.");
  return disponibilidad;
};

export const getDisponibilidad = async (req, res) => {
  res.json(await DisponibilidadModel.findAllDisponibilidad());
};

export const getDisponibilidadById = async (req, res) => {
  res.json(exigir(await DisponibilidadModel.findDisponibilidadById(req.params.id)));
};

export const getDisponibilidadByMedico = async (req, res) => {
  res.json(await DisponibilidadModel.findDisponibilidadByMedico(req.params.id));
};

export const createDisponibilidad = async (req, res) => {
  res.status(201).json(await DisponibilidadModel.createDisponibilidad(req.body));
};

export const updateDisponibilidad = async (req, res) => {
  res.json(
    exigir(await DisponibilidadModel.updateDisponibilidad(req.params.id, req.body))
  );
};

export const deleteDisponibilidad = async (req, res) => {
  exigir(await DisponibilidadModel.deleteDisponibilidad(req.params.id));
  res.json({ message: "Disponibilidad eliminada correctamente" });
};
