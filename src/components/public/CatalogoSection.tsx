import { useEffect, useMemo, useState } from 'react';
import { CakeSlice, CheckCircle2, ChevronDown, Clock, Sparkles, XCircle } from 'lucide-react';
import type { Categoria, EstadoDisponibilidad, Producto } from '../../types/catalogo';
import { formatearPrecio } from '../../utils/whatsapp';

const LIMITE_INICIAL = 6;
const PASO_CARGA = 6;

interface CatalogoSectionProps {
  categorias: Categoria[];
  productos: Producto[];
  cargando: boolean;
  onSeleccionarProducto: (producto: Producto) => void;
}

interface GrupoCategoria {
  id: string;
  nombre: string;
  productos: Producto[];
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
      clases: 'bg-emerald-100 text-emerald-950 border-emerald-800',
      Icono: CheckCircle2,
    };
  }

  if (variantes.some((v) => v.estado === 'disponible')) {
    return {
      texto: 'Disponible',
      clases: 'bg-emerald-100 text-emerald-950 border-emerald-800',
      Icono: CheckCircle2,
    };
  }

  if (variantes.some((v) => v.estado === 'agotado')) {
    return {
      texto: 'Agotado',
      clases: 'bg-amber-100 text-amber-950 border-amber-800',
      Icono: Clock,
    };
  }

  const estadoUnico: EstadoDisponibilidad = variantes[0].estado;
  if (estadoUnico === 'agotado') {
    return {
      texto: 'Agotado',
      clases: 'bg-amber-100 text-amber-950 border-amber-800',
      Icono: Clock,
    };
  }

  return {
    texto: 'No disponible',
    clases: 'bg-rose-100 text-rose-950 border-rose-800',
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
  const [visiblesPorGrupo, setVisiblesPorGrupo] = useState<Record<string, number>>({});

  useEffect(() => {
    setVisiblesPorGrupo({});
  }, [categoriaActiva]);

  const gruposVisibles = useMemo<GrupoCategoria[]>(() => {
    if (categoriaActiva !== 'todos') {
      const cat = categorias.find((c) => c.id === categoriaActiva);
      const filtrados = productos.filter((p) => p.categoria_id === categoriaActiva);
      return [
        {
          id: categoriaActiva,
          nombre: cat?.nombre || 'Productos',
          productos: filtrados,
        },
      ];
    }

    const grupos: GrupoCategoria[] = [];

    for (const cat of categorias) {
      const deCategoria = productos.filter((p) => p.categoria_id === cat.id);
      if (deCategoria.length > 0) {
        grupos.push({
          id: cat.id,
          nombre: cat.nombre,
          productos: deCategoria,
        });
      }
    }

    const idsCategorias = new Set(categorias.map((c) => c.id));
    const sinCategoria = productos.filter(
      (p) => !p.categoria_id || !idsCategorias.has(p.categoria_id)
    );
    if (sinCategoria.length > 0) {
      grupos.push({
        id: 'sin-categoria',
        nombre: 'Otros productos',
        productos: sinCategoria,
      });
    }

    return grupos;
  }, [categorias, productos, categoriaActiva]);

  function expandirGrupo(grupoId: string) {
    setVisiblesPorGrupo((prev) => ({
      ...prev,
      [grupoId]: (prev[grupoId] ?? LIMITE_INICIAL) + PASO_CARGA,
    }));
  }

  function renderTarjetaProducto(producto: Producto) {
    const variantes = producto.producto_variantes || [];
    const tieneMultiplesOpciones = variantes.length > 1;
    const precios = variantes.map((v) => v.precio);
    const precioMenor = precios.length > 0 ? Math.min(...precios) : null;
    const estado = resumenEstadoProducto(producto);
    const EstadoIcono = estado.Icono;

    return (
      <button
        key={producto.id}
        type="button"
        onClick={() => onSeleccionarProducto(producto)}
        aria-label={`${producto.nombre} — ${estado.texto}, ${
          precioMenor !== null
            ? tieneMultiplesOpciones
              ? `desde ${formatearPrecio(precioMenor)}`
              : `precio ${formatearPrecio(precioMenor)}`
            : 'consultar precio'
        }`}
        className="card-artesanal rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col text-left cursor-pointer group min-w-0 active:scale-[0.99] transition-transform duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68A8E8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EAE0]"
      >
        <div className="w-full relative aspect-square sm:aspect-[4/3] bg-[#FDF8F2] border-b-2 border-[#3B1E12] overflow-hidden">
          {producto.imagen_url ? (
            <img
              src={producto.imagen_url}
              alt={producto.nombre}
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[#5C3422] p-2 text-center">
              <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-[#68A8E8] mb-1" />
              <span className="text-[11px] sm:text-xs font-bold">Cake&apos;s Gabriel</span>
            </div>
          )}

          <span
            className={`absolute top-2 left-2 sm:top-3 sm:left-3 inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-extrabold border ${estado.clases}`}
          >
            <EstadoIcono className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="truncate">{estado.texto}</span>
          </span>

          {producto.categorias?.nombre && (
            <span className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 max-w-[85%] truncate px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-extrabold bg-[#FDF8F2] text-[#3B1E12] border border-[#3B1E12]">
              {producto.categorias.nombre}
            </span>
          )}
        </div>

        <div className="w-full p-3 sm:p-5 flex-1 flex flex-col justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <h3 className="font-display font-bold text-[13px] sm:text-xl text-[#3B1E12] group-hover:text-[#2b6cb0] transition-colors leading-tight sm:leading-snug line-clamp-2 break-words">
              {producto.nombre}
            </h3>
            <p className="text-[11px] sm:text-sm text-[#5C3422] mt-1 line-clamp-2 leading-snug sm:leading-relaxed">
              {producto.descripcion}
            </p>
          </div>

          <div className="pt-2.5 sm:pt-3 border-t border-[#3B1E12]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="block text-[10px] sm:text-[11px] font-semibold text-[#5C3422] truncate">
                {tieneMultiplesOpciones ? `${variantes.length} tamaños · Desde` : 'Precio'}
              </span>
              <span className="font-display font-extrabold text-sm sm:text-lg text-[#3B1E12] tabular-nums">
                {precioMenor !== null ? formatearPrecio(precioMenor) : 'Consultar'}
              </span>
            </div>

            <span className="w-full sm:w-auto justify-center inline-flex items-center px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-[#E8F3FD] text-[#3B1E12] text-[11px] sm:text-xs font-extrabold border-2 border-[#3B1E12] shrink-0">
              Seleccionar
            </span>
          </div>
        </div>
      </button>
    );
  }

  return (
    <section
      id="catalogo"
      className="bg-[#F5EAE0] py-12 md:py-20 scroll-mt-16 md:scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-white text-[#3B1E12] border-2 border-[#3B1E12] shadow-[2px_2px_0px_#3B1E12] mb-3">
              <CakeSlice className="w-3.5 h-3.5 text-[#68A8E8]" />
              Catálogo Dulce
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-[#3B1E12] tracking-tight">
              Nuestros productos
            </h2>
            <p className="text-[#5C3422] text-xs sm:text-base mt-1.5 max-w-2xl leading-relaxed">
              Pasteles, flanes, galletas y más.{' '}
              <strong className="text-[#3B1E12] font-bold">
                Toca cualquier producto para ver detalles
              </strong>{' '}
              y pedir directamente por WhatsApp.
            </p>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Filtrar productos por categoría"
          className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar pb-3 mb-5 sm:mb-7"
        >
          <button
            type="button"
            role="tab"
            aria-selected={categoriaActiva === 'todos'}
            onClick={() => setCategoriaActiva('todos')}
            className={`shrink-0 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold border-2 border-[#3B1E12] transition-[transform,background-color] duration-150 ease-out active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EAE0] ${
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
                role="tab"
                aria-selected={activa}
                onClick={() => setCategoriaActiva(cat.id)}
                className={`shrink-0 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold border-2 border-[#3B1E12] transition-[transform,background-color] duration-150 ease-out active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EAE0] ${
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

        {cargando ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-64 sm:h-80 rounded-2xl sm:rounded-3xl bg-white/75 border-2 border-[#3B1E12]/20 animate-pulse p-3 sm:p-4"
              />
            ))}
          </div>
        ) : productos.length === 0 ||
          gruposVisibles.every((grupo) => grupo.productos.length === 0) ? (
          <div className="card-artesanal rounded-3xl p-8 text-center">
            <p className="font-display font-bold text-xl text-[#3B1E12]">
              Aún no hay productos en esta categoría
            </p>
            <p className="text-sm text-[#5C3422] mt-1">
              Prueba seleccionando otra categoría o revisa más tarde.
            </p>
          </div>
        ) : (
          <div className="space-y-10 sm:space-y-12">
            {gruposVisibles.map((grupo) => {
              const limiteGrupo = visiblesPorGrupo[grupo.id] ?? LIMITE_INICIAL;
              const productosGrupoVisibles = grupo.productos.slice(0, limiteGrupo);
              const hayMasEnGrupo = grupo.productos.length > productosGrupoVisibles.length;

              return (
                <div key={grupo.id} className="space-y-4 sm:space-y-5">
                  {categoriaActiva === 'todos' && (
                    <div className="flex items-center gap-3">
                      <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#3B1E12] tracking-tight shrink-0">
                        {grupo.nombre}
                      </h3>
                      <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-white text-[#3B1E12] border border-[#3B1E12] tabular-nums shrink-0">
                        {grupo.productos.length}
                      </span>
                      <div className="h-0.5 flex-1 bg-[#3B1E12]/15 rounded-full" />
                    </div>
                  )}

                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
                    {productosGrupoVisibles.map((producto) => renderTarjetaProducto(producto))}
                  </div>

                  {hayMasEnGrupo && (
                    <div className="pt-2 flex flex-col items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => expandirGrupo(grupo.id)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-white hover:bg-[#FDF8F2] text-[#3B1E12] text-xs sm:text-sm font-extrabold border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] transition-[transform,background-color] duration-150 ease-out active:translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EAE0]"
                      >
                        <span>
                          {categoriaActiva === 'todos'
                            ? `Mostrar más de ${grupo.nombre}`
                            : 'Mostrar más'}
                        </span>
                        <ChevronDown className="w-4 h-4 text-[#1D5FA7]" />
                      </button>
                      <span className="text-[11px] sm:text-xs font-semibold text-[#5C3422] tabular-nums">
                        Mostrando {productosGrupoVisibles.length} de {grupo.productos.length}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}