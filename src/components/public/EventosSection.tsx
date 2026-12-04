import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarHeart, Sparkles, X } from 'lucide-react';
import type { Evento } from '../../types/catalogo';
import { crearUrlWhatsApp, mensajeConsultaServicio } from '../../utils/whatsapp';
import { IconoWhatsApp } from './IconosSociales';

interface EventosSectionProps {
  eventos: Evento[];
  whatsappNumero: string;
  cargando: boolean;
}

export function EventosSection({ eventos, whatsappNumero, cargando }: EventosSectionProps) {
  const [eventoActivo, setEventoActivo] = useState<Evento | null>(null);

  useEffect(() => {
    if (!eventoActivo) return;

    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;

    const prevHtmlOverflow = html.style.overflow;
    const prevHtmlScrollBehavior = html.style.scrollBehavior;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;
    const prevBodyWidth = body.style.width;
    const prevBodyScrollBehavior = body.style.scrollBehavior;

    html.style.overflow = 'hidden';
    html.style.scrollBehavior = 'auto';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.width = '100%';
    body.style.scrollBehavior = 'auto';

    function manejarTeclado(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setEventoActivo(null);
      }
    }

    window.addEventListener('keydown', manejarTeclado);

    return () => {
      window.removeEventListener('keydown', manejarTeclado);
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;

      window.scrollTo({
        top: scrollY,
        left: 0,
        behavior: 'instant' as ScrollBehavior,
      });

      requestAnimationFrame(() => {
        html.style.scrollBehavior = prevHtmlScrollBehavior;
        body.style.scrollBehavior = prevBodyScrollBehavior;
      });
    };
  }, [eventoActivo]);

  const urlWhatsappEvento = eventoActivo
    ? crearUrlWhatsApp(
        whatsappNumero,
        mensajeConsultaServicio(eventoActivo.titulo, 'Evento')
      )
    : '';

  const urlWhatsappCotizacion = crearUrlWhatsApp(
    whatsappNumero,
    "¡Hola Cake's Gabriel! Me gustaría consultar disponibilidad y opciones para un evento."
  );

  const modalPortal = eventoActivo
    ? createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-evento"
          onClick={() => setEventoActivo(null)}
          style={{ zIndex: 9999 }}
          className="fixed inset-0 flex items-center justify-center bg-[#241008]/85 backdrop-blur-xs p-4 overscroll-none touch-none"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[88dvh] flex flex-col bg-[#FDF8F2] text-[#3B1E12] rounded-[2rem] border-2 border-[#3B1E12] shadow-[6px_6px_0px_#140804] overflow-hidden touch-auto"
          >
            <div className="flex items-center justify-between px-5 py-4 bg-[#F5EAE0] border-b-2 border-[#3B1E12] shrink-0">
              <span className="text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E8F3FD] border border-[#3B1E12]">
                Información de Evento
              </span>
              <button
                type="button"
                onClick={() => setEventoActivo(null)}
                aria-label="Cerrar información del evento"
                className="w-10 h-10 rounded-full bg-white hover:bg-[#3B1E12] text-[#3B1E12] hover:text-[#FDF8F2] border-2 border-[#3B1E12] shadow-[2px_2px_0px_#3B1E12] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68A8E8]"
              >
                <X className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>

            <div className="overflow-y-auto overscroll-contain touch-pan-y p-5 sm:p-6 space-y-4">
              {eventoActivo.imagen_url && (
                <div className="rounded-2xl overflow-hidden border-2 border-[#3B1E12] bg-[#F5EAE0] flex items-center justify-center">
                  <img
                    src={eventoActivo.imagen_url}
                    alt={eventoActivo.titulo}
                    className="w-full h-auto max-h-[55vh] object-contain"
                  />
                </div>
              )}

              <div>
                <h3
                  id="titulo-modal-evento"
                  className="font-display font-extrabold text-2xl text-[#3B1E12] tracking-tight"
                >
                  {eventoActivo.titulo}
                </h3>
                <p className="text-sm font-semibold text-[#5C3422] mt-1 leading-relaxed">
                  {eventoActivo.resumen}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white border-2 border-[#3B1E12]/20 text-sm text-[#3B1E12] whitespace-pre-line leading-relaxed">
                {eventoActivo.detalles}
              </div>
            </div>

            <div className="px-5 py-4 bg-white border-t-2 border-[#3B1E12] shrink-0">
              <a
                href={urlWhatsappEvento}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-[#3B1E12] font-extrabold text-sm sm:text-base px-6 py-3.5 rounded-2xl border-2 border-[#3B1E12] shadow-[4px_4px_0px_#3B1E12] transition-transform active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12]"
              >
                <IconoWhatsApp className="w-5 h-5 text-[#3B1E12]" />
                <span>Consultar este evento por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <section id="eventos" className="bg-[#FDF8F2] py-14 md:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-9">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E8F3FD] text-[#3B1E12] border-2 border-[#3B1E12] shadow-[2px_2px_0px_#3B1E12] mb-3">
            <CalendarHeart className="w-3.5 h-3.5 text-[#68A8E8]" />
            Celebraciones Especiales
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#3B1E12] tracking-tight">
            Opciones para bodas, cumpleaños, bautizos y más
          </h2>
          <p className="text-[#5C3422] text-sm sm:text-base mt-2 leading-relaxed">
            Ofrecemos propuestas pensadas para acompañar tus momentos importantes. Toca cualquier
            tarjeta para conocer más detalles.
          </p>
        </div>

        {cargando ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 rounded-3xl bg-[#F5EAE0] border-2 border-[#3B1E12]/20 animate-pulse"
              />
            ))}
          </div>
        ) : eventos.length === 0 ? (
          <div className="card-artesanal rounded-3xl p-8 text-center space-y-4">
            <div>
              <p className="font-display font-bold text-xl text-[#3B1E12]">
                Pronto publicaremos nuestros paquetes para eventos
              </p>
              <p className="text-sm text-[#5C3422] mt-1">
                Igual puedes escribirnos por WhatsApp para cotizar tu boda, cumpleaños o bautizo.
              </p>
            </div>
            <a
              href={urlWhatsappCotizacion}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-[#3B1E12] font-extrabold text-sm px-5 py-3 rounded-2xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] transition-transform active:translate-y-0.5"
            >
              <IconoWhatsApp className="w-4 h-4 text-[#3B1E12]" />
              <span>Cotizar evento por WhatsApp</span>
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {eventos.map((evento) => (
              <button
                key={evento.id}
                type="button"
                onClick={() => setEventoActivo(evento)}
                aria-label={`Ver información de ${evento.titulo}`}
                className="relative aspect-[4/4.3] w-full rounded-3xl overflow-hidden border-2 border-[#3B1E12] shadow-[4px_4px_0px_#3B1E12] hover:shadow-[6px_6px_0px_#3B1E12] hover:-translate-y-0.5 transition-all cursor-pointer group bg-[#3B1E12] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68A8E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FDF8F2]"
              >
                {evento.imagen_url ? (
                  <img
                    src={evento.imagen_url}
                    alt={evento.titulo}
                    className="w-full h-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#5C3422]">
                    <Sparkles className="w-10 h-10 text-[#68A8E8]" />
                  </div>
                )}

                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#241008]/95 via-[#241008]/45 to-transparent"
                  aria-hidden="true"
                />

                <div className="absolute inset-x-0 bottom-0 p-5 text-[#FDF8F2]">
                  <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#68A8E8] text-[#3B1E12] border border-[#3B1E12] mb-2">
                    Ver información
                  </span>
                  <h3 className="font-display font-extrabold text-2xl leading-tight">
                    {evento.titulo}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#F5EAE0] mt-1.5 line-clamp-2 leading-relaxed">
                    {evento.resumen}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {modalPortal}
    </section>
  );
}