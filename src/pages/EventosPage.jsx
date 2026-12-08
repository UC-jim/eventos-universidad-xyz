import { useState, useEffect, useMemo } from 'react';
import {
  eventosService,
  participantesService,
  inscripcionesService
} from '../services/api';
import EventoForm from '../components/EventoForm';
import EventoCard from '../components/EventoCard';
import Loader from '../components/Loader';
import ToastAlert from '../components/ToastAlert';
import EmptyState from '../components/EmptyState';

export default function EventosPage() {
  const [eventos, setEventos] = useState([]);
  const [participantes, setParticipantes] = useState([]);
  const [inscripciones, setInscripciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [alerta, setAlerta] = useState(null);

  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');
  const [eventoEditando, setEventoEditando] = useState(null);
  const [eventoInscritosModal, setEventoInscritosModal] = useState(null);

  const cargarDatos = async () => {
    setCargando(true);
    try {
      const [listaEventos, listaParticipantes, listaInscripciones] = await Promise.all([
        eventosService.obtenerTodos(),
        participantesService.obtenerTodos(),
        inscripcionesService.obtenerTodas()
      ]);
      setEventos(listaEventos);
      setParticipantes(listaParticipantes);
      setInscripciones(listaInscripciones);
    } catch (err) {
      setAlerta({ tipo: 'danger', mensaje: err.message });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const eventosFiltrados = useMemo(() => {
    return eventos.filter((ev) => {
      const coincideCategoria =
        categoriaFiltro === 'Todas' || ev.categoria === categoriaFiltro;
      const texto = busqueda.toLowerCase();
      const coincideTexto =
        ev.titulo.toLowerCase().includes(texto) ||
        ev.ponente.toLowerCase().includes(texto) ||
        ev.lugar.toLowerCase().includes(texto);
      return coincideCategoria && coincideTexto;
    });
  }, [eventos, busqueda, categoriaFiltro]);

  const handleGuardarEvento = async (datosEvento) => {
    try {
      if (eventoEditando) {
        const actualizado = await eventosService.actualizar(eventoEditando.id, datosEvento);
        setEventos((prev) =>
          prev.map((ev) => (String(ev.id) === String(eventoEditando.id) ? actualizado : ev))
        );
        setEventoEditando(null);
        setAlerta({ tipo: 'success', mensaje: 'Evento actualizado correctamente.' });
      } else {
        const creado = await eventosService.crear(datosEvento);
        setEventos((prev) => [...prev, creado]);
        setAlerta({ tipo: 'success', mensaje: 'Evento académico registrado con éxito.' });
      }
      return true;
    } catch (err) {
      setAlerta({ tipo: 'danger', mensaje: err.message });
      return false;
    }
  };

  const handleEliminarEvento = async (id) => {
    try {
      await eventosService.eliminar(id);
      setEventos((prev) => prev.filter((ev) => String(ev.id) !== String(id)));
      setAlerta({ tipo: 'warning', mensaje: 'Evento eliminado del catálogo.' });
    } catch (err) {
      setAlerta({ tipo: 'danger', mensaje: err.message });
    }
  };

  const obtenerInscritosDeEvento = (eventoId) => {
    const relaciones = inscripciones.filter((ins) => String(ins.eventoId) === String(eventoId));
    return relaciones
      .map((rel) => ({
        inscripcionId: rel.id,
        fechaInscripcion: rel.fechaInscripcion,
        participante: participantes.find((p) => String(p.id) === String(rel.participanteId))
      }))
      .filter((item) => item.participante);
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold text-dark mb-1">Gestión de Eventos Académicos</h2>
          <p className="text-muted mb-0">
            Administra conferencias, talleres y seminarios universitarios en tiempo real.
          </p>
        </div>
        <span className="badge bg-primary fs-6 px-3 py-2">
          Total eventos: {eventos.length}
        </span>
      </div>

      <ToastAlert alerta={alerta} onCerrar={() => setAlerta(null)} />

      <EventoForm
        eventoEditando={eventoEditando}
        onGuardar={handleGuardarEvento}
        onCancelarEdicion={() => setEventoEditando(null)}
      />

      {/* Barra de búsqueda y filtro */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body">
          <div className="row g-3 align-items-center">
            <div className="col-md-8">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Buscar eventos por título, ponente o lugar..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-4">
              <select
                className="form-select"
                aria-label="Filtrar por categoría"
                value={categoriaFiltro}
                onChange={(e) => setCategoriaFiltro(e.target.value)}
              >
                <option value="Todas">Todas las categorías</option>
                <option value="Conferencia">Conferencias</option>
                <option value="Taller">Talleres</option>
                <option value="Seminario">Seminarios</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {cargando ? (
        <Loader mensaje="Cargando catálogo de eventos..." />
      ) : eventosFiltrados.length === 0 ? (
        <EmptyState
          titulo="No se encontraron eventos"
          descripcion="Prueba cambiando los filtros de búsqueda o registra un nuevo evento académico."
          icono="bi-calendar-x"
        />
      ) : (
        <div className="row g-4">
          {eventosFiltrados.map((evento) => {
            const cantidadInscritos = inscripciones.filter(
              (ins) => String(ins.eventoId) === String(evento.id)
            ).length;
            return (
              <div className="col-md-6 col-lg-4" key={evento.id}>
                <EventoCard
                  evento={evento}
                  cantidadInscritos={cantidadInscritos}
                  onEditar={(ev) => {
                    setEventoEditando(ev);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onEliminar={handleEliminarEvento}
                  onVerInscritos={(ev) => setEventoInscritosModal(ev)}
                />
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de consulta de inscritos por evento */}
      {eventoInscritosModal && (
        <div
          className="modal show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          role="dialog"
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title">
                  <i className="bi bi-people-fill me-2"></i>
                  Inscritos: {eventoInscritosModal.titulo}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setEventoInscritosModal(null)}
                ></button>
              </div>
              <div className="modal-body">
                {obtenerInscritosDeEvento(eventoInscritosModal.id).length === 0 ? (
                  <p className="text-muted text-center py-4 mb-0">
                    Aún no hay participantes inscritos en este evento.
                  </p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Código</th>
                          <th>Participante</th>
                          <th>Rol</th>
                          <th>Correo</th>
                          <th>Fecha Inscripción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {obtenerInscritosDeEvento(eventoInscritosModal.id).map((item) => (
                          <tr key={item.inscripcionId}>
                            <td className="fw-semibold">{item.participante.codigo}</td>
                            <td>{item.participante.nombres}</td>
                            <td>
                              <span className="badge bg-secondary">{item.participante.tipo}</span>
                            </td>
                            <td>{item.participante.correo}</td>
                            <td>{item.fechaInscripcion}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEventoInscritosModal(null)}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
