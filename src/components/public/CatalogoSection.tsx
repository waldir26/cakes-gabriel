import { useMemo, useState } from 'react';
import { CakeSlice, CheckCircle2, Clock, Sparkles, XCircle } from 'lucide-react';
import type { Categoria, EstadoDisponibilidad, Producto } from '../../types/catalogo';
import { formatearPrecio } from '../../utils/whatsapp';

interface CatalogoSectionProps {
  categorias: Categoria[];
  productos: Producto[];
  cargando: boolean;
  onSeleccionarProducto: (producto: Producto) => void;
}

function resumenEstadoProducto(producto: Producto): {
  texto: string;
  clases: string;
  Icono: typeof CheckCircle2;
} {
  const variantes = producto.producto_variantes || [];
  if (variantes.length === 0) {
    return {
      texto: 'Disponible',
      clases: 'bg-emerald-100 text-emerald-900 border-emerald-700',
      Icono: CheckCircle2,
    };
  }

  const hayDisponible = variantes.some((v) => v.estado === 'disponible');
  if (hayDisponible) {
    return {
      texto: 'Disponible',
      clases: 'bg-emerald-100 text-emerald-900 border-emerald-700',
      Icono: CheckCircle2,
    };
  }

  const hayAgotado = variantes.some((v) => v.estado === 'agotado');
  if (hayAgotado) {
    return {
      texto: 'Agotado',
      clases: 'bg-amber-100 text-amber-950 border-amber-700',
      Icono: Clock,
    };
  }

  const estadoGeneral: EstadoDisponibilidad = variantes[0].estado;
  if (estadoGeneral === 'agotado') {
    return {
      texto: 'Agotado',
      clases: 'bg-amber-100 text-amber-950 border-amber-700',
      Icono: Clock,
    };
  }

  return {
    texto: 'No disponible',
    clases: 'bg-rose-100 text-rose-900 border-rose-700',
    Icono: XCircle,
  };
}

export function CatalogoSection({
  categorias,
  productos,
  cargando,
  onSeleccionarProducto,
}: CatalogoSectionProps) {
  const [categoriaActiva, setCategoriaActiva] = useState<string>('todos');

  const productosFiltrados = useMemo(() => {
    if (categoriaActiva === 'todos') return productos;
    return productos.filter((p) => p.categoria_id === categoriaActiva);
  }, [productos, categoriaActiva]);

  return (
    <section id="catalogo" className="bg-[#F5EAE0] py-14 md:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Encabezado de sección */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-white text-[#3B1E12] border-2 border-[#3B1E12] shadow-[2px_2px_0px_#3B1E12] mb-3">
              <CakeSlice className="w-3.5 h-3.5 text-[#68A8E8]" />
              Catálogo Dulce
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#3B1E12]">
              Nuestros productos
            </h2>
            <p className="text-[#5C3422] text-sm sm:text-base mt-1.5 max-w-2xl">
              Pasteles, flanes, galletas y más.{' '}
              <strong className="text-[#3B1E12] font-bold">
                Toca cualquier producto para elegir el tamaño que desees
              </strong>{' '}
              y pedir directamente por WhatsApp.
            </p>
          </div>
        </div>

        {/* Filtros por categoría (carrusel táctil en móvil, fila limpia en escritorio) */}
        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-3 mb-7">
          <button
            type="button"
            onClick={() => setCategoriaActiva('todos')}
            className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold border-2 border-[#3B1E12] transition-all cursor-pointer ${
              categoriaActiva === 'todos'
                ? 'bg-[#68A8E8] text-[#3B1E12] shadow-[3px_3px_0px_#3B1E12]'
                : 'bg-white text-[#3B1E12] hover:bg-[#FDF8F2]'
            }`}
          >
            Todos
          </button>

          {categorias.map((cat) => {
            const activa = categoriaActiva === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoriaActiva(cat.id)}
                className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold border-2 border-[#3B1E12] transition-all cursor-pointer ${
                  activa
                    ? 'bg-[#68A8E8] text-[#3B1E12] shadow-[3px_3px_0px_#3B1E12]'
                    : 'bg-white text-[#3B1E12] hover:bg-[#FDF8F2]'
                }`}
              >
                {cat.nombre}
              </button>
            );
          })}
        </div>

        {/* Estados de carga o vacío */}
        {cargando ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 rounded-3xl bg-white/70 border-2 border-[#3B1E12]/20 animate-pulse p-4"
              />
            ))}
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="card-artesanal rounded-3xl p-8 text-center">
            <p className="font-display font-bold text-xl text-[#3B1E12]">
              Aún no hay productos en esta categoría
            </p>
            <p className="text-sm text-[#5C3422] mt-1">
              Prueba seleccionando otra categoría o revisa más tarde.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {productosFiltrados.map((producto) => {
              const variantes = producto.producto_variantes || [];
              const precios = variantes.map((v) => v.precio);
              const precioMenor = precios.length > 0 ? Math.min(...precios) : null;
              const estado = resumenEstadoProducto(producto);
              const EstadoIcono = estado.Icono;

              return (
                <article
                  key={producto.id}
                  onClick={() => onSeleccionarProducto(producto)}
                  className="card-artesanal rounded-3xl overflow-hidden flex flex-col cursor-pointer group"
                >
                  {/* Fotografía */}
                  <div className="relative aspect-[4/3] bg-[#FDF8F2] border-b-2 border-[#3B1E12] overflow-hidden">
                    {producto.imagen_url ? (
                      <img
                        src={producto.imagen_url}
                        alt={producto.nombre}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#5C3422]">
                        <Sparkles className="w-8 h-8 text-[#68A8E8] mb-1" />
                        <span className="text-xs font-bold">Cake&apos;s Gabriel</span>
                      </div>
                    )}

                    {/* Etiqueta de estado */}
                    <span
                      className={`absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold border ${estado.clases}`}
                    >
                      <EstadoIcono className="w-3.5 h-3.5" />
                      {estado.texto}
                    </span>

                    {/* Etiqueta de categoría */}
                    {producto.categorias?.nombre && (
                      <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#FDF8F2] text-[#3B1E12] border border-[#3B1E12]">
                        {producto.categorias.nombre}
                      </span>
                    )}
                  </div>

                  {/* Información */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="font-display font-bold text-xl text-[#3B1E12] group-hover:text-[#2b6cb0] transition-colors">
                        {producto.nombre}
                      </h3>
                      <p className="text-sm text-[#5C3422] mt-1.5 line-clamp-2 leading-relaxed">
                        {producto.descripcion}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#3B1E12]/15 flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[11px] font-semibold text-[#5C3422]">
                          {variantes.length > 1
                            ? `${variantes.length} tamaños · Desde`
                            : 'Precio'}
                        </span>
                        <span className="font-display font-extrabold text-lg text-[#3B1E12]">
                          {precioMenor !== null ? formatearPrecio(precioMenor) : 'Consultar'}
                        </span>
                      </div>

                      <span className="inline-flex items-center px-3.5 py-2 rounded-xl bg-[#E8F3FD] text-[#3B1E12] text-xs font-extrabold border-2 border-[#3B1E12]">
                        Elegir tamaño
                      </span>
                    </div>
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