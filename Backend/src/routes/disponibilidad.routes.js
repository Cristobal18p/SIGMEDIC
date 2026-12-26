import express from "express";
import { permitirRoles, verifyToken } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { conId } from "../schemas/comun.schema.js";
import {
  createDisponibilidadSchema,
  updateDisponibilidadSchema,
} from "../schemas/disponibilidad.schema.js";
import {
  getDisponibilidad,
  getDisponibilidadById,
  getDisponibilidadByMedico,
  createDisponibilidad,
  updateDisponibilidad,
  deleteDisponibilidad,
} from "../controllers/disponibilidad.controller.js";

const router = express.Router();
const gestion = permitirRoles("gerente", "admin");
router.use(verifyToken);

router.get("/", getDisponibilidad);
router.get("/:id", validate(conId), getDisponibilidadById);
router.get("/medico/:id", validate(conId), getDisponibilidadByMedico);
router.post("/", gestion, validate(createDisponibilidadSchema), createDisponibilidad);
router.put("/:id", gestion, validate(updateDisponibilidadSchema), updateDisponibilidad);
router.delete("/:id", gestion, validate(conId), deleteDisponibilidad);

export default router;
