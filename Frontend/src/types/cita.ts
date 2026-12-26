// types/cita.ts
export interface Cita {
  id_cita: string;
  numero_seguimiento?: string;
  id_paciente: string;
  id_medico: string;
  fecha_cita?: string;
  hora_cita?: string;
  tipo_cita?: "nueva" | "control";
  estado_cita?: "pendiente" | "confirmada" | "atendida" | "cancelada";
  fecha_solicitud: string;
  fecha_atencion?: string;
  tipo_solicitud?: "presencial" | "telefonica" | "web";
  preferencia_turno?: "AM" | "PM";
  creado_por?: "paciente" | "recepcionista"
}

// Recepción: la cita queda confirmada al crearse
export interface CreateCita {
  id_paciente: string;
  id_medico: string;
  tipo_cita: "nueva" | "control";
  fecha_cita: string;
  hora_cita: string;
}

// Portal: el paciente solicita y recepción asigna fecha y hora
export interface SolicitudCitaWeb {
  id_medico: string;
  tipo_cita: "nueva" | "control";
  preferencia_turno: "AM" | "PM";
}


// Portal de Paciente, Recepcion (Cita del dia, Todas la citas, citas pendientes), Medico, 
export interface CitaDetalle {
  id_cita: string;
  id_paciente?: string;

  numero_seguimiento: string;
  estado_cita: "pendiente" | "confirmada" | "atendida" | "cancelada";
  tipo_cita: "nueva" | "control";

  // Datos de paciente y médico
  paciente_nombre?: string;
  medico_nombre?: string;
  especialidad?: string;

  // Fechas y horas
  fecha_solicitud: string;
  fecha_cita?: string;
  hora_cita?: string;
  preferencia_turno?: "AM" | "PM";
  tipo_solicitud?: "presencial" | "web";

  // Confirmación
  fecha_confirmacion?: string;
  cancelado_por?: "paciente" | "recepcion";
  id_medico: string;
}


export interface HistorialConsulta {
  // En mi base de datos
  id_consulta?: string;
  id_cita: string;
  sintomas: string;
  diagnostico: string;
  tratamiento: string;
}