import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { obtenerSesionAdmin } from '../services/adminService';
import { LoginAdmin } from '../components/admin/LoginAdmin';
import { DashboardAdmin } from '../components/admin/DashboardAdmin';

export function AdminPage() {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    let montado = true;

    obtenerSesionAdmin()
      .then((s) => {
        if (montado) setSesion(s);
      })
      .finally(() => {
        if (montado) setVerificando(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nuevaSesion) => {
      if (montado) setSesion(nuevaSesion);
    });

    return () => {
      montado = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  if (verificando) {
    return (
      <div className="min-h-screen bg-[#FDF8F2] text-[#3B1E12] flex items-center justify-center p-6">
        <p className="font-display font-bold text-lg">Verificando sesión...</p>
      </div>
    );
  }

  if (!sesion) {
    return <LoginAdmin onLoginExitoso={() => obtenerSesionAdmin().then(setSesion)} />;
  }

  return <DashboardAdmin />;
}