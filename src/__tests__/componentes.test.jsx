import { render, screen, fireEvent } from '@testing-library/react';
import EventoCard from '../components/EventoCard';
import EventoForm from '../components/EventoForm';
import EmptyState from '../components/EmptyState';
import ToastAlert from '../components/ToastAlert';

describe('Pruebas Unitarias de Componentes Reutilizables', () => {
  const eventoMock = {
    id: '10',
    titulo: 'Simposio de Computación en la Nube',
    categoria: 'Conferencia',
    fecha: '2026-12-20',
    hora: '09:30',
    lugar: 'Auditorio Central',
    ponente: 'Dr. Roberto Sánchez',
    cupos: 50,
    descripcion: 'Arquitecturas nativas en la nube y contenedores.'
  };

  test('EventoCard renderiza título, ponente, categoría y calcula cupos disponibles', () => {
    render(
      <EventoCard
        evento={eventoMock}
        cantidadInscritos={12}
        onEditar={jest.fn()}
        onEliminar={jest.fn()}
        onVerInscritos={jest.fn()}
      />
    );

    expect(screen.getByText('Simposio de Computación en la Nube')).toBeInTheDocument();
    expect(screen.getByText('Conferencia')).toBeInTheDocument();
    expect(screen.getByText(/Dr\. Roberto Sánchez/i)).toBeInTheDocument();
    expect(screen.getByText('12/50 inscritos')).toBeInTheDocument();
    expect(screen.getByText('38 cupos libres')).toBeInTheDocument();
  });

  test('EventoCard dispara los callbacks al hacer clic en ver inscritos, editar y eliminar', () => {
    const onVerInscritos = jest.fn();
    const onEditar = jest.fn();
    const onEliminar = jest.fn();

    render(
      <EventoCard
        evento={eventoMock}
        cantidadInscritos={5}
        onEditar={onEditar}
        onEliminar={onEliminar}
        onVerInscritos={onVerInscritos}
      />
    );

    fireEvent.click(screen.getByTitle('Ver inscritos'));
    expect(onVerInscritos).toHaveBeenCalledWith(eventoMock);

    fireEvent.click(screen.getByTitle('Editar evento'));
    expect(onEditar).toHaveBeenCalledWith(eventoMock);

    fireEvent.click(screen.getByTitle('Eliminar evento'));
    expect(onEliminar).toHaveBeenCalledWith('10');
  });

  test('EventoForm envía los datos ingresados correctamente al registrar', () => {
    const onGuardar = jest.fn().mockReturnValue(false);
    render(<EventoForm eventoEditando={null} onGuardar={onGuardar} onCancelarEdicion={jest.fn()} />);

    fireEvent.change(screen.getByLabelText(/Título del Evento/i), {
      target: { value: 'Taller de Testing en React' }
    });
    fireEvent.change(screen.getByLabelText(/Categoría/i), {
      target: { value: 'Taller' }
    });
    fireEvent.change(screen.getByLabelText(/Fecha/i), {
      target: { value: '2026-12-22' }
    });
    fireEvent.change(screen.getByLabelText(/Hora/i), {
      target: { value: '14:00' }
    });
    fireEvent.change(screen.getByLabelText(/Lugar/i), {
      target: { value: 'Lab 204' }
    });
    fireEvent.change(screen.getByLabelText(/Ponente/i), {
      target: { value: 'Ing. Ana Gómez' }
    });

    fireEvent.click(screen.getByRole('button', { name: /Registrar Evento/i }));

    expect(onGuardar).toHaveBeenCalledTimes(1);
    expect(onGuardar).toHaveBeenCalledWith(
      expect.objectContaining({
        titulo: 'Taller de Testing en React',
        categoria: 'Taller',
        lugar: 'Lab 204',
        ponente: 'Ing. Ana Gómez'
      })
    );
  });

  test('EmptyState y ToastAlert muestran mensajes y permiten cerrar alertas', () => {
    const onCerrar = jest.fn();
    render(
      <>
        <EmptyState titulo="Sin datos" descripcion="No hay registros aún" />
        <ToastAlert alerta={{ tipo: 'success', mensaje: 'Operación exitosa' }} onCerrar={onCerrar} />
      </>
    );

    expect(screen.getByText('Sin datos')).toBeInTheDocument();
    expect(screen.getByText('Operación exitosa')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Cerrar'));
    expect(onCerrar).toHaveBeenCalledTimes(1);
  });
});
