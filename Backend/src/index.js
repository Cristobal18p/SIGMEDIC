import app from "./app.js";
import { verificarBaseDeDatos } from "./config/db.js";
import { env } from "./config/env.js";

try {
  await verificarBaseDeDatos();
} catch (err) {
  console.error(`\nNo se pudo iniciar SIGMEDIC.\n${err.message}\n`);
  process.exit(1);
}

app.listen(env.puerto, () => {
  console.log(
    env.modoDemo
      ? "Modo DEMO: base de datos embebida con datos ficticios."
      : "Base de datos: PostgreSQL configurado en Backend/.env."
  );
  console.log(`Servidor corriendo en http://localhost:${env.puerto}`);
});
