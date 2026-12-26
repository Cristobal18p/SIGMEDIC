import express from "express";
import { permitirRoles, verifyToken } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { conId } from "../schemas/comun.schema.js";
import { createMedicoSchema, updateMedicoSchema } from "../schemas/usuario.schema.js";
import {
  getMedicos,
  getDisponibilidadPorMedico,
  createMedico,
  updateMedico,
  getMedicosDetalle,
} from "../controllers/medico.controller.js";

const router = express.Router();
const admin = permitirRoles("admin");

// Público: el portal necesita la lista para solicitar citas
router.get("/", getMedicos);

router.use(verifyToken);
router.get("/detalle", admin, getMedicosDetalle);
router.get("/:id/disponibilidad", validate(conId), getDisponibilidadPorMedico);
router.post("/", admin, validate(createMedicoSchema), createMedico);
router.put("/:id", admin, validate(updateMedicoSchema), updateMedico);

export default router;
