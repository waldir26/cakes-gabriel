import { ArrowDown } from 'lucide-react';
import { crearUrlWhatsApp } from '../../utils/whatsapp';
import { EntradaAnimada } from './EntradaAnimada';
import { IconoWhatsApp } from './IconosSociales';

interface HeroSectionProps {
  whatsappNumero: string;
}

export function HeroSection({ whatsappNumero }: HeroSectionProps) {
  const urlWhatsapp = crearUrlWhatsApp(
    whatsappNumero,
    "¡Hola Cake's Gabriel! Vi su catálogo web y me gustaría consultar por un pedido."
  );

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-[#FDF8F2] pt-8 pb-12 md:pt-16 md:pb-20"
    >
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
          <EntradaAnimada
            direccion="izquierda"
            retrasoMs={80}
            inmediato
            className="md:col-span-7 text-center md:text-left order-2 md:order-1"
          >
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[3.35rem] text-[#3B1E12] leading-[1.12] tracking-tight mb-5">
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
              Explora nuestro catálogo de pasteles, flanes, galletas y más. Elige el tamaño que
              mejor se adapte a tu celebración y coordina tu pedido directo por WhatsApp de forma
              rápida y sencilla.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-3.5">
              <a
                href="#catalogo"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] text-[#3B1E12] font-extrabold text-sm sm:text-base px-6 py-3.5 rounded-2xl border-2 border-[#3B1E12] shadow-[4px_4px_0px_#3B1E12] transition-all hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FDF8F2]"
              >
                <span>Ver catálogo dulce</span>
                <ArrowDown className="w-4 h-4" />
              </a>

              <a
                href={urlWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F5EAE0] text-[#3B1E12] font-bold text-sm sm:text-base px-6 py-3.5 rounded-2xl border-2 border-[#3B1E12] shadow-[4px_4px_0px_#3B1E12] transition-all hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FDF8F2]"
              >
                <IconoWhatsApp className="w-5 h-5 text-[#25D366]" />
                <span>Escribir al WhatsApp</span>
              </a>
            </div>
          </EntradaAnimada>

          <EntradaAnimada
            direccion="derecha"
            retrasoMs={160}
            inmediato
            className="md:col-span-5 flex justify-center order-1 md:order-2"
          >
            <div className="relative w-72 sm:w-80 md:w-full max-w-[400px] pt-6 pb-4">
              <svg
                viewBox="0 0 400 390"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="pointer-events-none absolute inset-0 z-0 w-full h-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <filter id="efectoTrazoArte" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow
                      dx="4"
                      dy="6"
                      stdDeviation="5"
                      floodColor="#3B1E12"
                      floodOpacity="0.24"
                    />
                  </filter>
                </defs>

                <path
                  d="M112 52C195 32 308 62 344 146C374 216 356 292 332 344C230 356 125 352 46 344"
                  fill="url(#rellenoSuaveHero)"
                  fillOpacity="0.32"
                />

                <path
                  d="M118 63C192 45 294 72 328 150C354 212 339 282 318 330C226 341 130 338 56 330"
                  stroke="#68A8E8"
                  strokeWidth="3"
                  strokeDasharray="10 7"
                  strokeLinecap="round"
                  opacity="0.75"
                />

                <path
                  d="M112 52C195 32 308 62 344 146C374 216 356 292 332 344C230 356 125 352 46 344"
                  stroke="#3B1E12"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  filter="url(#efectoTrazoArte)"
                />

                <defs>
                  <linearGradient
                    id="rellenoSuaveHero"
                    x1="60"
                    y1="50"
                    x2="355"
                    y2="345"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop stopColor="#E8F3FD" />
                    <stop offset="1" stopColor="#F5EAE0" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="relative z-10 px-2 flex items-center justify-center">
                <img
                  src="/logo.png"
                  alt="Logo de Cake's Gabriel - Creamos sonrisas con un dulce sabor"
                  className="w-full h-auto object-contain drop-shadow-[0_12px_20px_rgba(59,30,18,0.18)]"
                />
              </div>
            </div>
          </EntradaAnimada>
        </div>
      </div>
    </section>
  );
}