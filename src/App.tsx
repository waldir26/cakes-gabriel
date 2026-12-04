import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LayoutPublico } from './layouts/LayoutPublico';
import { HomePage } from './pages/HomePage';
import { EventosPage } from './pages/EventosPage';
import { UbicacionPage } from './pages/UbicacionPage';
import { AdminPage } from './pages/AdminPage';

export const RUTA_ADMIN_DISCRETA = '/gestion-pasteleria';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<LayoutPublico />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/eventos" element={<EventosPage />} />
          <Route path="/ubicacion" element={<UbicacionPage />} />
        </Route>

        <Route path={RUTA_ADMIN_DISCRETA} element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;