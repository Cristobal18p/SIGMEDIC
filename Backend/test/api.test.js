// Pruebas de integración de la API contra PostgreSQL embebido en memoria.
process.env.MODO_DEMO ??= "true";
process.env.JWT_SECRET ??= "secreto-solo-para-pruebas-automatizadas";

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { after, before, test } from "node:test";
import jwt from "jsonwebtoken";

const { default: app } = await import("../src/app.js");
const { default: db } = await import("../src/config/db.js");

let servidor;
let base;
const sesiones = {};

const api = async (metodo, ruta, { body, cookie } = {}) => {
  const res = await fetch(`${base}${ruta}`, {
    method: metodo,
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(cookie && { Cookie: cookie }),
    },
    body: body && JSON.stringify(body),
  });
  return {
    status: res.status,
    body: await res.json(),
    cookie: res.headers.get("set-cookie")?.split(";")[0],
  };
};

const login = (nombre_usuario, contrasena = "Demo2026!") =>
  api("POST", "/auth/login", { body: { nombre_usuario, contrasena } });

const ALBA = { cedula: "8-000-001", fecha_nacimiento: "1995-03-12" };
const MEDICO = 1; // atiende todos los días de 08:00 a 16:00
const MEDICO_2 = 2;

const enDias = (dias) =>
  new Date(Date.now() + dias * 86_400_000).toISOString().slice(0, 10);

const cita = (extra = {}) => ({
  id_paciente: 1,
  id_medico: MEDICO,
  tipo_cita: "nueva",
  fecha_cita: enDias(10),
  hora_cita: "08:00",
  ...extra,
});

const solicitarPorWeb = async () => {
  const { cookie } = await api("POST", "/pacientes/validar", { body: ALBA });
  const res = await api("POST", "/citas/web", {
    cookie,
    body: { id_medico: MEDICO, tipo_cita: "nueva", preferencia_turno: "AM" },
  });
  assert.equal(res.status, 201);
  return res.body.numero_seguimiento;
};

const buscar = async (numero) => {
  const { body } = await api("GET", "/citas", { cookie: sesiones.recepcion });
  return body.find((c) => c.numero_seguimiento === numero);
};

before(async () => {
  servidor = app.listen(0);
  await new Promise((ok) => servidor.once("listening", ok));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
  for (const usuario of ["admin", "gerente", "recepcion", "medico", "medico2"]) {
    const res = await login(usuario);
    assert.equal(res.status, 200, usuario);
    sesiones[usuario] = res.cookie;
  }
});

after(async () => {
  servidor.closeAllConnections();
  servidor.close();
  await db.close();
});

test("flujo completo: solicitud web, confirmación, atención e historial", async () => {
  const numero = await solicitarPorWeb();
  const pendiente = await buscar(numero);
  assert.equal(pendiente.estado_cita, "pendiente");

  const horario = { fecha_cita: enDias(5), hora_cita: "09:00" };
  const confirmada = await api("PUT", `/citas/${pendiente.id_cita}/confirmar`, {
    cookie: sesiones.recepcion,
    body: horario,
  });
  assert.equal(confirmada.status, 200);
  assert.equal(confirmada.body.fecha_cita, horario.fecha_cita);
  assert.equal(confirmada.body.hora_cita, horario.hora_cita);

  const consulta = { sintomas: "Tos", diagnostico: "Gripe", tratamiento: "Reposo" };
  const historial = await api("POST", "/historial", {
    cookie: sesiones.medico,
    body: { id_cita: pendiente.id_cita, ...consulta },
  });
  assert.equal(historial.status, 201);

  const seguimiento = await api("GET", `/citas/seguimiento/${numero}`);
  assert.equal(seguimiento.body.estado_cita, "atendida");

  const repetido = await api("POST", "/historial", {
    cookie: sesiones.medico,
    body: { id_cita: pendiente.id_cita, ...consulta },
  });
  assert.equal(repetido.status, 409);
});

test("no permite dos citas simultáneas con el mismo médico y horario", async () => {
  const respuestas = await Promise.all(
    [1, 2, 3].map((id_paciente) =>
      api("POST", "/citas", { cookie: sesiones.recepcion, body: cita({ id_paciente }) })
    )
  );
  assert.deepEqual(respuestas.map((r) => r.status).sort(), [201, 409, 409]);

  // Cancelar libera el horario
  const { numero_seguimiento } = respuestas.find((r) => r.status === 201).body;
  await api("PUT", `/citas/${numero_seguimiento}/cancelar`, { cookie: sesiones.recepcion });
  const otra = await api("POST", "/citas", { cookie: sesiones.recepcion, body: cita() });
  assert.equal(otra.status, 201);
});

