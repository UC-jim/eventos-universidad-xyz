import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001';

// Instancia centralizada de Axios con timeout y cabeceras estándar
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor global de peticiones (Request)
apiClient.interceptors.request.use(
  (config) => {
    config.headers['X-Client-App'] = 'Eventos-Universidad-XYZ';
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor global de respuestas y manejo de estados HTTP (Response)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return Promise.reject(
        new Error('Error de conexión con el servidor backend (verifique JSON Server en puerto 3001).')
      );
    }

    const { status } = error.response;
    const mensajesHttp = {
      400: 'Solicitud incorrecta (HTTP 400): Verifique los datos enviados.',
      401: 'No autorizado (HTTP 401): Inicie sesión nuevamente.',
      404: 'Recurso no encontrado (HTTP 404).',
      500: 'Error interno del servidor (HTTP 500): Intente más tarde.'
    };

    const mensaje = mensajesHttp[status] || `Error inesperado en la API (HTTP ${status}).`;
    return Promise.reject(new Error(mensaje));
  }
);

// Servicios CRUD para Eventos
export const eventosService = {
  obtenerTodos: async () => {
    const { data } = await apiClient.get('/eventos');
    return data;
  },
  crear: async (evento) => {
    const { data } = await apiClient.post('/eventos', evento);
    return data;
  },
  actualizar: async (id, evento) => {
    const { data } = await apiClient.put(`/eventos/${id}`, evento);
    return data;
  },
  eliminar: async (id) => {
    await apiClient.delete(`/eventos/${id}`);
    return true;
  }
};

// Servicios CRUD para Participantes
export const participantesService = {
  obtenerTodos: async () => {
    const { data } = await apiClient.get('/participantes');
    return data;
  },
  crear: async (participante) => {
    const { data } = await apiClient.post('/participantes', participante);
    return data;
  }
};

// Servicios para Inscripciones
export const inscripcionesService = {
  obtenerTodas: async () => {
    const { data } = await apiClient.get('/inscripciones');
    return data;
  },
  inscribir: async (inscripcion) => {
    const { data } = await apiClient.post('/inscripciones', inscripcion);
    return data;
  },
  cancelar: async (id) => {
    await apiClient.delete(`/inscripciones/${id}`);
    return true;
  }
};

export default apiClient;
