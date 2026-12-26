// Prepara un PostgreSQL externo.
//   npm run db:init            -> tablas + administrador (ADMIN_USUARIO / ADMIN_PASSWORD)
//   npm run db:init:demo -> tablas + datos ficticios de demostración
import bcrypt from "bcrypt";
import db, {
  cargarDatosDemo,
  crearEsquema,
  existeEsquema,
} from "../src/config/db.js";
import { env } from "../src/config/env.js";

const demo = process.argv.includes("--con-datos-demo");
const { ADMIN_USUARIO = "admin", ADMIN_PASSWORD } = process.env;

try {
  if (env.modoDemo) {
    console.log(
      "No hay PostgreSQL configurado en Backend/.env. El modo demo no necesita este paso."
    );
  } else if (await existeEsquema()) {
    console.log("La base de datos ya tiene tablas; no se modificó nada.");
  } else if (!demo && (!ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8)) {
    throw new Error("Defina ADMIN_PASSWORD (mínimo 8 caracteres) o use `npm run db:init:demo`");
  } else {
    await crearEsquema();
    if (demo) {
      await cargarDatosDemo();
    } else {
      // La interfaz aún no permite crear especialidades: ampliar aquí o por SQL
      await db.query(
        `INSERT INTO especialidades (nombre_especialidad)
         VALUES ('Medicina General'), ('Pediatría'), ('Dermatología'), ('Cardiología')`
      );
      await db.query(
        `INSERT INTO usuario_sistema
           (nombre_usuario, nombre, apellido, password_hash, rol, estado)
         VALUES ($1, 'Administrador', 'Principal', $2, 'admin', 'activo')`,
        [ADMIN_USUARIO, await bcrypt.hash(ADMIN_PASSWORD, 10)]
      );
    }
    console.log("Base de datos inicializada.");
  }
} catch (err) {
  console.error("No se pudo inicializar:", err.code || err.message);
  process.exitCode = 1;
} finally {
  await db.close();
}
