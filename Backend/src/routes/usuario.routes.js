import express from "express";
import { permitirRoles, verifyToken } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { conId } from "../schemas/comun.schema.js";
import { createUsuarioSchema, updateUsuarioSchema } from "../schemas/usuario.schema.js";
import {
  getUsuarios,
  getUsuario,
  createUsuario,
  updateUsuario,
  deleteUsuario,
} from "../controllers/usuario.controller.js";

const router = express.Router();
router.use(verifyToken, permitirRoles("admin"));

router.get("/", getUsuarios);
router.get("/:id", validate(conId), getUsuario);
router.post("/", validate(createUsuarioSchema), createUsuario);
router.put("/:id", validate(updateUsuarioSchema), updateUsuario);
router.delete("/:id", validate(conId), deleteUsuario);

export default router;
