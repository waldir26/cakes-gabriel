import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { obtenerSesionAdmin } from '../services/adminService';
import { LoginAdmin } from '../components/admin/LoginAdmin';
import { DashboardAdmin } from '../components/admin/DashboardAdmin';

export function AdminPage() {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [verificando, setVerificando] = useState(true);

  const sincronizarSesion = useCallback(async (esActivo?: () => boolean) => {
    const estaActivo = () => (esActivo ? esActivo() : true);
    try {
      const s = await obtenerSesionAdmin();
      if (estaActivo()) {
        setSesion(s);
      }
    } catch (err) {
      console.error('Error al verificar sesión de administración:', err);
      if (estaActivo()) {
        setSesion(null);
      }
    } finally {
      if (estaActivo()) {
        setVerificando(false);
      }
    }
  }, []);

  useEffect(() => {
    let montado = true;
    void sincronizarSesion(() => montado);

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nuevaSesion) => {
      if (montado) {
        setSesion(nuevaSesion);
        setVerificando(false);
      }
    });

    return () => {
      montado = false;
      listener.subscription.unsubscribe();
    };
  }, [sincronizarSesion]);

  if (verificando) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="min-h-screen bg-[#FDF8F2] text-[#3B1E12] flex items-center justify-center p-6"
      >
        <div className="bg-white border-2 border-[#3B1E12] rounded-2xl px-6 py-4 shadow-[4px_4px_0px_#3B1E12]">
          <p className="font-display font-bold text-base sm:text-lg">Verificando sesión...</p>
        </div>
      </div>
    );
  }

  if (!sesion) {
    return <LoginAdmin onLoginExitoso={() => void sincronizarSesion()} />;
  }

  return <DashboardAdmin />;
}