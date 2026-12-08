export default function ToastAlert({ alerta, onCerrar }) {
  if (!alerta) return null;

  const estilos = {
    success: 'alert-success border-success',
    danger: 'alert-danger border-danger',
    warning: 'alert-warning border-warning'
  };

  const iconos = {
    success: 'bi-check-circle-fill',
    danger: 'bi-exclamation-triangle-fill',
    warning: 'bi-exclamation-circle-fill'
  };

  return (
    <div
      className={`alert ${estilos[alerta.tipo] || 'alert-info'} alert-dismissible fade show shadow-sm d-flex align-items-center gap-2`}
      role="alert"
    >
      <i className={`bi ${iconos[alerta.tipo] || 'bi-info-circle-fill'} fs-5`}></i>
      <div className="flex-grow-1">{alerta.mensaje}</div>
      <button
        type="button"
        className="btn-close"
        aria-label="Cerrar"
        onClick={onCerrar}
      ></button>
    </div>
  );
}
