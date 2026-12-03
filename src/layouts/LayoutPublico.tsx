import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { obtenerCatalogoPublico, type DatosPublicosCatalogo } from '../services/catalogoService';
import { NavbarPublica } from '../components/public/NavbarPublica';
import { FooterPublico } from '../components/public/FooterPublico';

export interface ContextoCatalogoPublico {
  datos: DatosPublicosCatalogo;
  cargando: boolean;
}

const ESTADO_INICIAL: DatosPublicosCatalogo = {
  categorias: [],
  productos: [],
  eventos: [],
  configuracion: {
    id: 1,
    nombre_negocio: "Cake's Gabriel",
    eslogan: 'Creamos sonrisas con un dulce sabor',
    whatsapp_numero: '50372836123',
    horarios: 'Lunes a Sábado: 8:00 AM - 6:00 PM',
    ubicacion_texto: 'Chilanga, Morazán, El Salvador',
    maps_url: 'https://maps.app.goo.gl/PC635iNENEX9QXzF7',
    instagram_url: '',
    facebook_url: 'https://www.facebook.com/profile.php?id=61593947443249',
    tiktok_url: '',
  },
};

export function LayoutPublico() {
  const [datos, setDatos] = useState<DatosPublicosCatalogo>(ESTADO_INICIAL);
  const [cargando, setCargando] = useState<boolean>(true);

  useEffect(() => {
    let montado = true;
    obtenerCatalogoPublico()
      .then((res) => {
        if (montado) setDatos(res);
      })
      .catch((err) => {
        console.error('Error al cargar catálogo público:', err);
      })
      .finally(() => {
        if (montado) setCargando(false);
      });

    return () => {
      montado = false;
    };
  }, []);

  const numeroWhatsapp = datos.configuracion.whatsapp_numero || '50372836123';

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF8F2] text-[#3B1E12] overflow-x-clip">
      <NavbarPublica whatsappNumero={numeroWhatsapp} />

      <main className="flex-1">
        <Outlet context={{ datos, cargando } satisfies ContextoCatalogoPublico} />
      </main>

      <FooterPublico configuracion={datos.configuracion} />
    </div>
  );
}