-- Datos de demostración: todas las personas, cédulas, contactos y consultas son
-- inventados. La contraseña de todos los usuarios es Demo2026!
-- NO cargar en un sistema con datos reales.

INSERT INTO usuario_sistema (nombre_usuario, nombre, apellido, password_hash, rol, estado)
SELECT v.usuario, v.nombre, v.apellido, '$2b$10$HeC4dtW4iBBBTRR99g5tkuXOO7zH/eMO/kTNoDmj5SOjGhmJuXarC', v.rol, v.estado
FROM (VALUES
    (1, 'admin', 'Andrea', 'Ficticia', 'admin', 'activo'),
    (2, 'gerente', 'Gabriel', 'Ejemplo', 'gerente', 'activo'),
    (3, 'recepcion', 'Rocío', 'Muestra', 'recepcionista', 'activo'),
    (4, 'medico', 'Elena', 'Demostración', 'medico', 'activo'),
    (5, 'medico2', 'Tomás', 'Prueba', 'medico', 'activo'),
    (6, 'medico3', 'Inés', 'Modelo', 'medico', 'activo'),
    (7, 'recepcion2', 'Pablo', 'Simulado', 'recepcionista', 'inactivo')
) AS v (orden, usuario, nombre, apellido, rol, estado)
ORDER BY v.orden;

INSERT INTO especialidades (nombre_especialidad)
VALUES ('Medicina General'), ('Pediatría'), ('Dermatología'), ('Cardiología');

-- El tomo 000 no corresponde a cédulas reales
INSERT INTO pacientes (nombre, apellido, cedula, telefono, email, fecha_nacimiento)
SELECT v.nombre, v.apellido, '8-000-' || LPAD(v.n::text, 3, '0'),
       '6000-' || LPAD(v.n::text, 4, '0'), 'paciente' || v.n || '@example.com',
       v.nacimiento::date
FROM (VALUES
    (1, 'Alba', 'Inventada', '1995-03-12'),
    (2, 'Bruno', 'Imaginario', '1988-07-25'),
    (3, 'Clara', 'Supuesta', '1992-11-05'),
    (4, 'Darío', 'Hipotético', '1980-01-30'),
    (5, 'Emma', 'Ilustrativa', '2017-06-18'),
    (6, 'Fabio', 'Figurado', '1974-09-02'),
    (7, 'Greta', 'Simbólica', '2001-12-21'),
    (8, 'Hugo', 'Aparente', '2019-04-09'),
    (9, 'Irene', 'Novelada', '1966-08-14'),
    (10, 'Julián', 'Fabulado', '1999-02-27'),
    (11, 'Karina', 'Recreada', '1985-10-03'),
    (12, 'Leo', 'Virtual', '2015-05-16')
) AS v (n, nombre, apellido, nacimiento)
ORDER BY v.n;

INSERT INTO medicos (id_usuario, id_especialidad, email_contacto, telefono_contacto)
SELECT u.id_usuario, e.id_especialidad, v.usuario || '@example.com', v.telefono
FROM (VALUES
    (1, 'medico', 'Medicina General', '7000-0001'),
    (2, 'medico2', 'Cardiología', '7000-0002'),
    (3, 'medico3', 'Pediatría', '7000-0003')
) AS v (orden, usuario, especialidad, telefono)
JOIN usuario_sistema u ON u.nombre_usuario = v.usuario
JOIN especialidades e ON e.nombre_especialidad = v.especialidad
ORDER BY v.orden;

-- La primera médica atiende todos los días para que siempre haya citas de hoy
INSERT INTO disponibilidad_medicos (id_medico, dia_semana, hora_inicio, hora_fin)
SELECT 1, dia, '08:00', '16:00'
FROM unnest(ARRAY['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']) AS dia;

INSERT INTO disponibilidad_medicos (id_medico, dia_semana, hora_inicio, hora_fin)
VALUES
    (2, 'Lunes', '08:00', '12:00'),
    (2, 'Martes', '09:00', '15:00'),
    (2, 'Jueves', '08:00', '12:00'),
    (3, 'Lunes', '13:00', '17:00'),
    (3, 'Miércoles', '08:00', '14:00'),
    (3, 'Viernes', '08:00', '14:00');

-- Citas con nombre fijo, usadas en el README y en las pruebas
CREATE TEMP TABLE hoy AS
SELECT (now() AT TIME ZONE 'America/Panama')::date AS fecha;

INSERT INTO citas (numero_seguimiento, id_paciente, id_medico, fecha_cita, hora_cita,
                   preferencia_turno, tipo_cita, estado, fecha_solicitud,
                   fecha_confirmacion, tipo_solicitud, creado_por)
SELECT v.numero, v.paciente, v.medico, hoy.fecha + v.dias, v.hora::time,
       v.turno, v.tipo, v.estado, hoy.fecha - v.solicitada,
       CASE WHEN v.estado = 'confirmada' THEN hoy.fecha - v.solicitada + 1 END,
       'web', 'paciente'
