import { useState } from 'react';

const INICIAL = {
  codigo: '',
  nombres: '',
  correo: '',
  tipo: 'Estudiante',
  facultad: ''
};

export default function ParticipanteForm({ onRegistrar }) {
  const [form, setForm] = useState(INICIAL);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.codigo.trim() || !form.nombres.trim() || !form.correo.trim()) return;
    const ok = await onRegistrar(form);
    if (ok) setForm(INICIAL);
  };

  return (
    <div className="card shadow-sm border-0 mb-4">
      <div className="card-header bg-white fw-bold text-primary">
        <i className="bi bi-person-plus-fill me-2"></i>
        Registrar Participante
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="codigo" className="form-label fw-semibold">Código Universitario / DNI *</label>
            <input
              id="codigo"
              name="codigo"
              type="text"
              className="form-control"
              placeholder="Ej. 20231045 o DOC-012"
              value={form.codigo}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="nombres" className="form-label fw-semibold">Nombres y Apellidos *</label>
            <input
              id="nombres"
              name="nombres"
              type="text"
              className="form-control"
              placeholder="Nombre completo del participante"
              value={form.nombres}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label htmlFor="correo" className="form-label fw-semibold">Correo Institucional *</label>
            <input
              id="correo"
              name="correo"
              type="email"
              className="form-control"
              placeholder="usuario@universidad.edu.pe"
              value={form.correo}
              onChange={handleChange}
              required
            />
          </div>

          <div className="row g-2 mb-3">
            <div className="col-md-5">
              <label htmlFor="tipo" className="form-label fw-semibold">Rol</label>
              <select
                id="tipo"
                name="tipo"
                className="form-select"
                value={form.tipo}
                onChange={handleChange}
              >
                <option value="Estudiante">Estudiante</option>
                <option value="Docente">Docente</option>
              </select>
            </div>
            <div className="col-md-7">
              <label htmlFor="facultad" className="form-label fw-semibold">Facultad / Escuela</label>
              <input
                id="facultad"
                name="facultad"
                type="text"
                className="form-control"
                placeholder="Ej. Ingeniería de Sistemas"
                value={form.facultad}
                onChange={handleChange}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-100">
            <i className="bi bi-person-check me-2"></i>Registrar Participante
          </button>
        </form>
      </div>
    </div>
  );
}
