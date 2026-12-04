import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Sparkles, X, XCircle } from 'lucide-react';
import type { EstadoDisponibilidad, Producto, ProductoVariante } from '../../types/catalogo';
import { crearUrlWhatsApp, formatearPrecio, mensajePedidoProducto } from '../../utils/whatsapp';
import { IconoWhatsApp } from './IconosSociales';

interface ModalProductoProps {
  producto: Producto | null;
  whatsappNumero: string;
  onCerrar: () => void;
}

function badgeEstado(estado: EstadoDisponibilidad) {
  switch (estado) {
    case 'disponible':
      return {
        texto: 'Disponible',
        clases: 'bg-emerald-100 text-emerald-950 border-emerald-800',
        Icono: CheckCircle2,
      };
    case 'agotado':
      return {
        texto: 'Agotado',
        clases: 'bg-amber-100 text-amber-950 border-amber-800',
        Icono: Clock,
      };
    case 'no_disponible':
    default:
      return {
        texto: 'No disponible',
        clases: 'bg-rose-100 text-rose-950 border-rose-800',
        Icono: XCircle,
      };
  }
}

export function ModalProducto({ producto, whatsappNumero, onCerrar }: ModalProductoProps) {
  const [varianteSeleccionadaId, setVarianteSeleccionadaId] = useState<string | null>(null);

  useEffect(() => {
    if (!producto) {
      setVarianteSeleccionadaId(null);
      return;
    }
    const variantes = producto.producto_variantes || [];
    const primeraDisponible = variantes.find((v) => v.estado === 'disponible') || variantes[0];
    setVarianteSeleccionadaId(primeraDisponible ? primeraDisponible.id : null);
  }, [producto]);

  useEffect(() => {
    if (!producto) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function manejarTeclado(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onCerrar();
      }
    }

    window.addEventListener('keydown', manejarTeclado);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', manejarTeclado);
    };
  }, [producto, onCerrar]);

  if (!producto) return null;

  const variantes: ProductoVariante[] = producto.producto_variantes || [];
  const varianteActiva =
    variantes.find((v) => v.id === varianteSeleccionadaId) || variantes[0] || null;

  const estadoActual: EstadoDisponibilidad = varianteActiva ? varianteActiva.estado : 'disponible';
  const puedePedir = estadoActual === 'disponible';
  const infoEstado = badgeEstado(estadoActual);
  const EstadoIcono = infoEstado.Icono;

  const textoMensaje = varianteActiva
    ? mensajePedidoProducto(producto.nombre, varianteActiva.etiqueta_tamano, varianteActiva.precio)
    : mensajePedidoProducto(producto.nombre);

  const urlWhatsapp = crearUrlWhatsApp(whatsappNumero, textoMensaje);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-producto"
      onClick={onCerrar}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#3B1E12]/70 backdrop-blur-xs p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[92dvh] flex flex-col bg-[#FDF8F2] text-[#3B1E12] rounded-t-[2rem] sm:rounded-[2rem] border-t-2 sm:border-2 border-[#3B1E12] shadow-[0_-8px_30px_rgba(59,30,18,0.25)] sm:shadow-[8px_8px_0px_#3B1E12] overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 bg-[#F5EAE0] border-b-2 border-[#3B1E12]">
          <div className="flex items-center gap-2 min-w-0">
            {producto.categorias?.nombre && (
              <span className="px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider rounded-full bg-[#E8F3FD] text-[#3B1E12] border border-[#3B1E12] truncate">
                {producto.categorias.nombre}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold rounded-full border shrink-0 ${infoEstado.clases}`}
            >
              <EstadoIcono className="w-3.5 h-3.5" />
              {infoEstado.texto}
            </span>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar ventana del producto"
            className="ml-3 w-10 h-10 rounded-full bg-white hover:bg-[#3B1E12] text-[#3B1E12] hover:text-[#FDF8F2] border-2 border-[#3B1E12] shadow-[2px_2px_0px_#3B1E12] flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68A8E8]"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
            <div className="sm:col-span-5">
              <div className="aspect-square rounded-2xl overflow-hidden bg-[#F5EAE0] border-2 border-[#3B1E12] shadow-[4px_4px_0px_#3B1E12]">
                {producto.imagen_url ? (
                  <img
                    src={producto.imagen_url}
                    alt={producto.nombre}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-[#5C3422]">
                    <Sparkles className="w-8 h-8 mb-2 text-[#68A8E8]" />
                    <span className="text-xs font-semibold">Cake&apos;s Gabriel</span>
                  </div>
                )}
              </div>
            </div>

            <div className="sm:col-span-7 space-y-4">
              <div>
                <h3
                  id="titulo-modal-producto"
                  className="font-display font-extrabold text-2xl sm:text-[1.7rem] text-[#3B1E12] leading-tight"
                >
                  {producto.nombre}
                </h3>
                <p className="mt-2 text-sm sm:text-base text-[#5C3422] leading-relaxed">
                  {producto.descripcion}
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[#3B1E12]">
                    Elige el tamaño o presentación:
                  </span>
                  {varianteActiva && (
                    <span className="font-display font-extrabold text-xl text-[#3B1E12] tabular-nums shrink-0">
                      {formatearPrecio(varianteActiva.precio)}
                    </span>
                  )}
                </div>

                {variantes.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {variantes.map((variante) => {
                      const activa = variante.id === varianteActiva?.id;
                      const badge = badgeEstado(variante.estado);
                      return (
                        <button
                          key={variante.id}
                          type="button"
                          onClick={() => setVarianteSeleccionadaId(variante.id)}
                          aria-pressed={activa}
                          className={`text-left p-3 rounded-xl border-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68A8E8] ${
                            activa
                              ? 'bg-[#E8F3FD] border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] -translate-y-0.5'
                              : 'bg-white border-[#3B1E12]/35 hover:border-[#3B1E12]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-sm text-[#3B1E12]">
                              {variante.etiqueta_tamano}
                            </span>
                            <span className="font-extrabold text-sm text-[#3B1E12] tabular-nums">
                              {formatearPrecio(variante.precio)}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center justify-between gap-2">
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${badge.clases}`}
                            >
                              {badge.texto}
                            </span>
                            {activa && (
                              <span className="text-[11px] font-extrabold text-[#3B1E12]">
                                Seleccionado
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-[#5C3422] bg-white p-3 rounded-xl border border-[#3B1E12]/20">
                    Consulta tamaños y precios disponibles directamente por WhatsApp.
                  </p>
                )}

                {!puedePedir && varianteActiva && (
                  <p className="text-xs font-bold text-[#5C3422] bg-[#F5EAE0] px-3 py-2 rounded-xl border border-[#3B1E12]/25">
                    Este tamaño figura como {infoEstado.texto.toLowerCase()} por el momento. Selecciona
                    otro tamaño disponible si deseas pedir ahora.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-4 bg-white border-t-2 border-[#3B1E12]">
          {puedePedir ? (
            <a
              href={urlWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5b] text-[#3B1E12] font-extrabold text-sm sm:text-base px-6 py-3.5 rounded-2xl border-2 border-[#3B1E12] shadow-[4px_4px_0px_#3B1E12] transition-transform active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12]"
            >
              <IconoWhatsApp className="w-5 h-5 text-[#3B1E12]" />
              <span>
                Pedir por WhatsApp
                {varianteActiva ? ` · ${varianteActiva.etiqueta_tamano}` : ''}
              </span>
            </a>
          ) : (
            <button
              type="button"
              disabled
              className="w-full inline-flex items-center justify-center gap-2 bg-[#F5EAE0] text-[#5C3422] font-extrabold text-sm sm:text-base px-6 py-3.5 rounded-2xl border-2 border-[#3B1E12]/35 cursor-not-allowed"
            >
              <span>Tamaño no disponible por el momento</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}