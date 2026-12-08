export default function EmptyState({ titulo, descripcion, icono = 'bi-inbox' }) {
  return (
    <div className="text-center py-5 px-3 bg-white rounded-3 border border-dashed my-3">
      <i className={`bi ${icono} display-4 text-secondary d-block mb-3`}></i>
      <h5 className="fw-semibold text-dark">{titulo}</h5>
      <p className="text-muted mb-0">{descripcion}</p>
    </div>
  );
}
