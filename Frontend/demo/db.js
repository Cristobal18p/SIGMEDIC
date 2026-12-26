import { PGlite } from "@electric-sql/pglite";
import urlDatos from "comprimido:pglite.data";
import urlWasm from "comprimido:pglite.wasm";
import esquema from "../../Database/schema.sql?raw";
import datos from "../../Database/seed.sql?raw";

// Las columnas DATE se devuelven como texto, igual que en el backend
const TIPO_DATE = 1082;

const descargar = async (url) => {
  const { body, ok, status } = await fetch(url);
  if (!ok) throw new Error(`No se pudo descargar la demo (${status})`);
  return new Response(body.pipeThrough(new DecompressionStream("gzip")));
};

const iniciar = async () => {
  const [wasm, archivos] = await Promise.all([
    descargar(urlWasm).then((res) => res.arrayBuffer()),
    descargar(urlDatos).then((res) => res.blob()),
  ]);
  const db = await PGlite.create("memory://", {
    pgliteWasmModule: await WebAssembly.compile(wasm),
    fsBundle: archivos,
    parsers: { [TIPO_DATE]: (valor) => valor },
  });
  await db.exec(esquema);
  await db.exec(datos);
  return db;
};

// Empieza a prepararse al abrir la página; las consultas esperan a que termine
const lista = iniciar();

export default {
  query: async (sql, params) => (await lista).query(sql, params),
  transaction: async (fn) => (await lista).transaction(fn),
};
