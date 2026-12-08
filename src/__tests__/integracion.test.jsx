import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';
import {
  eventosService,
  participantesService,
  inscripcionesService
} from '../services/api';

jest.mock('../services/api', () => ({
  eventosService: {
    obtenerTodos: jest.fn(),
    crear: jest.fn(),
    actualizar: jest.fn(),
    eliminar: jest.fn()
  },
  participantesService: {
    obtenerTodos: jest.fn(),
    crear: jest.fn()
  },
  inscripcionesService: {
    obtenerTodas: jest.fn(),
    inscribir: jest.fn(),
    cancelar: jest.fn()
  }
}));

describe('Pruebas de Integración End-to-End', () => {
  const eventosIniciales = [
    {
      id: '1',
      titulo: 'Congreso de Inteligencia Artificial',
      categoria: 'Conferencia',
      fecha: '2026-12-15',
      hora: '10:00',
      lugar: 'Auditorio Principal',
      ponente: 'Dr. Carlos Mendoza',
      cupos: 100,
      descripcion: 'Modelos generativos.'
    }
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    window.history.pushState({}, '', '/');
    eventosService.obtenerTodos.mockResolvedValue([...eventosIniciales]);
    participantesService.obtenerTodos.mockResolvedValue([
      { id: '1', codigo: '20231045', nombres: 'Juan Jimmy Calderon', correo: 'j@uni.edu.pe', tipo: 'Estudiante', facultad: 'Sistemas' }
    ]);
    inscripcionesService.obtenerTodas.mockResolvedValue([]);
  });
  test('Flujo 1: Carga eventos desde API, busca y registra nuevo evento', async () => {
    eventosService.crear.mockResolvedValue({
      id: '2',
      titulo: 'Seminario Cloud',
      categoria: 'Seminario',
      fecha: '2026-12-25',
      hora: '18:00',
      lugar: 'Sala Virtual',
      ponente: 'Mg. Luis Castro',
      cupos: 80,
      descripcion: 'DevSecOps.'
    });

    render(<App />);
    expect(await screen.findByText('Congreso de Inteligencia Artificial')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Título del Evento/i), { target: { value: 'Seminario Cloud' } });
    fireEvent.change(screen.getByLabelText(/Fecha/i), { target: { value: '2026-12-25' } });
    fireEvent.change(screen.getByLabelText(/Hora/i), { target: { value: '18:00' } });
    fireEvent.change(screen.getByLabelText(/Lugar/i), { target: { value: 'Sala Virtual' } });
    fireEvent.change(screen.getByLabelText(/Ponente/i), { target: { value: 'Mg. Luis Castro' } });
    fireEvent.click(screen.getByRole('button', { name: /Registrar Evento/i }));

    expect(await screen.findByText('Evento académico registrado con éxito.')).toBeInTheDocument();
  });

  test('Flujo 2: Registra participante e inscribe en un evento', async () => {
    participantesService.crear.mockResolvedValue({
      id: '2', codigo: '20249999', nombres: 'Lucía Paredes', correo: 'l@uni.edu.pe', tipo: 'Estudiante', facultad: 'Industrial'
    });
    inscripcionesService.inscribir.mockResolvedValue({
      id: '1', eventoId: '1', participanteId: '2', fechaInscripcion: '2026-12-08'
    });

    render(<App />);
    fireEvent.click(screen.getByText(/Participantes e Inscripciones/i));
    expect(await screen.findByText('Gestión de Participantes e Inscripciones')).toBeInTheDocument();

    fireEvent.change(await screen.findByLabelText(/Código Universitario/i), { target: { value: '20249999' } });
    fireEvent.change(screen.getByLabelText(/Nombres y Apellidos/i), { target: { value: 'Lucía Paredes' } });
    fireEvent.change(screen.getByLabelText(/Correo Institucional/i), { target: { value: 'l@uni.edu.pe' } });
    fireEvent.click(screen.getByRole('button', { name: /Registrar Participante/i }));

    expect(await screen.findByText('Participante registrado correctamente.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Seleccionar Participante/i), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText(/Seleccionar Evento Académico/i), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Confirmar Inscripción/i }));

    await waitFor(() => {
      expect(screen.getByText('Inscripción completada con éxito.')).toBeInTheDocument();
    });
  });
});
