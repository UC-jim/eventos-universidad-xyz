export default function EventoCard({
  evento,
  cantidadInscritos = 0,
  onEditar,
  onEliminar,
  onVerInscritos
}) {
  const coloresCategoria = {
    Conferencia: 'bg-primary',
    Taller: 'bg-success',
    Seminario: 'bg-info text-dark'
  };

  const cuposDisponibles = Math.max(0, Number(evento.cupos) - cantidadInscritos);

  return (
    <div className="card h-100 shadow-sm border-0">
      <div className="card-header bg-white border-0 pt-3 d-flex justify-content-between align-items-center">
        <span className={`badge ${coloresCategoria[evento.categoria] || 'bg-secondary'}`}>
          {evento.categoria}
        </span>
        <small className="text-muted fw-semibold">
          <i className="bi bi-person-check me-1"></i>
          {cantidadInscritos}/{evento.cupos} inscritos
        </small>
      </div>
      <div className="card-body d-flex flex-column">
        <h5 className="card-title fw-bold text-dark">{evento.titulo}</h5>
        <p className="card-text text-muted small flex-grow-1">{evento.descripcion}</p>

        <ul className="list-unstyled small text-secondary mb-3">
          <li className="mb-1">
            <i className="bi bi-calendar3 me-2 text-primary"></i>
            <strong>Fecha:</strong> {evento.fecha} — {evento.hora} hrs
          </li>
          <li className="mb-1">
            <i className="bi bi-geo-alt me-2 text-danger"></i>
            <strong>Lugar:</strong> {evento.lugar}
          </li>
          <li>
            <i className="bi bi-mic me-2 text-success"></i>
            <strong>Ponente:</strong> {evento.ponente}
          </li>
        </ul>

        <div className="d-flex justify-content-between align-items-center pt-2 border-top gap-2">
          <span className={`badge ${cuposDisponibles > 0 ? 'bg-light text-success border' : 'bg-danger'}`}>
            {cuposDisponibles > 0 ? `${cuposDisponibles} cupos libres` : 'Aforo lleno'}
          </span>
          <div className="btn-group btn-group-sm" role="group" aria-label="Acciones del evento">
            <button
              type="button"
              className="btn btn-outline-info"
              title="Ver inscritos"
              onClick={() => onVerInscritos(evento)}
            >
              <i className="bi bi-people"></i>
            </button>
            <button
              type="button"
              className="btn btn-outline-warning"
              title="Editar evento"
              onClick={() => onEditar(evento)}
            >
              <i className="bi bi-pencil-square"></i>
            </button>
            <button
              type="button"
              className="btn btn-outline-danger"
              title="Eliminar evento"
              onClick={() => onEliminar(evento.id)}
            >
              <i className="bi bi-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
