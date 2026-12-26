import fs from "fs";
import path from "path";
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { PGlite } from "@electric-sql/pglite";

const require = createRequire(import.meta.url);
const rutaPaquete = path.join(
  path.dirname(require.resolve("@electric-sql/pglite")),
  "../package.json"
);
const { version } = JSON.parse(fs.readFileSync(rutaPaquete, "utf8"));

const CARPETA = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../.cache"
);
const ARCHIVO_BASE = path.join(CARPETA, `pglite-${version}.tar.gz`);

// Crear un clúster de PostgreSQL desde cero ocupa unos 700 MB por un momento,
// más de lo que ofrece un hosting gratuito. `npm run demo:preparar` guarda uno
// vacío durante la compilación y el arranque lo reutiliza (menos de 300 MB).
export const guardarBaseVacia = async () => {
  const db = await PGlite.create("memory://");
  const volcado = await db.dumpDataDir("gzip");
  await db.close();
  fs.mkdirSync(CARPETA, { recursive: true });
  fs.writeFileSync(ARCHIVO_BASE, Buffer.from(await volcado.arrayBuffer()));
  return ARCHIVO_BASE;
};

export const crearPgliteEnMemoria = (opciones) =>
  PGlite.create("memory://", {
    ...opciones,
    startParams: [...PGlite.defaultStartParams, "-c", "shared_buffers=16MB"],
    ...(fs.existsSync(ARCHIVO_BASE) && {
      loadDataDir: new Blob([fs.readFileSync(ARCHIVO_BASE)]),
    }),
  });
