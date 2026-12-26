-- Esquema de SIGMEDIC. Se ejecuta conectado a la base de datos de la aplicación.
-- Lo aplica el backend: automáticamente en la base embebida, o con
-- `npm run db:init` en un PostgreSQL externo.

CREATE TABLE usuario_sistema (
    id_usuario INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre_usuario VARCHAR NOT NULL UNIQUE,
    nombre VARCHAR NOT NULL,
    apellido VARCHAR NOT NULL,
    password_hash VARCHAR NOT NULL,
    rol VARCHAR NOT NULL CHECK (rol IN ('admin', 'gerente', 'recepcionista', 'medico')),
    estado VARCHAR NOT NULL CHECK (estado IN ('activo', 'inactivo', 'bloqueado'))
);

CREATE TABLE pacientes (
    id_paciente INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre VARCHAR NOT NULL,
    apellido VARCHAR NOT NULL,
    cedula VARCHAR UNIQUE NOT NULL,
    telefono VARCHAR,
    email VARCHAR,
    fecha_nacimiento DATE NOT NULL,
    fecha_registro DATE DEFAULT CURRENT_DATE,
    estado VARCHAR CHECK (estado IN ('activo', 'inactivo')) DEFAULT 'activo'
);

CREATE TABLE especialidades (
    id_especialidad INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre_especialidad VARCHAR NOT NULL UNIQUE
);

-- Las relaciones con datos clínicos usan RESTRICT: para retirar a una persona
-- se cambia su estado, no se borra su historia.
CREATE TABLE medicos (
    id_medico INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_usuario INTEGER NOT NULL UNIQUE REFERENCES usuario_sistema(id_usuario) ON DELETE RESTRICT,
    id_especialidad INTEGER NOT NULL REFERENCES especialidades(id_especialidad) ON DELETE RESTRICT,
    email_contacto VARCHAR,
    telefono_contacto VARCHAR
);

CREATE TABLE disponibilidad_medicos (
    id_disponibilidad INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_medico INTEGER NOT NULL REFERENCES medicos(id_medico) ON DELETE CASCADE,
    dia_semana VARCHAR NOT NULL CHECK (dia_semana IN ('Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo')),
    hora_inicio TIME NOT NULL,
    hora_fin TIME NOT NULL,
    CHECK (hora_inicio < hora_fin)
);

CREATE TABLE citas (
    id_cita INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    numero_seguimiento VARCHAR NOT NULL UNIQUE,
    id_paciente INTEGER NOT NULL REFERENCES pacientes(id_paciente) ON DELETE RESTRICT,
    id_medico INTEGER NOT NULL REFERENCES medicos(id_medico) ON DELETE RESTRICT,
    fecha_cita DATE,
    hora_cita TIME,
    preferencia_turno VARCHAR CHECK (preferencia_turno IN ('AM', 'PM')),
    tipo_cita VARCHAR NOT NULL CHECK (tipo_cita IN ('nueva', 'control')),
    estado VARCHAR NOT NULL CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'atendida')) DEFAULT 'pendiente',
    fecha_solicitud DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_confirmacion DATE,
    tipo_solicitud VARCHAR CHECK (tipo_solicitud IN ('web', 'presencial')),
    creado_por VARCHAR CHECK (creado_por IN ('paciente', 'recepcion')),
    cancelado_por VARCHAR CHECK (cancelado_por IN ('paciente', 'recepcion')),
    CHECK (
        estado NOT IN ('confirmada', 'atendida')
        OR (fecha_cita IS NOT NULL AND hora_cita IS NOT NULL)
    )
);

-- Impide la doble reserva incluso con peticiones simultáneas. Al ser parcial,
-- cancelar una cita libera su horario.
CREATE UNIQUE INDEX citas_medico_horario_unico
    ON citas (id_medico, fecha_cita, hora_cita)
    WHERE estado IN ('confirmada', 'atendida');

CREATE INDEX citas_paciente_idx ON citas (id_paciente);

CREATE TABLE historial_consulta (
    id_consulta INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    id_cita INTEGER NOT NULL UNIQUE REFERENCES citas(id_cita) ON DELETE RESTRICT,
    sintomas TEXT NOT NULL,
    diagnostico TEXT NOT NULL,
    tratamiento TEXT NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
