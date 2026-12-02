import { CakeSlice, CalendarHeart, Gift, Home, MapPin, MessageCircle } from 'lucide-react';
import { crearUrlWhatsApp } from '../../utils/whatsapp';

interface NavbarPublicaProps {
  whatsappNumero: string;
}

export function NavbarPublica({ whatsappNumero }: NavbarPublicaProps) {
  const urlWhatsappGeneral = crearUrlWhatsApp(
    whatsappNumero,
    "¡Hola Cake's Gabriel! Me gustaría hacer una consulta sobre sus productos."
  );

  return (
    <>
      {/* CABECERA SUPERIOR (En móvil solo muestra marca compacta; en web muestra menú completo) */}
      <header className="sticky top-0 z-30 bg-[#FDF8F2]/90 backdrop-blur-md border-b-2 border-[#3B1E12]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between">
          <a href="#inicio" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="Cake's Gabriel"
              className="w-11 h-11 md:w-13 md:h-13 object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <div>
              <span className="font-display font-extrabold text-lg md:text-xl text-[#3B1E12] block leading-none">
                Cake&apos;s Gabriel
              </span>
              <span className="text-[11px] font-medium text-[#5C3422]">
                Pastelería Artesanal
              </span>
            </div>
          </a>

          {/* Navegación exclusiva de Escritorio / Web */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#3B1E12]">
            <a href="#catalogo" className="hover:text-[#68A8E8] transition-colors">
              Catálogo
            </a>
            <a href="#eventos" className="hover:text-[#68A8E8] transition-colors">
              Eventos
            </a>
            <a href="#arreglos" className="hover:text-[#68A8E8] transition-colors">
              Detalles y Arreglos
            </a>
            <a href="#garantia" className="hover:text-[#68A8E8] transition-colors">
              Calidad
            </a>
            <a href="#contacto" className="hover:text-[#68A8E8] transition-colors">
              Horarios y Ubicación
            </a>
          </nav>

          {/* Botón rápido de WhatsApp */}
          <a
            href={urlWhatsappGeneral}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#3B1E12] hover:bg-[#5C3422] text-[#FDF8F2] text-xs sm:text-sm font-bold px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full border-2 border-[#3B1E12] shadow-[2px_2px_0px_#68A8E8] transition-transform active:translate-y-0.5"
          >
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
            <span>Pedir ahora</span>
          </a>
        </div>
      </header>

      {/* BARRA INFERIOR ESTILO APP NATIVA (Solo visible en móviles < 768px) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FDF8F2]/95 backdrop-blur-md border-t-2 border-[#3B1E12] px-2 py-1.5 shadow-[0_-4px_16px_rgba(59,30,18,0.08)]"
      >
        <div className="grid grid-cols-5 items-center text-center">
          <a
            href="#inicio"
            className="flex flex-col items-center justify-center py-1 text-[#3B1E12] active:text-[#68A8E8]"
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Inicio</span>
          </a>
          <a
            href="#catalogo"
            className="flex flex-col items-center justify-center py-1 text-[#3B1E12] active:text-[#68A8E8]"
          >
            <CakeSlice className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Catálogo</span>
          </a>
          <a
            href="#eventos"
            className="flex flex-col items-center justify-center py-1 text-[#3B1E12] active:text-[#68A8E8]"
          >
            <CalendarHeart className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Eventos</span>
          </a>
          <a
            href="#arreglos"
            className="flex flex-col items-center justify-center py-1 text-[#3B1E12] active:text-[#68A8E8]"
          >
            <Gift className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Arreglos</span>
          </a>
          <a
            href="#contacto"
            className="flex flex-col items-center justify-center py-1 text-[#3B1E12] active:text-[#68A8E8]"
          >
            <MapPin className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">Ubícanos</span>
          </a>
        </div>
      </nav>
    </>
  );
}