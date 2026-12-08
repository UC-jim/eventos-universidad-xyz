export default function Loader({ mensaje = 'Cargando información...' }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5" role="status">
      <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }}>
        <span className="visually-hidden">{mensaje}</span>
      </div>
      <p className="text-muted fw-medium mb-0">{mensaje}</p>
    </div>
  );
}
