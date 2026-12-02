import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock, LogIn } from 'lucide-react';
import { iniciarSesionAdmin } from '../../services/adminService';

interface LoginAdminProps {
  onLoginExitoso: () => void;
}

export function LoginAdmin({ onLoginExitoso }: LoginAdminProps) {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function manejarSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setCargando(true);

    try {
      await iniciarSesionAdmin(correo.trim(), password);
      onLoginExitoso();
    } catch (err) {
      const mensaje =
        err instanceof Error ? err.message : 'No se pudo iniciar sesión. Verifica tus datos.';
      setErrorMsg(mensaje);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FDF8F2] text-[#3B1E12] flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-md w-full mx-auto pt-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#5C3422] hover:text-[#3B1E12] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a la tienda pública</span>
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto my-8">
        <div className="card-artesanal rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-col items-center text-center mb-6">
            <img
              src="/logo.png"
              alt="Cake's Gabriel"
              className="w-20 h-20 object-contain mb-3"
            />
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E8F3FD] border border-[#3B1E12] mb-2">
              <Lock className="w-3.5 h-3.5 text-[#68A8E8]" />
              Acceso Privado
            </span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#3B1E12]">
              Panel Cake&apos;s Gabriel
            </h1>
            <p className="text-xs sm:text-sm text-[#5C3422] mt-1">
              Ingresa con tu cuenta de administrador para gestionar el catálogo.
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-100 border-2 border-rose-700 text-rose-950 text-xs sm:text-sm font-semibold">
              {errorMsg}
            </div>
          )}

          <form onSubmit={manejarSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-correo"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#3B1E12] mb-1.5"
              >
                Correo electrónico
              </label>
              <input
                id="admin-correo"
                type="email"
                required
                autoComplete="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="admin@cakesgabriel.com"
                className="w-full px-4 py-3 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm text-[#3B1E12] focus:outline-none focus:ring-2 focus:ring-[#68A8E8]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-extrabold uppercase tracking-wider text-[#3B1E12] mb-1.5"
              >
                Contraseña
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm text-[#3B1E12] focus:outline-none focus:ring-2 focus:ring-[#68A8E8]"
              />
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] disabled:opacity-60 text-[#3B1E12] font-extrabold text-sm sm:text-base py-3.5 px-6 rounded-2xl border-2 border-[#3B1E12] shadow-[4px_4px_0px_#3B1E12] transition-transform active:translate-y-0.5 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{cargando ? 'Ingresando...' : 'Iniciar sesión'}</span>
            </button>
          </form>
        </div>
      </div>

      <div className="h-4" />
    </div>
  );
}