test("rechaza horarios pasados o fuera de la agenda del médico", async () => {
  const casos = [
    [{ fecha_cita: enDias(-3) }, 400],
    [{ fecha_cita: "2026-02-31" }, 400],
    [{ hora_cita: "20:00" }, 409],
    [{ hora_cita: "09:30" }, 409],
  ];
  for (const [extra, esperado] of casos) {
    const res = await api("POST", "/citas", {
      cookie: sesiones.recepcion,
      body: cita(extra),
    });
    assert.equal(res.status, esperado, JSON.stringify(extra));
  }
});

test("reprograma una cita confirmada y respeta los horarios ocupados", async () => {
  const crear = async (hora_cita) =>
    (
      await api("POST", "/citas", {
        cookie: sesiones.recepcion,
        body: cita({ fecha_cita: enDias(12), hora_cita }),
      })
    ).body;
  const a = await crear("08:00");
  await crear("09:00");
  const mover = (hora_cita) =>
    api("PUT", `/citas/${a.id_cita}/reprogramar`, {
      cookie: sesiones.recepcion,
      body: { fecha_cita: enDias(12), hora_cita },
    });
  assert.equal((await mover("09:00")).status, 409);
  assert.equal((await mover("10:00")).body.hora_cita, "10:00");
});

test("cada rol accede solo a lo que le corresponde", async () => {
  const casos = [
    ["GET", "/usuarios", ["admin"]],
    ["GET", "/pacientes", ["admin", "recepcion"]],
    ["GET", "/pacientes/8-000-001", ["admin", "recepcion"]],
    ["GET", "/citas", ["admin", "gerente", "recepcion"]],
    ["GET", "/historial", ["medico"]],
    ["GET", "/medicos/detalle", ["admin"]],
  ];
  for (const [metodo, ruta, permitidos] of casos) {
    assert.equal((await api(metodo, ruta)).status, 401, `${ruta} sin sesión`);
    for (const rol of ["admin", "gerente", "recepcion", "medico"]) {
      const { status } = await api(metodo, ruta, { cookie: sesiones[rol] });
      assert.equal(status, permitidos.includes(rol) ? 200 : 403, `${rol} ${ruta}`);
    }
  }
  const crearAdmin = await api("POST", "/usuarios", {
    cookie: sesiones.recepcion,
    body: {
      nombre_usuario: "intruso",
      nombre: "I",
      apellido: "I",
      contrasena: "12345678",
      rol: "admin",
      estado: "activo",
    },
  });
  assert.equal(crearAdmin.status, 403);
  assert.equal((await api("POST", "/citas", { body: cita() })).status, 401);
});

test("un médico no ve ni modifica las citas de otro", async () => {
  const ajeno = sesiones.medico2;
  const deHoy = await buscar("SEG-DEMO-HOY");
  const historial = await api("GET", "/historial", { cookie: ajeno });
  assert.ok(historial.body.length > 0);

  const propias = await api("GET", `/citas/medico/${MEDICO_2}`, { cookie: ajeno });
  assert.equal(propias.status, 200);
  assert.ok(propias.body.citas.every((c) => c.id_medico === MEDICO_2));

  const idsPropios = propias.body.citas.map((c) => c.id_cita);
  assert.ok(historial.body.every((h) => idsPropios.includes(h.id_cita)));

  const otras = await api("GET", `/citas/medico/${MEDICO}`, { cookie: ajeno });
  assert.equal(otras.status, 403);
  const atender = await api("PUT", `/citas/${deHoy.id_cita}/estado`, {
    cookie: ajeno,
    body: { estado: "atendida" },
  });
  assert.equal(atender.status, 404);
  const [consulta] = (await api("GET", "/historial", { cookie: sesiones.medico })).body;
  const editar = await api("PUT", `/historial/${consulta.id_consulta}`, {
    cookie: ajeno,
    body: { diagnostico: "alterado" },
  });
  assert.equal(editar.status, 404);
});

test("el seguimiento público no expone datos personales", async () => {
  const numero = await solicitarPorWeb();
  assert.match(numero, /^SEG-\d{4}-[A-Z2-9]{8}$/);
  const { body } = await api("GET", `/citas/seguimiento/${numero}`);
  assert.doesNotMatch(JSON.stringify(body), /Alba|Inventada|@|id_/);
});

test("el paciente solo cancela citas pendientes", async () => {
  const numero = await solicitarPorWeb();
  const cancelar = (n) => api("PUT", `/citas/seguimiento/${n}/cancelar`);
  assert.equal((await cancelar(numero)).body.estado_cita, "cancelada");
  assert.equal((await cancelar(numero)).status, 409);
  assert.equal((await cancelar("SEG-DEMO-MANANA")).status, 409);
});

test("la sesión del portal no sirve como sesión del personal", async () => {
  const { cookie } = await api("POST", "/pacientes/validar", { body: ALBA });
  const token = cookie.split("=")[1];
  const res = await api("GET", "/pacientes", { cookie: `token=${token}` });
  assert.equal(res.status, 401);

  const falso = jwt.sign({ id_usuario: 1 }, "super_secreto_desarrollo");
  const forjado = await api("GET", "/usuarios", { cookie: `token=${falso}` });
  assert.equal(forjado.status, 401);
});

