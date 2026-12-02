import { ArrowDown, MessageCircle, Sparkles } from 'lucide-react';
import { crearUrlWhatsApp } from '../../utils/whatsapp';

interface HeroSectionProps {
  eslogan: string;
  whatsappNumero: string;
}

export function HeroSection({ eslogan, whatsappNumero }: HeroSectionProps) {
  const urlWhatsapp = crearUrlWhatsApp(
    whatsappNumero,
    "¡Hola Cake's Gabriel! Vi su catálogo web y me gustaría consultar por un pedido."
  );

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-[#FDF8F2] pt-8 pb-12 md:pt-16 md:pb-20"
    >
      {/* Destellos decorativos sutiles en tonos del logo */}
      <div
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#68A8E8]/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/2 -right-24 w-80 h-80 rounded-full bg-[#C88A55]/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center">
          {/* COLUMNA IZQUIERDA: Descripción y acciones */}
          <div className="md:col-span-7 text-center md:text-left order-2 md:order-1">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8F3FD] border-2 border-[#3B1E12] text-[#3B1E12] text-xs sm:text-sm font-bold mb-5 shadow-[2px_2px_0px_#3B1E12]">
              <Sparkles className="w-4 h-4 text-[#68A8E8]" />
              <span>{eslogan}</span>
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[3.25rem] text-[#3B1E12] leading-[1.12] tracking-tight mb-4">
              Repostería hecha con{' '}
              <span className="relative inline-block text-[#3B1E12]">
                <span className="relative z-10">cariño y sabor</span>
                <span
                  className="absolute left-0 bottom-1 w-full h-3 bg-[#68A8E8]/45 -rotate-1 rounded-sm"
                  aria-hidden="true"
                />
              </span>{' '}
              para cada ocasión especial.
            </h1>

            <p className="text-[#5C3422] text-base sm:text-lg leading-relaxed max-w-xl mx-auto md:mx-0 mb-7">
              Explora nuestro catálogo de pasteles, flanes, galletas y arreglos personalizados.
              Elige el tamaño que mejor se adapte a tu celebración y haz tu pedido directo por
              WhatsApp de forma rápida y sencilla.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-3.5">
              <a
                href="#catalogo"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] text-[#3B1E12] font-extrabold text-sm sm:text-base px-6 py-3.5 rounded-2xl border-2 border-[#3B1E12] shadow-[4px_4px_0px_#3B1E12] transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Ver catálogo dulce</span>
                <ArrowDown className="w-4 h-4" />
              </a>

              <a
                href={urlWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F5EAE0] text-[#3B1E12] font-bold text-sm sm:text-base px-6 py-3.5 rounded-2xl border-2 border-[#3B1E12] shadow-[4px_4px_0px_#3B1E12] transition-all hover:-translate-y-0.5 active:translate-y-0"
              >
                <MessageCircle className="w-5 h-5 text-[#25D366]" />
                <span>Escribir al WhatsApp</span>
              </a>
            </div>
          </div>

          {/* COLUMNA DERECHA: Logo protagonista de Cake's Gabriel */}
          <div className="md:col-span-5 flex justify-center order-1 md:order-2">
            <div className="relative w-64 sm:w-76 md:w-full max-w-[380px]">
              {/* Marco orgánico detrás del logo */}
              <div
                className="absolute inset-3 bg-gradient-to-br from-[#F5EAE0] via-white to-[#E8F3FD] rounded-[2.5rem] rotate-3 border-2 border-[#3B1E12] shadow-[6px_6px_0px_#3B1E12]"
                aria-hidden="true"
              />
              <div className="relative p-4 sm:p-6 flex items-center justify-center">
                <img
                  src="/logo.png"
                  alt="Logo de Cake's Gabriel - Creamos sonrisas con un dulce sabor"
                  className="w-full h-auto object-contain drop-shadow-[0_10px_18px_rgba(59,30,18,0.16)]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}