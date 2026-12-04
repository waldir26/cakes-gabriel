import { CakeSlice, CalendarHeart, MapPin } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { crearUrlWhatsApp } from '../../utils/whatsapp';
import { IconoWhatsApp } from './IconosSociales';

interface NavbarPublicaProps {
  whatsappNumero: string;
}

export function NavbarPublica({ whatsappNumero }: NavbarPublicaProps) {
  const { pathname, hash } = useLocation();
  const enOtraVista = pathname === '/eventos' || pathname === '/ubicacion';
  const catalogoActivo = pathname === '/' && hash === '#catalogo';
  const inicioActivo = pathname === '/' && hash !== '#catalogo';

  const destinoCatalogo = enOtraVista
    ? { pathname: '/', hash: '#catalogo' }
    : pathname === '/'
      ? { pathname: '/', hash: '#catalogo' }
      : '/';

  const urlWhatsappGeneral = crearUrlWhatsApp(
    whatsappNumero,
    "¡Hola Cake's Gabriel! Me gustaría hacer una consulta sobre sus productos."
  );

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#FDF8F2]/92 backdrop-blur-md border-b-2 border-[#3B1E12]/12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="flex items-center gap-3 group min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12]"
          >
            <img
              src="/logo.png"
              alt="Cake's Gabriel"
              className="w-11 h-11 md:w-13 md:h-13 object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
            <div className="min-w-0">
              <span className="font-display font-extrabold text-lg md:text-xl text-[#3B1E12] block leading-none truncate">
                Cake&apos;s Gabriel
              </span>
              <span className="text-[11px] font-semibold text-[#5C3422] truncate block mt-0.5">
                Pastelería Artesanal
              </span>
            </div>
          </Link>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-bold text-[#3B1E12]"
          >
            <NavLink
              to="/"
              end
              className={() =>
                `py-1 border-b-2 transition-colors rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] ${
                  inicioActivo
                    ? 'text-[#1D5FA7] font-extrabold border-[#68A8E8]'
                    : 'border-transparent hover:text-[#1D5FA7]'
                }`
              }
            >
              Inicio
            </NavLink>
            <Link
              to={destinoCatalogo}
              className={`py-1 border-b-2 transition-colors rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] ${
                catalogoActivo
                  ? 'text-[#1D5FA7] font-extrabold border-[#68A8E8]'
                  : 'border-transparent hover:text-[#1D5FA7]'
              }`}
            >
              Catálogo
            </Link>
            <NavLink
              to="/eventos"
              className={({ isActive }) =>
                `py-1 border-b-2 transition-colors rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] ${
                  isActive
                    ? 'text-[#1D5FA7] font-extrabold border-[#68A8E8]'
                    : 'border-transparent hover:text-[#1D5FA7]'
                }`
              }
            >
              Eventos
            </NavLink>
            <NavLink
              to="/ubicacion"
              className={({ isActive }) =>
                `py-1 border-b-2 transition-colors rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] ${
                  isActive
                    ? 'text-[#1D5FA7] font-extrabold border-[#68A8E8]'
                    : 'border-transparent hover:text-[#1D5FA7]'
                }`
              }
            >
              Horarios y Ubicación
            </NavLink>
          </nav>

          <a
            href={urlWhatsappGeneral}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#3B1E12] hover:bg-[#5C3422] text-[#FDF8F2] text-xs sm:text-sm font-bold px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full border-2 border-[#3B1E12] shadow-[2px_2px_0px_#68A8E8] transition-transform active:translate-y-0.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68A8E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FDF8F2]"
          >
            <IconoWhatsApp className="w-4 h-4 text-[#25D366] shrink-0" />
            <span>Pedir ahora</span>
          </a>
        </div>
      </header>

      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FDF8F2]/95 backdrop-blur-md border-t-2 border-[#3B1E12] px-2 py-1.5 shadow-[0_-4px_16px_rgba(59,30,18,0.08)]"
      >
        <div className="grid grid-cols-3 items-center text-center">
          <Link
            to={destinoCatalogo}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] ${
              pathname === '/' ? 'text-[#1D5FA7] font-extrabold bg-[#E8F3FD]/80' : 'text-[#3B1E12]'
            }`}
          >
            <CakeSlice className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Catálogo</span>
          </Link>
          <NavLink
            to="/eventos"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] ${
                isActive ? 'text-[#1D5FA7] font-extrabold bg-[#E8F3FD]/80' : 'text-[#3B1E12]'
              }`
            }
          >
            <CalendarHeart className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Eventos</span>
          </NavLink>
          <NavLink
            to="/ubicacion"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] ${
                isActive ? 'text-[#1D5FA7] font-extrabold bg-[#E8F3FD]/80' : 'text-[#3B1E12]'
              }`
            }
          >
            <MapPin className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Ubícanos</span>
          </NavLink>
        </div>
      </nav>
    </>
  );
}