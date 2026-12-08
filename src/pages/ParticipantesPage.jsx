import { useState, useEffect } from 'react';
import {
  eventosService,
  participantesService,
  inscripcionesService
} from '../services/api';
import ParticipanteForm from '../components/ParticipanteForm';
import Loader from '../components/Loader';
import ToastAlert from '../components/ToastAlert';
import EmptyState from '../components/EmptyState';

export default function ParticipantesPage() {
  const [eventos, setEventos] = useState([]);
  const [participantes, setParticipantes] = useState([]);
  const [inscripciones, setInscripciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [alerta, setAlerta] = useState(null);

  const [eventoSeleccionado, setEventoSeleccionado] = useState('');
  const [participanteSeleccionado, setParticipanteSeleccionado] = useState('');
  const [filtroEventoConsulta, setFiltroEventoConsulta] = useState('Todos');

  const cargarTodo = async () => {
    setCargando(true);
    try {
      const [evs, parts, inscs] = await Promise.all([
        eventosService.obtenerTodos(),
        participantesService.obtenerTodos(),
        inscripcionesService.obtenerTodas()
      ]);
      setEventos(evs);
      setParticipantes(parts);
      setInscripciones(inscs);
    } catch (err) {
      setAlerta({ tipo: 'danger', mensaje: err.message });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const handleRegistrarParticipante = async (nuevo) => {
    const existe = participantes.some(
      (p) => p.codigo.toLowerCase() === nuevo.codigo.trim().toLowerCase()
    );
    if (existe) {
      setAlerta({
        tipo: 'warning',
        mensaje: `Ya existe un participante registrado con el código ${nuevo.codigo}.`
      });
      return false;
    }

    try {
      const creado = await participantesService.crear(nuevo);
      setParticipantes((prev) => [...prev, creado]);
      setAlerta({ tipo: 'success', mensaje: 'Participante registrado correctamente.' });
      return true;
    } catch (err) {
      setAlerta({ tipo: 'danger', mensaje: err.message });
      return false;
    }
  };

  const handleInscribir = async (e) => {
    e.preventDefault();
    if (!eventoSeleccionado || !participanteSeleccionado) return;

    const yaInscrito = inscripciones.some(
      (ins) =>
        String(ins.eventoId) === String(eventoSeleccionado) &&
        String(ins.participanteId) === String(participanteSeleccionado)
    );

    if (yaInscrito) {
      setAlerta({
        tipo: 'warning',
        mensaje: 'El participante ya se encuentra inscrito en el evento seleccionado.'
      });
      return;
    }

    const eventoObj = eventos.find((ev) => String(ev.id) === String(eventoSeleccionado));
    const inscritosActuales = inscripciones.filter(
      (ins) => String(ins.eventoId) === String(eventoSeleccionado)
    ).length;

    if (eventoObj && inscritosActuales >= Number(eventoObj.cupos)) {
      setAlerta({
        tipo: 'danger',
        mensaje: 'No quedan cupos disponibles para este evento.'
      });
      return;
    }

    try {
      const nuevaInscripcion = await inscripcionesService.inscribir({
        eventoId: eventoSeleccionado,
        participanteId: participanteSeleccionado,
        fechaInscripcion: new Date().toISOString().split('T')[0]
      });
      setInscripciones((prev) => [...prev, nuevaInscripcion]);
      setEventoSeleccionado('');
      setParticipanteSeleccionado('');
      setAlerta({ tipo: 'success', mensaje: 'Inscripción completada con éxito.' });
    } catch (err) {
      setAlerta({ tipo: 'danger', mensaje: err.message });
    }
  };

  const handleCancelarInscripcion = async (id) => {
    try {
      await inscripcionesService.cancelar(id);
      setInscripciones((prev) => prev.filter((ins) => String(ins.id) !== String(id)));
      setAlerta({ tipo: 'warning', mensaje: 'Inscripción anulada.' });
    } catch (err) {
      setAlerta({ tipo: 'danger', mensaje: err.message });
    }
  };

  const inscripcionesFiltradas = inscripciones.filter(
    (ins) =>
      filtroEventoConsulta === 'Todos' ||
      String(ins.eventoId) === String(filtroEventoConsulta)
  );

  return (
    <div className="container py-4">
      <div className="mb-4">
        <h2 className="fw-bold text-dark mb-1">Gestión de Participantes e Inscripciones</h2>
        <p className="text-muted mb-0">
          Registra estudiantes o docentes, asígnalos a eventos y consulta la lista de inscritos.
        </p>
      </div>

      <ToastAlert alerta={alerta} onCerrar={() => setAlerta(null)} />

      {cargando ? (
        <Loader mensaje="Cargando participantes e inscripciones..." />
      ) : (
        <div className="row g-4">
          <div className="col-lg-5">
            <ParticipanteForm onRegistrar={handleRegistrarParticipante} />

            {/* Formulario de Inscripción */}
            <div className="card shadow-sm border-0">
              <div className="card-header bg-white fw-bold text-success">
                <i className="bi bi-journal-check me-2"></i>
                Inscribir Participante en Evento
              </div>
              <div className="card-body">
                <form onSubmit={handleInscribir}>
                  <div className="mb-3">
                    <label htmlFor="selectParticipante" className="form-label fw-semibold">
                      Seleccionar Participante *
                    </label>
                    <select
                      id="selectParticipante"
                      className="form-select"
                      value={participanteSeleccionado}
                      onChange={(e) => setParticipanteSeleccionado(e.target.value)}
                      required
                    >
                      <option value="">-- Elija un participante --</option>
                      {participantes.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.codigo} - {p.nombres} ({p.tipo})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="selectEvento" className="form-label fw-semibold">
                      Seleccionar Evento Académico *
                    </label>
                    <select
                      id="selectEvento"
                      className="form-select"
                      value={eventoSeleccionado}
                      onChange={(e) => setEventoSeleccionado(e.target.value)}
                      required
                    >
                      <option value="">-- Elija un evento --</option>
                      {eventos.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.titulo} ({ev.fecha})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button type="submit" className="btn btn-success w-100">
                    <i className="bi bi-check-circle me-2"></i>Confirmar Inscripción
                  </button>
                </form>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            {/* Consulta de Inscritos */}
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                <span className="fw-bold text-dark">
                  <i className="bi bi-list-check me-2 text-primary"></i>
                  Consulta de Inscritos ({inscripcionesFiltradas.length})
                </span>
                <select
                  className="form-select form-select-sm w-auto"
                  aria-label="Filtrar inscritos por evento"
                  value={filtroEventoConsulta}
                  onChange={(e) => setFiltroEventoConsulta(e.target.value)}
                >
                  <option value="Todos">Todos los eventos</option>
                  {eventos.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.titulo}
                    </option>
                  ))}
                </select>
              </div>
              <div className="card-body">
                {inscripcionesFiltradas.length === 0 ? (
                  <EmptyState
                    titulo="Sin inscripciones registradas"
                    descripcion="Selecciona un participante y un evento en el panel izquierdo para inscribirlo."
                    icono="bi-person-x"
                  />
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Participante</th>
                          <th>Rol</th>
                          <th>Evento</th>
                          <th>Fecha</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {inscripcionesFiltradas.map((ins) => {
                          const part = participantes.find(
                            (p) => String(p.id) === String(ins.participanteId)
                          );
                          const ev = eventos.find(
                            (e) => String(e.id) === String(ins.eventoId)
                          );
                          return (
                            <tr key={ins.id}>
                              <td>
                                <div className="fw-semibold">
                                  {part ? part.nombres : 'Participante eliminado'}
                                </div>
                                <small className="text-muted">{part?.codigo}</small>
                              </td>
                              <td>
                                <span className="badge bg-info text-dark">
                                  {part?.tipo || '-'}
                                </span>
                              </td>
                              <td>{ev ? ev.titulo : 'Evento eliminado'}</td>
                              <td>{ins.fechaInscripcion}</td>
                              <td className="text-end">
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  title="Anular inscripción"
                                  onClick={() => handleCancelarInscripcion(ins.id)}
                                >
                                  <i className="bi bi-x-lg"></i>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Directorio de Participantes */}
            <div className="card shadow-sm border-0">
              <div className="card-header bg-white fw-bold text-dark">
                <i className="bi bi-person-vcard me-2 text-primary"></i>
                Directorio de Participantes Registrados ({participantes.length})
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-sm table-striped align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Nombre</th>
                        <th>Rol</th>
                        <th>Facultad</th>
                      </tr>
                    </thead>
                    <tbody>
                      {participantes.map((p) => (
                        <tr key={p.id}>
                          <td className="fw-semibold">{p.codigo}</td>
                          <td>{p.nombres}</td>
                          <td>{p.tipo}</td>
                          <td>{p.facultad}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
