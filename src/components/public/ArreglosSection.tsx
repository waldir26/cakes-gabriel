import { CheckCircle2, Clock, Gift, Sparkles, XCircle } from 'lucide-react';
import type { Arreglo, EstadoDisponibilidad } from '../../types/catalogo';
import { crearUrlWhatsApp, formatearPrecio, mensajeConsultaServicio } from '../../utils/whatsapp';
import { IconoWhatsApp } from './IconosSociales';

interface ArreglosSectionProps {
  arreglos: Arreglo[];
  whatsappNumero: string;
  cargando: boolean;
}

function estadoArregloBadge(estado: EstadoDisponibilidad) {
  switch (estado) {
    case 'disponible':
      return {
        texto: 'Disponible',
        clases: 'bg-emerald-100 text-emerald-900 border-emerald-700',
        Icono: CheckCircle2,
      };
    case 'agotado':
      return {
        texto: 'Agotado',
        clases: 'bg-amber-100 text-amber-950 border-amber-700',
        Icono: Clock,
      };
    case 'no_disponible':
    default:
      return {
        texto: 'No disponible',
        clases: 'bg-rose-100 text-rose-900 border-rose-700',
        Icono: XCircle,
      };
  }
}

export function ArreglosSection({ arreglos, whatsappNumero, cargando }: ArreglosSectionProps) {
  return (
    <section id="arreglos" className="bg-[#F5EAE0] py-14 md:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-9">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-white text-[#3B1E12] border-2 border-[#3B1E12] shadow-[2px_2px_0px_#3B1E12] mb-3">
            <Gift className="w-3.5 h-3.5 text-[#68A8E8]" />
            Detalles y Arreglos
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#3B1E12]">
            Detalles y arreglos para cualquier evento
          </h2>
          <p className="text-[#5C3422] text-sm sm:text-base mt-2">
            Complementa tu celebración o sorprende a alguien especial con nuestros arreglos y
            detalles dulces.
          </p>
        </div>

        {cargando ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 rounded-3xl bg-white/70 border-2 border-[#3B1E12]/20 animate-pulse"
              />
            ))}
          </div>
        ) : arreglos.length === 0 ? (
          <div className="card-artesanal rounded-3xl p-8 text-center">
            <p className="font-display font-bold text-xl text-[#3B1E12]">
              Detalles y arreglos disponibles bajo consulta
            </p>
            <p className="text-sm text-[#5C3422] mt-1">
              Escríbenos por WhatsApp para armar un detalle a la medida de tu evento.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {arreglos.map((arreglo) => {
              const badge = estadoArregloBadge(arreglo.estado);
              const EstadoIcono = badge.Icono;
              const urlWsp = crearUrlWhatsApp(
                whatsappNumero,
                mensajeConsultaServicio(arreglo.titulo, 'Arreglo')
              );

              return (
                <article
                  key={arreglo.id}
                  className="card-artesanal rounded-3xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[4/3] bg-[#FDF8F2] border-b-2 border-[#3B1E12] overflow-hidden">
                      {arreglo.imagen_url ? (
                        <img
                          src={arreglo.imagen_url}
                          alt={arreglo.titulo}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[#5C3422]">
                          <Sparkles className="w-8 h-8 text-[#68A8E8] mb-1" />
                          <span className="text-xs font-bold">Cake&apos;s Gabriel</span>
                        </div>
                      )}

                      <span
                        className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold border ${badge.clases}`}
                      >
                        <EstadoIcono className="w-3.5 h-3.5" />
                        {badge.texto}
                      </span>
                    </div>

                    <div className="p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display font-bold text-xl text-[#3B1E12]">
                          {arreglo.titulo}
                        </h3>
                        {arreglo.precio_referencia !== null && (
                          <span className="font-display font-extrabold text-base text-[#3B1E12] shrink-0 bg-[#E8F3FD] px-2.5 py-0.5 rounded-lg border border-[#3B1E12]">
                            {formatearPrecio(arreglo.precio_referencia)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-[#5C3422] mt-2 leading-relaxed">
                        {arreglo.descripcion}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5">
                    <a
                      href={urlWsp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#FDF8F2] hover:bg-[#25D366] text-[#3B1E12] font-extrabold text-xs sm:text-sm py-3 px-4 rounded-2xl border-2 border-[#3B1E12] transition-colors"
                    >
                      <IconoWhatsApp className="w-4 h-4 text-[#25D366]" />
                      <span>Pedir detalle por WhatsApp</span>
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}