test("bloquear una cuenta corta su sesión e impide un nuevo ingreso", async () => {
  const datos = {
    nombre_usuario: "temporal",
    nombre: "Ana",
    apellido: "Paz",
    rol: "gerente",
    estado: "activo",
  };
  const creado = await api("POST", "/usuarios", {
    cookie: sesiones.admin,
    body: { ...datos, contrasena: "Temporal1" },
  });
  assert.equal(creado.status, 201);
  assert.ok(!("password_hash" in creado.body.usuario));

  const { cookie } = await login("temporal", "Temporal1");
  assert.equal((await api("GET", "/citas", { cookie })).status, 200);

  const editado = await api("PUT", `/usuarios/${creado.body.usuario.id_usuario}`, {
    cookie: sesiones.admin,
    body: { ...datos, estado: "bloqueado" },
  });
  assert.equal(editado.status, 200);
  assert.equal((await api("GET", "/citas", { cookie })).status, 401);
  assert.equal((await login("temporal", "Temporal1")).status, 403);
});

test("registra pacientes y responde 400/409 ante datos inválidos o repetidos", async () => {
  const paciente = {
    nombre: "Luz",
    apellido: "Rey",
    cedula: "e-8-12345",
    fecha_nacimiento: "1991-01-01",
    telefono: "",
    email: "",
  };
  const enviar = (body) => api("POST", "/pacientes", { cookie: sesiones.recepcion, body });
  const creado = await enviar(paciente);
  assert.equal(creado.status, 201);
  assert.equal(creado.body.cedula, "E-8-12345");
  assert.equal(creado.body.fecha_nacimiento, "1991-01-01");
  assert.equal((await enviar(paciente)).status, 409);

  const invalido = await enviar({ ...paciente, cedula: "123", email: "x" });
  assert.equal(invalido.status, 400);
  assert.equal(invalido.body.details.length, 2);
});

test("gestiona la disponibilidad, con o sin tildes en el día", async () => {
  const crear = (extra) =>
    api("POST", "/disponibilidad", {
      cookie: sesiones.gerente,
      body: {
        id_medico: MEDICO_2,
        dia_semana: "miercoles",
        hora_inicio: "08:00",
        hora_fin: "12:00",
        ...extra,
      },
    });
  const creada = await crear();
  assert.equal(creada.status, 201);
  assert.equal(creada.body.dia_semana, "Miércoles");
  assert.equal((await crear({ hora_inicio: "11:00", hora_fin: "13:00" })).status, 409);
  assert.equal((await crear({ hora_inicio: "15:00", hora_fin: "14:00" })).status, 400);
});

test("el modo demo ignora el PostgreSQL configurado; sin él, el arranque se detiene", () => {
  const ejecutar = (codigo, ...args) =>
    spawnSync(process.execPath, ["--input-type=module", "-e", codigo, "--", ...args], {
      cwd: new URL("..", import.meta.url),
      env: { ...process.env, DATABASE_URL: "postgres://x:x@127.0.0.1:1/x", MODO_DEMO: "" },
      encoding: "utf8",
    });
  const demo = ejecutar(
    `const { env } = await import("./src/config/env.js"); console.log(env.modoDemo)`,
    "--demo"
  );
  assert.equal(demo.stdout.trim(), "true");

  const sinConexion = ejecutar(`await import("./src/index.js")`);
  assert.equal(sinConexion.status, 1);
  assert.match(sinConexion.stderr, /ECONNREFUSED.*npm run demo/s);
});

test("la demo tiene contenido en cada pantalla y respeta la agenda", async () => {
  const { body: citas } = await api("GET", "/citas", { cookie: sesiones.gerente });
  for (const estado of ["pendiente", "confirmada", "atendida", "cancelada"]) {
    assert.ok(citas.filter((c) => c.estado_cita === estado).length >= 3, estado);
  }
  const { rows } = await db.query(
    `SELECT count(*)::int AS fuera FROM citas c
     WHERE c.numero_seguimiento LIKE 'SEG-DEMO-%' AND c.hora_cita IS NOT NULL
       AND NOT EXISTS (
         SELECT 1 FROM disponibilidad_medicos d
         WHERE d.id_medico = c.id_medico
           AND c.hora_cita >= d.hora_inicio AND c.hora_cita < d.hora_fin
           AND d.dia_semana = (ARRAY['Domingo','Lunes','Martes','Miércoles',
             'Jueves','Viernes','Sábado'])[EXTRACT(DOW FROM c.fecha_cita)::int + 1])`
  );
  assert.equal(rows[0].fuera, 0);
});

test("limita los intentos fallidos de ingreso", async () => {
  for (let i = 0; i < 5; i++) {
    assert.equal((await login("medico3", "incorrecta")).status, 401);
  }
  assert.equal((await login("medico3")).status, 429);
  assert.equal((await login("recepcion")).status, 200);
});
