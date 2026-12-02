import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/admin"
          element={
            <div className="min-h-screen flex items-center justify-center bg-[#FDF8F2] text-[#3B1E12] p-6">
              <div className="card-artesanal rounded-3xl p-8 text-center max-w-md">
                <h1 className="font-display font-extrabold text-2xl">Panel Administrador</h1>
                <p className="text-sm text-[#5C3422] mt-2">
                  En el siguiente paso conectamos aquí el login y todo el CRUD.
                </p>
              </div>
            </div>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;