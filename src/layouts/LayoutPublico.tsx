import { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { obtenerCatalogoPublico, type DatosPublicosCatalogo } from '../services/catalogoService';
import { NavbarPublica } from '../components/public/NavbarPublica';
import { FooterPublico } from '../components/public/FooterPublico';

export interface ContextoCatalogoPublico {
  datos: DatosPublicosCatalogo;
  cargando: boolean;
  errorCarga: boolean;
  reintentarCarga: () => void;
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
  const { pathname, hash } = useLocation();
  const [datos, setDatos] = useState<DatosPublicosCatalogo>(ESTADO_INICIAL);
  const [cargando, setCargando] = useState<boolean>(true);
  const [errorCarga, setErrorCarga] = useState<boolean>(false);

  const cargarDatos = useCallback(async (esActivo?: () => boolean) => {
    const estaActivo = () => (esActivo ? esActivo() : true);
    if (estaActivo()) {
      setCargando(true);
      setErrorCarga(false);
    }

    try {
      const res = await obtenerCatalogoPublico();
      if (estaActivo()) {
        setDatos(res);
      }
    } catch (err) {
      console.error('Error al cargar catálogo público:', err);
      if (estaActivo()) {
        setErrorCarga(true);
      }
    } finally {
      if (estaActivo()) {
        setCargando(false);
      }
    }
  }, []);

  useEffect(() => {
    let montado = true;
    void cargarDatos(() => montado);

    return () => {
      montado = false;
    };
  }, [cargarDatos]);

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      let intentos = 0;
      let timerId: number | undefined;

      const intentarScroll = () => {
        const objetivo = document.getElementById(id);
        if (objetivo) {
          objetivo.scrollIntoView({
            behavior: intentos === 0 ? 'smooth' : 'auto',
            block: 'start',
          });
          return;
        }
        intentos += 1;
        if (intentos < 12) {
          timerId = window.setTimeout(intentarScroll, 60);
        }
      };

      timerId = window.setTimeout(intentarScroll, 20);
      return () => {
        if (timerId !== undefined) {
          window.clearTimeout(timerId);
        }
      };
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash, cargando]);

  const numeroWhatsapp = datos.configuracion.whatsapp_numero || '50372836123';

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF8F2] text-[#3B1E12] overflow-x-clip">
      <NavbarPublica whatsappNumero={numeroWhatsapp} />

      <main id="contenido-principal" tabIndex={-1} className="flex-1 focus:outline-none">
        {errorCarga && !cargando && (
          <div className="bg-[#F5EAE0] border-b-2 border-[#3B1E12]/20">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#3B1E12]">
              <span>
                No se pudieron actualizar los datos en tiempo real. Mostrando información base.
              </span>
              <button
                type="button"
                onClick={() => void cargarDatos()}
                className="font-extrabold underline hover:text-[#1D5FA7] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] rounded-xs"
              >
                Reintentar
              </button>
            </div>
          </div>
        )}
        <Outlet
          context={
            {
              datos,
              cargando,
              errorCarga,
              reintentarCarga: () => void cargarDatos(),
            } satisfies ContextoCatalogoPublico
          }
        />
      </main>

      <FooterPublico configuracion={datos.configuracion} />
    </div>
  );
}