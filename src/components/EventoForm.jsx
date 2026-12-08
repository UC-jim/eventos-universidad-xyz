import { useState, useEffect } from 'react';

const ESTADO_INICIAL = {
  titulo: '',
  categoria: 'Conferencia',
  fecha: '',
  hora: '',
  lugar: '',
  ponente: '',
  cupos: 50,
  descripcion: ''
};

export default function EventoForm({ eventoEditando, onGuardar, onCancelarEdicion }) {
  const [form, setForm] = useState(ESTADO_INICIAL);

  useEffect(() => {
    if (eventoEditando) {
      setForm({
        titulo: eventoEditando.titulo || '',
        categoria: eventoEditando.categoria || 'Conferencia',
        fecha: eventoEditando.fecha || '',
        hora: eventoEditando.hora || '',
        lugar: eventoEditando.lugar || '',
        ponente: eventoEditando.ponente || '',
        cupos: eventoEditando.cupos || 50,
        descripcion: eventoEditando.descripcion || ''
      });
    } else {
      setForm(ESTADO_INICIAL);
    }
  }, [eventoEditando]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'cupos' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.titulo.trim() || !form.fecha || !form.lugar.trim() || !form.ponente.trim()) {
      return;
    }
    const exito = await onGuardar(form);
    if (exito && !eventoEditando) {
      setForm(ESTADO_INICIAL);
    }
  };

  return (
    <div className="card shadow-sm border-0 mb-4">
      <div className="card-header bg-white fw-bold text-primary d-flex align-items-center justify-content-between">
        <span>
          <i className={`bi ${eventoEditando ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
          {eventoEditando ? 'Actualizar Evento Académico' : 'Registrar Nuevo Evento'}
        </span>
        {eventoEditando && (
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onCancelarEdicion}>
            Cancelar edición
          </button>
        )}
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label htmlFor="titulo" className="form-label fw-semibold">Título del Evento *</label>
              <input
                id="titulo"
                name="titulo"
                type="text"
                className="form-control"
                placeholder="Ej. Congreso de Ingeniería de Software"
                value={form.titulo}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="categoria" className="form-label fw-semibold">Categoría *</label>
              <select
                id="categoria"
                name="categoria"
                className="form-select"
                value={form.categoria}
                onChange={handleChange}
              >
                <option value="Conferencia">Conferencia</option>
                <option value="Taller">Taller</option>
                <option value="Seminario">Seminario</option>
              </select>
            </div>

            <div className="col-md-3">
              <label htmlFor="cupos" className="form-label fw-semibold">Aforo / Cupos *</label>
              <input
                id="cupos"
                name="cupos"
                type="number"
                min="1"
                max="1000"
                className="form-control"
                value={form.cupos}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="fecha" className="form-label fw-semibold">Fecha *</label>
              <input
                id="fecha"
                name="fecha"
                type="date"
                className="form-control"
                value={form.fecha}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="hora" className="form-label fw-semibold">Hora *</label>
              <input
                id="hora"
                name="hora"
                type="time"
                className="form-control"
                value={form.hora}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="lugar" className="form-label fw-semibold">Lugar / Aula *</label>
              <input
                id="lugar"
                name="lugar"
                type="text"
                className="form-control"
                placeholder="Ej. Auditorio Central"
                value={form.lugar}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-3">
              <label htmlFor="ponente" className="form-label fw-semibold">Ponente *</label>
              <input
                id="ponente"
                name="ponente"
                type="text"
                className="form-control"
                placeholder="Ej. Dr. Juan Pérez"
                value={form.ponente}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-12">
              <label htmlFor="descripcion" className="form-label fw-semibold">Descripción</label>
              <textarea
                id="descripcion"
                name="descripcion"
                rows="2"
                className="form-control"
                placeholder="Breve resumen de los temas y público objetivo..."
                value={form.descripcion}
                onChange={handleChange}
              ></textarea>
            </div>
          </div>

          <div className="mt-3 text-end">
            <button type="submit" className={`btn ${eventoEditando ? 'btn-warning' : 'btn-primary'} px-4`}>
              <i className={`bi ${eventoEditando ? 'bi-check2-circle' : 'bi-save'} me-2`}></i>
              {eventoEditando ? 'Guardar Cambios' : 'Registrar Evento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
