<h1 align="center">SIGMEDIC - Sistema de Gestión de Citas Médicas</h1>

<div align="center">
  <img src="https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
</div>

<br />

## Descripción

SIGMEDIC es un sistema web para gestionar las citas de una clínica médica, desde la solicitud del paciente hasta el registro de la consulta.

El paciente solicita su cita en un portal público y la consulta con un número de seguimiento. Recepción la confirma en un horario libre del médico, y este atiende la consulta y registra síntomas, diagnóstico y tratamiento. Gerencia define los horarios de atención y revisa los reportes, mientras que administración controla las cuentas del personal.

Cada rol tiene su propio panel y accede solo a la información que le corresponde. El sistema calcula los horarios disponibles y evita que dos pacientes reserven la misma hora con un médico.

## Capturas

### Portal de pacientes

| Validación de identidad | Solicitud de cita |
|---|---|
| ![Validación de identidad con cédula y fecha de nacimiento](docs/capturas/portal-identidad.jpg) | ![Formulario de solicitud de cita](docs/capturas/portal-solicitud.jpg) |

![Consulta del estado de una cita por número de seguimiento](docs/capturas/portal-estado.jpg)

### Panel del personal

| Ingreso con perfiles de prueba | Recepción: solicitudes pendientes |
|---|---|
| ![Pantalla de ingreso con un botón por perfil](docs/capturas/ingreso.jpg) | ![Solicitudes pendientes de confirmar](docs/capturas/recepcion-pendientes.jpg) |
| **Recepción: horarios libres del médico** | **Médico: agenda del día** |
| ![Selección de fecha y hora disponibles](docs/capturas/recepcion-confirmar.jpg) | ![Agenda del médico](docs/capturas/medico-agenda.jpg) |
| **Médico: historial de consulta** | **Gerencia: reportes** |
| ![Edición del historial de una consulta](docs/capturas/medico-historial.jpg) | ![Métricas de la clínica](docs/capturas/gerencia-reportes.jpg) |

<details>
<summary>Vista en el móvil</summary>
<br />
<img src="docs/capturas/movil-recepcion.jpg" alt="Panel de recepción en un teléfono" width="300" />
</details>

## Funcionalidades

- **Pacientes:** solicitar, consultar y cancelar citas.
- **Recepción:** registrar pacientes y gestionar citas.
- **Médicos:** ver la agenda y registrar historiales.
- **Gerencia:** definir horarios y generar reportes en PDF.
- **Administración:** gestionar usuarios y roles.

## Instalación

Requiere **Node.js 20 o superior**.

```bash
git clone https://github.com/Cristobal18p/SIGMEDIC.git
cd SIGMEDIC
npm run install:all
```

**Demo** con datos ficticios, sin base de datos:

```bash
npm run demo
```

Abra la dirección que aparece en la consola y elija un perfil.

**Con PostgreSQL:** cree una base vacía, copie `Backend/.env.example` como `Backend/.env`, complete sus datos y ejecute:

```bash
npm run db:init
npm start
```

## Licencia

[MIT](LICENSE)
