import { useState } from "react";
import { Button } from "./ui/button";
import { LogIn } from "lucide-react";
import { PacientePortal } from "../types/paciente";
import { CitaDetalle } from "../types/cita";
import { toast } from "sonner";
import { ApiError, mensajeDeError } from "../services/api";
import {
  solicitarCita,
  getCitaPorSeguimiento,
  cancelarCitaPaciente,
} from "../services/citas";

import { ValidacionIdentidad } from "./portal-paciente/ValidacionIdentidad";
import {
  SolicitudCita,
  SolicitudCitaData,
} from "./portal-paciente/SolicitudCita";
import { ConfirmacionCita } from "./portal-paciente/ConfirmacionCita";
import { ConsultaEstado } from "./portal-paciente/ConsultaEstado";

interface PortalPacienteProps {
  onAccessClinica: () => void;
}

type View = "validacion" | "solicitud" | "confirmacion" | "consulta";

export function PortalPaciente({ onAccessClinica }: PortalPacienteProps) {
  const [currentView, setCurrentView] = useState<View>("validacion");
  const [pacienteActual, setPacienteActual] = useState<PacientePortal | null>(null);
  const [citaCreada, setCitaCreada] = useState<string | null>(null);

  const handleValidacionExitosa = (paciente: PacientePortal) => {
    setPacienteActual(paciente);
    setCurrentView("solicitud");
  };

  const handleSolicitarCita = async (data: SolicitudCitaData) => {
    try {
      const nuevaCita = await solicitarCita({
        id_medico: data.medicoSeleccionado,
        preferencia_turno: data.preferenciaTurno,
        tipo_cita: data.tipoCita,
      });
      setCitaCreada(nuevaCita.numero_seguimiento);
      setCurrentView("confirmacion");
    } catch (err) {
      toast.error(mensajeDeError(err, "No se pudo solicitar la cita"));
      // La sesión del portal dura 30 minutos
      if (err instanceof ApiError && err.status === 401) {
        handleVolverAValidacion();
      }
    }
  };

  const handleCancelarCita = async (numero_seguimiento: string) => {
    await cancelarCitaPaciente(numero_seguimiento);
  };

  const handleBuscarCita = async (
    numeroSeguimiento: string
  ): Promise<CitaDetalle | null> => {
    try {
      return await getCitaPorSeguimiento(numeroSeguimiento);
    } catch (err) {
      if (!(err instanceof ApiError && err.status === 404)) {
        toast.error(mensajeDeError(err, "No se pudo consultar la cita"));
      }
      return null;
    }
  };
  const resetForm = () => {
    setCitaCreada(null);
  };

  const handleVolverAValidacion = () => {
    setCurrentView("validacion");
    resetForm();
    setPacienteActual(null);
  };

  const handleAceptarConfirmacion = () => {
    setCurrentView("validacion");
    resetForm();
  };

  return (
    <div className="min-h-screen p-4 relative overflow-x-hidden portal-paciente-bg">
      {/* Overlay para mejorar legibilidad */}
      <div className="absolute inset-0 bg-white/75 backdrop-blur-sm pointer-events-none"></div>

      {/* Botón de acceso fuera del panel */}
      <div className="relative z-10 mb-4 flex justify-end px-4">
        <Button
          variant="default"
          onClick={onAccessClinica}
          className="bg-white hover:bg-gray-50 text-blue-700 text-sm font-semibold shadow-md hover:shadow-lg transition-all duration-300 border-2 border-blue-600"
        >
          <LogIn className="w-4 h-4 mr-2" />
          Acceso de Personal
        </Button>
      </div>

      <div className="max-w-2xl mx-auto relative z-10">
        <div className="bg-white rounded-lg p-6 shadow-xl">
          <div className="text-center mb-5">
            <div className="flex justify-center mb-3">
              <img
                src="/logo-clinica.svg"
                alt="Logo Clínica Santana"
                className="h-12 w-12"
              />
            </div>
            <h2 className="text-xl font-bold text-blue-900">Clínica Santana</h2>
            <p className="text-sm text-gray-600">
              Portal de Pacientes / Solicitud de citas
            </p>
          </div>

          {/* Tabs de navegación */}
          <div className="flex gap-2 mb-4 border-b border-gray-200">
            <button
              onClick={handleVolverAValidacion}
              className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                currentView === "validacion" ||
                currentView === "solicitud" ||
                currentView === "confirmacion"
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Solicitar Cita
            </button>
            <button
              onClick={() => {
                setCurrentView("consulta");
                resetForm();
              }}
              className={`px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                currentView === "consulta"
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              Consultar Estado
            </button>
          </div>

          {/* Vista de Validación */}
          {currentView === "validacion" && (
            <ValidacionIdentidad
              onValidacionExitosa={handleValidacionExitosa}
            />
          )}

          {/* Vista de Solicitud de Cita */}
          {currentView === "solicitud" && pacienteActual && (
            <SolicitudCita
              paciente={pacienteActual}
              onSolicitar={handleSolicitarCita}
              onCancelar={handleVolverAValidacion}
            />
          )}

          {/* Vista de Confirmación */}
          {currentView === "confirmacion" && citaCreada && (
            <ConfirmacionCita
              numeroSeguimiento={citaCreada}
              onAceptar={handleAceptarConfirmacion}
            />
          )}

          {/* Vista de Consulta de Estado */}
          {currentView === "consulta" && (
            <ConsultaEstado
              onBuscar={handleBuscarCita}
              onCancelar={handleCancelarCita}
            />
          )}
        </div>
      </div>
    </div>
  );
}
