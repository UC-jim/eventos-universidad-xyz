import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import EventosPage from './pages/EventosPage';
import ParticipantesPage from './pages/ParticipantesPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-vh-100 d-flex flex-column bg-light">
        <Navbar />
        <main className="flex-grow-1">
          <Routes>
            <Route path="/" element={<EventosPage />} />
            <Route path="/participantes" element={<ParticipantesPage />} />
          </Routes>
        </main>
        <footer className="bg-white border-top py-3 text-center text-muted small mt-5">
          Universidad XYZ — Plataforma de Gestión de Eventos Académicos © 2026
        </footer>
      </div>
    </BrowserRouter>
  );
}
