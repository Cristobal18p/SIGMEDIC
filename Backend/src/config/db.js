import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";
import { env } from "./env.js";

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const leerSql = (archivo) =>
  fs.readFileSync(path.join(raiz, "Database", archivo), "utf8");

// Las columnas DATE se devuelven como texto "YYYY-MM-DD" para que la zona
// horaria del servidor no pueda desplazar el día.
const TIPO_DATE = 1082;
const comoTexto = (valor) => valor;

const crearPostgres = () => {
  pg.types.setTypeParser(TIPO_DATE, comoTexto);
  const pool = new pg.Pool({
    ...(process.env.DATABASE_URL
      ? { connectionString: process.env.DATABASE_URL }
      : {
          user: process.env.DB_USER,
          host: process.env.DB_HOST,
          database: process.env.DB_NAME,
          password: process.env.DB_PASSWORD,
          port: process.env.DB_PORT,
        }),
    max: 20,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000,
  });
  pool.on("error", (err) => {
    console.error("Error en la conexión a PostgreSQL", err);
  });

  return {
    query: (sql, params) => pool.query(sql, params),
    exec: (sql) => pool.query(sql),
    close: () => pool.end(),
    transaction: async (fn) => {
      const cliente = await pool.connect();
      try {
        await cliente.query("BEGIN");
        const resultado = await fn(cliente);
        await cliente.query("COMMIT");
        return resultado;
      } catch (err) {
        await cliente.query("ROLLBACK");
        throw err;
      } finally {
        cliente.release();
      }
    },
  };
};

// La demo vive en memoria: cada arranque parte de datos limpios y con fechas
// al día, sin conservar lo que hayan escrito los visitantes.
const crearPglite = () =>
  PGlite.create("memory://", { parsers: { [TIPO_DATE]: comoTexto } });

const db = env.modoDemo ? await crearPglite() : crearPostgres();

export const existeEsquema = async () => {
  const { rows } = await db.query(
    "SELECT to_regclass('public.usuario_sistema') IS NOT NULL AS existe"
  );
  return rows[0].existe;
};

// Detiene el arranque con una explicación si la base externa no está lista,
// en lugar de fallar después en cada petición.
export const verificarBaseDeDatos = async () => {
  let existe;
  try {
    existe = await existeEsquema();
  } catch (err) {
    throw new Error(
      `No se pudo conectar a PostgreSQL (${err.code || err.message}). ` +
        "Revise los datos de Backend/.env y que el servidor esté encendido, " +
        "o use `npm run demo` para probar la aplicación sin PostgreSQL."
    );
  }
  if (!existe) {
    throw new Error(
      "La base de datos no tiene tablas. Créelas con " +
        "`npm run db:init` (ver README)."
    );
  }
  const { rows } = await db.query(
    "SELECT to_regclass('public.citas_medico_horario_unico') IS NOT NULL AS vigente"
  );
  if (!rows[0].vigente) {
    throw new Error(
      "La base de datos tiene un esquema anterior, incompatible con esta " +
        "versión. Use una base de datos nueva y ejecute `db:init` (ver README)."
    );
  }
};

export const crearEsquema = () => db.exec(leerSql("schema.sql"));
export const cargarDatosDemo = () => db.exec(leerSql("seed.sql"));

// Un PostgreSQL externo nunca se modifica al arrancar (usar `npm run db:init`).
if (env.modoDemo) {
  await crearEsquema();
  await cargarDatosDemo();
}

export default db;