FROM hoy, (VALUES
    ('SEG-DEMO-HOY', 3, 1, 0, '15:00', 'PM', 'control', 'confirmada', 5),
    ('SEG-DEMO-MANANA', 4, 1, 1, '09:00', 'AM', 'nueva', 'confirmada', 4),
    ('SEG-DEMO-PENDIENTE', 1, 1, NULL::int, NULL, 'AM', 'nueva', 'pendiente', 2),
    ('SEG-DEMO-PENDIENTE-2', 9, 2, NULL, NULL, 'AM', 'control', 'pendiente', 1),
    ('SEG-DEMO-PENDIENTE-3', 12, 3, NULL, NULL, 'PM', 'nueva', 'pendiente', 1),
    ('SEG-DEMO-PENDIENTE-4', 7, 1, NULL, NULL, 'PM', 'nueva', 'pendiente', 0)
) AS v (numero, paciente, medico, dias, hora, turno, tipo, estado, solicitada);

-- Actividad de las últimas semanas y los próximos días, dentro de la agenda de
-- cada médico. El reparto es una fórmula fija: siempre genera las mismas citas.
INSERT INTO citas (numero_seguimiento, id_paciente, id_medico, fecha_cita, hora_cita,
                   preferencia_turno, tipo_cita, estado, fecha_solicitud,
                   fecha_confirmacion, tipo_solicitud, creado_por, cancelado_por)
SELECT 'SEG-DEMO-' || LPAD((ROW_NUMBER() OVER (ORDER BY s.dia, s.id_medico, s.hora))::text, 4, '0'),
       1 + (s.semilla * 5 + s.id_medico) % 12, s.id_medico, hoy.fecha + s.dia, s.hora,
       CASE WHEN s.hora < '12:00' THEN 'AM' ELSE 'PM' END,
       CASE WHEN s.semilla % 3 = 0 THEN 'control' ELSE 'nueva' END,
       CASE WHEN s.semilla % 8 = 0 THEN 'cancelada'
            WHEN s.dia < 0 THEN 'atendida'
            ELSE 'confirmada' END,
       hoy.fecha + LEAST(s.dia, 0) - 4, hoy.fecha + LEAST(s.dia, 0) - 3,
       CASE WHEN s.semilla % 2 = 0 THEN 'web' ELSE 'presencial' END,
       CASE WHEN s.semilla % 2 = 0 THEN 'paciente' ELSE 'recepcion' END,
       CASE WHEN s.semilla % 8 = 0 THEN 'recepcion' END
FROM hoy
CROSS JOIN LATERAL (
    SELECT dia, d.id_medico, d.hora_inicio + h * INTERVAL '1 hour' AS hora,
           (dia + 60) * 3 + h * 7 + d.id_medico AS semilla
    FROM generate_series(-30, 4) AS dia
    JOIN disponibilidad_medicos d ON d.dia_semana =
        (ARRAY['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'])
        [EXTRACT(DOW FROM hoy.fecha + dia)::int + 1]
    CROSS JOIN generate_series(0, 7) AS h
    WHERE d.hora_inicio + h * INTERVAL '1 hour' < d.hora_fin
) AS s
WHERE (s.semilla % 5 = 0 OR (s.dia = 0 AND s.semilla % 5 = 1))
  AND NOT EXISTS (
      SELECT 1 FROM citas c
      WHERE c.id_medico = s.id_medico AND c.fecha_cita = hoy.fecha + s.dia
        AND c.hora_cita = s.hora
  );

-- Una consulta por cada cita atendida, acorde con la especialidad
INSERT INTO historial_consulta (id_cita, sintomas, diagnostico, tratamiento, fecha_registro)
SELECT c.id_cita, v.sintomas, v.diagnostico, v.tratamiento, c.fecha_cita + c.hora_cita
FROM citas c
JOIN (VALUES
    (1, 0, 'Dolor de garganta y fiebre leve', 'Faringitis', 'Reposo, hidratación y control en una semana'),
    (1, 1, 'Dolor de cabeza y cansancio', 'Cefalea tensional', 'Pausas de descanso y registro de episodios'),
    (1, 2, 'Molestias estomacales tras las comidas', 'Dispepsia', 'Cambios en la dieta y control en un mes'),
    (2, 0, 'Palpitaciones ocasionales', 'Arritmia benigna', 'Reducir la cafeína y electrocardiograma de control'),
    (2, 1, 'Presión alta en controles caseros', 'Hipertensión leve', 'Dieta baja en sal y ejercicio moderado'),
    (2, 2, 'Sin molestias, control anual', 'Función cardíaca normal', 'Mantener hábitos y volver en un año'),
    (3, 0, 'Tos y congestión nasal', 'Resfriado común', 'Hidratación y observación en casa'),
    (3, 1, 'Control de crecimiento', 'Desarrollo adecuado para la edad', 'Próximo control en seis meses'),
    (3, 2, 'Picazón en los brazos', 'Dermatitis leve', 'Crema hidratante y ropa de algodón')
) AS v (id_medico, variante, sintomas, diagnostico, tratamiento)
  ON v.id_medico = c.id_medico AND v.variante = c.id_cita % 3
WHERE c.estado = 'atendida';

DROP TABLE hoy;
