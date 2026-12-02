import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CakeSlice,
  CalendarHeart,
  ChevronRight,
  ExternalLink,
  FolderPlus,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Save,
  Settings,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  actualizarCategoria,
  actualizarConfiguracionNegocio,
  actualizarEvento,
  actualizarProductoConVariantes,
  cerrarSesionAdmin,
  crearCategoria,
  crearEvento,
  crearProductoConVariantes,
  eliminarCategoria,
  eliminarEvento,
  eliminarProducto,
} from '../../services/adminService';
import { obtenerCatalogoPublico } from '../../services/catalogoService';
import { subirImagenCatalogo } from '../../services/storageService';
import type {
  Categoria,
  ConfiguracionNegocio,
  EstadoDisponibilidad,
  Evento,
  Producto,
} from '../../types/catalogo';
import { formatearPrecio } from '../../utils/whatsapp';

type PestanaAdmin = 'productos' | 'categorias' | 'eventos' | 'configuracion';

interface VarianteDraft {
  etiqueta_tamano: string;
  precio: string;
  estado: EstadoDisponibilidad;
}

const VARIANTE_VACIA: VarianteDraft = {
  etiqueta_tamano: 'Mediano',
  precio: '',
  estado: 'disponible',
};

export function DashboardAdmin() {
  const [pestana, setPestana] = useState<PestanaAdmin>('productos');
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [config, setConfig] = useState<ConfiguracionNegocio>({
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
  });

  // Estado formulario Categoría
  const [editCatId, setEditCatId] = useState<string | null>(null);
  const [catNombre, setCatNombre] = useState('');

  // Estado formulario Producto + Variantes
  const [editProdId, setEditProdId] = useState<string | null>(null);
  const [prodNombre, setProdNombre] = useState('');
  const [prodDescripcion, setProdDescripcion] = useState('');
  const [prodCategoriaId, setProdCategoriaId] = useState('');
  const [prodImagenUrl, setProdImagenUrl] = useState('');
  const [prodActivo, setProdActivo] = useState(true);
  const [prodVariantes, setProdVariantes] = useState<VarianteDraft[]>([
    { etiqueta_tamano: 'Pequeño', precio: '', estado: 'disponible' },
    { etiqueta_tamano: 'Mediano', precio: '', estado: 'disponible' },
  ]);

  // Estado formulario Evento
  const [editEvId, setEditEvId] = useState<string | null>(null);
  const [evTitulo, setEvTitulo] = useState('');
  const [evResumen, setEvResumen] = useState('');
  const [evDetalles, setEvDetalles] = useState('');
  const [evImagenUrl, setEvImagenUrl] = useState('');
  const [evActivo, setEvActivo] = useState(true);

  async function cargarDatos() {
    setCargando(true);
    try {
      const data = await obtenerCatalogoPublico();
      setCategorias(data.categorias);
      setProductos(data.productos);
      setEventos(data.eventos);
      setConfig(data.configuracion);
      if (!prodCategoriaId && data.categorias.length > 0) {
        setProdCategoriaId(data.categorias[0].id);
      }
    } catch (err) {
      setAviso({
        tipo: 'error',
        texto: err instanceof Error ? err.message : 'Error al cargar datos del panel.',
      });
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarDatos();
  }, []);

  function mostrarExito(texto: string) {
    setAviso({ tipo: 'ok', texto });
  }

  function mostrarError(err: unknown, fallback: string) {
    setAviso({ tipo: 'error', texto: err instanceof Error ? err.message : fallback });
  }

  async function manejarSubidaArchivo(
    archivo: File | undefined,
    carpeta: string,
    asignarUrl: (url: string) => void
  ) {
    if (!archivo) return;
    setGuardando(true);
    setAviso(null);
    try {
      const url = await subirImagenCatalogo(archivo, carpeta);
      asignarUrl(url);
      mostrarExito('Imagen subida correctamente.');
    } catch (err) {
      mostrarError(err, 'No se pudo subir la imagen.');
    } finally {
      setGuardando(false);
    }
  }

  // --- CATEGORÍAS ---
  function limpiarCategoriaForm() {
    setEditCatId(null);
    setCatNombre('');
  }

  function prepararEditarCategoria(cat: Categoria) {
    setEditCatId(cat.id);
    setCatNombre(cat.nombre);
  }

  async function guardarCategoria(e: FormEvent) {
    e.preventDefault();
    if (!catNombre.trim()) return;
    setGuardando(true);
    setAviso(null);
    try {
      const payload = { nombre: catNombre.trim() };
      if (editCatId) {
        await actualizarCategoria(editCatId, payload);
        mostrarExito('Categoría actualizada.');
      } else {
        await crearCategoria(payload);
        mostrarExito('Categoría creada.');
      }
      limpiarCategoriaForm();
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo guardar la categoría.');
    } finally {
      setGuardando(false);
    }
  }

  async function borrarCategoria(id: string) {
    if (!window.confirm('¿Eliminar esta categoría?')) return;
    setGuardando(true);
    setAviso(null);
    try {
      await eliminarCategoria(id);
      mostrarExito('Categoría eliminada.');
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo eliminar la categoría.');
    } finally {
      setGuardando(false);
    }
  }

  // --- PRODUCTOS ---
  function limpiarProductoForm() {
    setEditProdId(null);
    setProdNombre('');
    setProdDescripcion('');
    setProdCategoriaId(categorias[0]?.id || '');
    setProdImagenUrl('');
    setProdActivo(true);
    setProdVariantes([
      { etiqueta_tamano: 'Pequeño', precio: '', estado: 'disponible' },
      { etiqueta_tamano: 'Mediano', precio: '', estado: 'disponible' },
    ]);
  }

  function prepararEditarProducto(prod: Producto) {
    setEditProdId(prod.id);
    setProdNombre(prod.nombre);
    setProdDescripcion(prod.descripcion);
    setProdCategoriaId(prod.categoria_id || categorias[0]?.id || '');
    setProdImagenUrl(prod.imagen_url || '');
    setProdActivo(prod.activo);
    const vars = prod.producto_variantes || [];
    setProdVariantes(
      vars.length > 0
        ? vars.map((v) => ({
            etiqueta_tamano: v.etiqueta_tamano,
            precio: String(v.precio),
            estado: v.estado,
          }))
        : [{ ...VARIANTE_VACIA }]
    );
  }

  function actualizarFilaVariante(idx: number, campo: keyof VarianteDraft, valor: string) {
    setProdVariantes((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [campo]: valor } : item))
    );
  }

  function agregarFilaVariante() {
    setProdVariantes((prev) => [...prev, { ...VARIANTE_VACIA, etiqueta_tamano: 'Grande' }]);
  }

  function quitarFilaVariante(idx: number) {
    setProdVariantes((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  }

  async function guardarProducto(e: FormEvent) {
    e.preventDefault();
    if (!prodNombre.trim()) return;

    const variantesLimpias = prodVariantes
      .filter((v) => v.etiqueta_tamano.trim() && v.precio.trim() !== '')
      .map((v, idx) => ({
        etiqueta_tamano: v.etiqueta_tamano.trim(),
        precio: Number(v.precio) || 0,
        estado: v.estado,
        orden: idx,
      }));

    if (variantesLimpias.length === 0) {
      setAviso({
        tipo: 'error',
        texto: 'Agrega al menos un tamaño/presentación con su precio.',
      });
      return;
    }

    setGuardando(true);
    setAviso(null);
    try {
      const datosProd = {
        nombre: prodNombre.trim(),
        descripcion: prodDescripcion.trim(),
        categoria_id: prodCategoriaId || null,
        imagen_url: prodImagenUrl.trim() || null,
        activo: prodActivo,
      };

      if (editProdId) {
        await actualizarProductoConVariantes(editProdId, datosProd, variantesLimpias);
        mostrarExito('Producto y tamaños actualizados.');
      } else {
        await crearProductoConVariantes(datosProd, variantesLimpias);
        mostrarExito('Producto creado en el catálogo.');
      }

      limpiarProductoForm();
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo guardar el producto.');
    } finally {
      setGuardando(false);
    }
  }

  async function borrarProducto(id: string) {
    if (!window.confirm('¿Eliminar este producto del catálogo?')) return;
    setGuardando(true);
    setAviso(null);
    try {
      await eliminarProducto(id);
      mostrarExito('Producto eliminado.');
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo eliminar el producto.');
    } finally {
      setGuardando(false);
    }
  }

  // --- EVENTOS ---
  function limpiarEventoForm() {
    setEditEvId(null);
    setEvTitulo('');
    setEvResumen('');
    setEvDetalles('');
    setEvImagenUrl('');
    setEvActivo(true);
  }

  function prepararEditarEvento(ev: Evento) {
    setEditEvId(ev.id);
    setEvTitulo(ev.titulo);
    setEvResumen(ev.resumen);
    setEvDetalles(ev.detalles);
    setEvImagenUrl(ev.imagen_url || '');
    setEvActivo(ev.activo);
  }

  async function guardarEvento(e: FormEvent) {
    e.preventDefault();
    if (!evTitulo.trim()) return;
    setGuardando(true);
    setAviso(null);
    try {
      const payload = {
        titulo: evTitulo.trim(),
        resumen: evResumen.trim(),
        detalles: evDetalles.trim(),
        imagen_url: evImagenUrl.trim() || null,
        activo: evActivo,
      };
      if (editEvId) {
        await actualizarEvento(editEvId, payload);
        mostrarExito('Evento actualizado.');
      } else {
        await crearEvento(payload);
        mostrarExito('Evento agregado.');
      }
      limpiarEventoForm();
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo guardar el evento.');
    } finally {
      setGuardando(false);
    }
  }

  async function borrarEvento(id: string) {
    if (!window.confirm('¿Eliminar este evento?')) return;
    setGuardando(true);
    setAviso(null);
    try {
      await eliminarEvento(id);
      mostrarExito('Evento eliminado.');
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo eliminar el evento.');
    } finally {
      setGuardando(false);
    }
  }

  // --- CONFIGURACIÓN ---
  async function guardarConfiguracion(e: FormEvent) {
    e.preventDefault();
    setGuardando(true);
    setAviso(null);
    try {
      await actualizarConfiguracionNegocio({
        nombre_negocio: config.nombre_negocio.trim(),
        eslogan: config.eslogan.trim(),
        whatsapp_numero: config.whatsapp_numero.trim(),
        horarios: config.horarios.trim(),
        ubicacion_texto: config.ubicacion_texto.trim(),
        maps_url: config.maps_url.trim(),
        facebook_url: config.facebook_url.trim(),
        instagram_url: config.instagram_url.trim(),
        tiktok_url: config.tiktok_url.trim(),
      });
      mostrarExito('Configuración del negocio guardada.');
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo guardar la configuración.');
    } finally {
      setGuardando(false);
    }
  }

  async function salir() {
    await cerrarSesionAdmin();
  }

  const menuItems: {
    id: PestanaAdmin;
    label: string;
    subtitulo: string;
    count?: number;
    Icono: typeof CakeSlice;
  }[] = [
    {
      id: 'productos',
      label: 'Productos y Tamaños',
      subtitulo: 'Catálogo dulce, precios y estados',
      count: productos.length,
      Icono: CakeSlice,
    },
    {
      id: 'categorias',
      label: 'Categorías',
      subtitulo: 'Organización del menú',
      count: categorias.length,
      Icono: FolderPlus,
    },
    {
      id: 'eventos',
      label: 'Eventos',
      subtitulo: 'Bodas, cumpleaños, bautizos y detalles',
      count: eventos.length,
      Icono: CalendarHeart,
    },
    {
      id: 'configuracion',
      label: 'Datos y Redes',
      subtitulo: 'WhatsApp, horarios y ubicación',
      Icono: Settings,
    },
  ];

  const seccionActual = menuItems.find((item) => item.id === pestana) || menuItems[0];

  function seleccionarPestana(id: PestanaAdmin) {
    setPestana(id);
    setAviso(null);
    setMenuMovilAbierto(false);
  }

  const ContenidoSidebar = () => (
    <div className="flex flex-col h-full justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center gap-3 px-2 pt-1 pb-4 border-b border-[#FDF8F2]/15">
          <img
            src="/logo.png"
            alt="Cake's Gabriel"
            className="w-11 h-11 object-contain bg-[#FDF8F2] rounded-2xl p-1 shrink-0"
          />
          <div className="min-w-0">
            <p className="font-display font-extrabold text-base text-[#FDF8F2] leading-tight truncate">
              Cake&apos;s Gabriel
            </p>
            <span className="inline-block text-[11px] font-bold text-[#68A8E8]">
              Panel de Control
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-[#F5EAE0]/50 mb-2">
            Gestión del Sitio
          </p>

          {menuItems.map(({ id, label, count, Icono }) => {
            const activa = pestana === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => seleccionarPestana(id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-3 rounded-2xl text-left text-sm font-extrabold transition-all cursor-pointer ${
                  activa
                    ? 'bg-[#68A8E8] text-[#3B1E12] shadow-[3px_3px_0px_#1f0e08]'
                    : 'text-[#FDF8F2]/85 hover:bg-[#FDF8F2]/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icono className="w-4 h-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </span>

                {typeof count === 'number' ? (
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-extrabold shrink-0 ${
                      activa
                        ? 'bg-[#3B1E12] text-[#FDF8F2]'
                        : 'bg-[#FDF8F2]/15 text-[#FDF8F2]/90'
                    }`}
                  >
                    {count}
                  </span>
                ) : (
                  <ChevronRight className="w-4 h-4 opacity-60 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-[#FDF8F2]/15 space-y-2">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FDF8F2]/10 hover:bg-[#FDF8F2]/20 text-[#FDF8F2] text-xs font-extrabold transition-colors"
        >
          <span>Ver tienda pública</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>

        <button
          type="button"
          onClick={salir}
          className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-500/90 hover:bg-rose-600 text-white text-xs font-extrabold cursor-pointer transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDF8F2] text-[#3B1E12] flex">
      <aside className="hidden lg:block w-72 shrink-0 bg-[#3B1E12] text-[#FDF8F2] border-r-2 border-[#3B1E12] sticky top-0 h-screen">
        <ContenidoSidebar />
      </aside>

      {menuMovilAbierto && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMenuMovilAbierto(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] bg-[#3B1E12] text-[#FDF8F2] h-full shadow-2xl">
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(false)}
              aria-label="Cerrar menú"
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-[#FDF8F2]/10 text-[#FDF8F2]"
            >
              <X className="w-5 h-5" />
            </button>
            <ContenidoSidebar />
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-[#FDF8F2]/95 backdrop-blur-md border-b-2 border-[#3B1E12]/15 px-4 sm:px-8 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMenuMovilAbierto(true)}
                aria-label="Abrir menú lateral"
                className="lg:hidden p-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-[#3B1E12]"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#3B1E12] truncate">
                  {seccionActual.label}
                </h1>
                <p className="text-xs sm:text-sm text-[#5C3422] truncate">
                  {seccionActual.subtitulo}
                </p>
              </div>
            </div>

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border-2 border-[#3B1E12] text-xs font-extrabold"
            >
              <span>Web</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => seleccionarPestana('productos')}
              className={`p-3.5 rounded-2xl border-2 border-[#3B1E12] text-left transition-transform hover:-translate-y-0.5 cursor-pointer ${
                pestana === 'productos' ? 'bg-[#E8F3FD]' : 'bg-white'
              }`}
            >
              <p className="text-[11px] font-extrabold uppercase text-[#5C3422]">Productos</p>
              <p className="font-display font-extrabold text-2xl text-[#3B1E12] mt-0.5">
                {productos.length}
              </p>
            </button>

            <button
              type="button"
              onClick={() => seleccionarPestana('categorias')}
              className={`p-3.5 rounded-2xl border-2 border-[#3B1E12] text-left transition-transform hover:-translate-y-0.5 cursor-pointer ${
                pestana === 'categorias' ? 'bg-[#E8F3FD]' : 'bg-white'
              }`}
            >
              <p className="text-[11px] font-extrabold uppercase text-[#5C3422]">Categorías</p>
              <p className="font-display font-extrabold text-2xl text-[#3B1E12] mt-0.5">
                {categorias.length}
              </p>
            </button>

            <button
              type="button"
              onClick={() => seleccionarPestana('eventos')}
              className={`p-3.5 rounded-2xl border-2 border-[#3B1E12] text-left transition-transform hover:-translate-y-0.5 cursor-pointer ${
                pestana === 'eventos' ? 'bg-[#E8F3FD]' : 'bg-white'
              }`}
            >
              <p className="text-[11px] font-extrabold uppercase text-[#5C3422]">Eventos</p>
              <p className="font-display font-extrabold text-2xl text-[#3B1E12] mt-0.5">
                {eventos.length}
              </p>
            </button>
          </div>

          {aviso && (
            <div
              className={`p-4 rounded-2xl border-2 text-sm font-bold ${
                aviso.tipo === 'ok'
                  ? 'bg-emerald-100 border-emerald-700 text-emerald-950'
                  : 'bg-rose-100 border-rose-700 text-rose-950'
              }`}
            >
              {aviso.texto}
            </div>
          )}

          {cargando ? (
            <div className="card-artesanal rounded-3xl p-8 text-center text-sm font-bold text-[#5C3422]">
              Cargando información del catálogo...
            </div>
          ) : (
            <>
              {/* PESTAÑA 1: PRODUCTOS */}
              {pestana === 'productos' && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={guardarProducto}
                    className="xl:col-span-6 card-artesanal rounded-3xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="font-display font-bold text-xl">
                        {editProdId ? 'Editar producto' : 'Nuevo producto'}
                      </h2>
                      {editProdId && (
                        <button
                          type="button"
                          onClick={limpiarProductoForm}
                          className="text-xs font-bold underline text-[#5C3422] cursor-pointer"
                        >
                          Cancelar edición
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">Nombre</label>
                      <input
                        type="text"
                        required
                        value={prodNombre}
                        onChange={(e) => setProdNombre(e.target.value)}
                        placeholder="Ej. Pastel Tres Leches"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-extrabold uppercase mb-1">
                          Categoría
                        </label>
                        <select
                          value={prodCategoriaId}
                          onChange={(e) => setProdCategoriaId(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                        >
                          <option value="">Sin categoría</option>
                          {categorias.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nombre}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-end pb-2">
                        <label className="inline-flex items-center gap-2 text-sm font-bold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={prodActivo}
                            onChange={(e) => setProdActivo(e.target.checked)}
                            className="w-4 h-4 accent-[#3B1E12]"
                          />
                          <span>Visible en catálogo público</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">
                        Descripción
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={prodDescripcion}
                        onChange={(e) => setProdDescripcion(e.target.value)}
                        placeholder="Describe el sabor, relleno o presentación..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-extrabold uppercase">
                        Fotografía del producto
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="url"
                          value={prodImagenUrl}
                          onChange={(e) => setProdImagenUrl(e.target.value)}
                          placeholder="https://... o sube una foto"
                          className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-xs"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8F3FD] border-2 border-[#3B1E12] text-xs font-extrabold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Subir foto</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              manejarSubidaArchivo(e.target.files?.[0], 'productos', setProdImagenUrl)
                            }
                          />
                        </label>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-[#3B1E12]/15">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold uppercase">
                          Tamaños / Presentaciones, Precio y Estado
                        </span>
                        <button
                          type="button"
                          onClick={agregarFilaVariante}
                          className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#E8F3FD] border border-[#3B1E12] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Agregar tamaño</span>
                        </button>
                      </div>

                      {prodVariantes.map((v, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-2xl bg-[#FDF8F2] border border-[#3B1E12]/25"
                        >
                          <input
                            type="text"
                            value={v.etiqueta_tamano}
                            onChange={(e) =>
                              actualizarFilaVariante(idx, 'etiqueta_tamano', e.target.value)
                            }
                            placeholder="Tamaño (ej. Mediano)"
                            className="sm:col-span-4 px-2.5 py-1.5 rounded-lg bg-white border border-[#3B1E12] text-xs font-semibold"
                          />
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={v.precio}
                            onChange={(e) => actualizarFilaVariante(idx, 'precio', e.target.value)}
                            placeholder="Precio ($)"
                            className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-[#3B1E12] text-xs font-semibold"
                          />
                          <select
                            value={v.estado}
                            onChange={(e) => actualizarFilaVariante(idx, 'estado', e.target.value)}
                            className="sm:col-span-3 px-2 py-1.5 rounded-lg bg-white border border-[#3B1E12] text-xs font-bold"
                          >
                            <option value="disponible">Disponible</option>
                            <option value="agotado">Agotado</option>
                            <option value="no_disponible">No disponible</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => quitarFilaVariante(idx)}
                            aria-label="Quitar tamaño"
                            className="sm:col-span-2 inline-flex items-center justify-center p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      type="submit"
                      disabled={guardando}
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] disabled:opacity-60 text-[#3B1E12] font-extrabold text-sm py-3 px-5 rounded-2xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>
                        {guardando
                          ? 'Guardando...'
                          : editProdId
                          ? 'Guardar cambios del producto'
                          : 'Publicar producto'}
                      </span>
                    </button>
                  </form>

                  <div className="xl:col-span-6 space-y-3">
                    <h2 className="font-display font-bold text-xl">
                      Productos cargados ({productos.length})
                    </h2>
                    {productos.length === 0 ? (
                      <div className="card-artesanal rounded-3xl p-6 text-sm text-[#5C3422]">
                        Aún no hay productos creados. Usa el formulario para agregar el primero.
                      </div>
                    ) : (
                      productos.map((prod) => (
                        <div
                          key={prod.id}
                          className="card-artesanal rounded-2xl p-4 flex items-start justify-between gap-3"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            {prod.imagen_url && (
                              <img
                                src={prod.imagen_url}
                                alt={prod.nombre}
                                className="w-16 h-16 rounded-xl object-cover border border-[#3B1E12] shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-display font-bold text-base truncate">
                                  {prod.nombre}
                                </h3>
                                {!prod.activo && (
                                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-gray-200 border border-[#3B1E12]/30">
                                    Oculto
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-[#5C3422] line-clamp-1 mt-0.5">
                                {prod.descripcion}
                              </p>
                              <div className="flex flex-wrap gap-1.5 mt-2">
                                {(prod.producto_variantes || []).map((v) => (
                                  <span
                                    key={v.id}
                                    className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-[#F5EAE0] border border-[#3B1E12]/25"
                                  >
                                    {v.etiqueta_tamano}: {formatearPrecio(v.precio)} ({v.estado})
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => prepararEditarProducto(prod)}
                              aria-label="Editar producto"
                              className="p-2 rounded-xl bg-[#E8F3FD] hover:bg-[#d2e8fc] border border-[#3B1E12] cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => borrarProducto(prod.id)}
                              aria-label="Eliminar producto"
                              className="p-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* PESTAÑA 2: CATEGORÍAS */}
              {pestana === 'categorias' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={guardarCategoria}
                    className="md:col-span-5 card-artesanal rounded-3xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="font-display font-bold text-xl">
                        {editCatId ? 'Editar categoría' : 'Nueva categoría'}
                      </h2>
                      {editCatId && (
                        <button
                          type="button"
                          onClick={limpiarCategoriaForm}
                          className="text-xs font-bold underline cursor-pointer"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">
                        Nombre de categoría
                      </label>
                      <input
                        type="text"
                        required
                        value={catNombre}
                        onChange={(e) => setCatNombre(e.target.value)}
                        placeholder="Ej. Pasteles, Flanes, Galletas"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={guardando}
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] text-[#3B1E12] font-extrabold text-sm py-3 px-4 rounded-2xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>{editCatId ? 'Actualizar categoría' : 'Guardar categoría'}</span>
                    </button>
                  </form>

                  <div className="md:col-span-7 space-y-3">
                    <h2 className="font-display font-bold text-xl">
                      Categorías ({categorias.length})
                    </h2>
                    {categorias.length === 0 ? (
                      <div className="card-artesanal rounded-3xl p-6 text-sm text-[#5C3422]">
                        Aún no hay categorías creadas.
                      </div>
                    ) : (
                      categorias.map((cat) => (
                        <div
                          key={cat.id}
                          className="card-artesanal rounded-2xl p-4 flex items-center justify-between gap-3"
                        >
                          <p className="font-display font-bold text-base">{cat.nombre}</p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => prepararEditarCategoria(cat)}
                              className="p-2 rounded-xl bg-[#E8F3FD] border border-[#3B1E12] cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => borrarCategoria(cat.id)}
                              className="p-2 rounded-xl bg-rose-100 text-rose-900 border border-rose-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* PESTAÑA 3: EVENTOS */}
              {pestana === 'eventos' && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={guardarEvento}
                    className="xl:col-span-6 card-artesanal rounded-3xl p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="font-display font-bold text-xl">
                        {editEvId ? 'Editar evento' : 'Nuevo evento'}
                      </h2>
                      {editEvId && (
                        <button
                          type="button"
                          onClick={limpiarEventoForm}
                          className="text-xs font-bold underline cursor-pointer"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">Título</label>
                      <input
                        type="text"
                        required
                        value={evTitulo}
                        onChange={(e) => setEvTitulo(e.target.value)}
                        placeholder="Ej. Bodas, Cumpleaños, Bautizos"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">
                        Resumen corto (se ve sobre la tarjeta)
                      </label>
                      <input
                        type="text"
                        required
                        value={evResumen}
                        onChange={(e) => setEvResumen(e.target.value)}
                        placeholder="Ej. Mesas dulces, pasteles por porciones y opciones temáticas."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">
                        Detalles completos (se muestran al abrir el modal)
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={evDetalles}
                        onChange={(e) => setEvDetalles(e.target.value)}
                        placeholder="Incluye recomendaciones de anticipación, tamaños, sabores o detalles..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-extrabold uppercase">Imagen</label>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="url"
                          value={evImagenUrl}
                          onChange={(e) => setEvImagenUrl(e.target.value)}
                          placeholder="https://... o sube una imagen"
                          className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-xs"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8F3FD] border-2 border-[#3B1E12] text-xs font-extrabold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Subir foto</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              manejarSubidaArchivo(e.target.files?.[0], 'eventos', setEvImagenUrl)
                            }
                          />
                        </label>
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-sm font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={evActivo}
                        onChange={(e) => setEvActivo(e.target.checked)}
                        className="w-4 h-4 accent-[#3B1E12]"
                      />
                      <span>Mostrar en sección de eventos</span>
                    </label>

                    <button
                      type="submit"
                      disabled={guardando}
                      className="w-full inline-flex items-center justify-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] text-[#3B1E12] font-extrabold text-sm py-3 px-4 rounded-2xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>{editEvId ? 'Actualizar evento' : 'Guardar evento'}</span>
                    </button>
                  </form>

                  <div className="xl:col-span-6 space-y-3">
                    <h2 className="font-display font-bold text-xl">Eventos ({eventos.length})</h2>
                    {eventos.map((ev) => (
                      <div
                        key={ev.id}
                        className="card-artesanal rounded-2xl p-4 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-base">{ev.titulo}</h3>
                          <p className="text-xs text-[#5C3422] mt-0.5">{ev.resumen}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => prepararEditarEvento(ev)}
                            className="p-2 rounded-xl bg-[#E8F3FD] border border-[#3B1E12] cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => borrarEvento(ev.id)}
                            className="p-2 rounded-xl bg-rose-100 text-rose-900 border border-rose-700 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PESTAÑA 4: CONFIGURACIÓN */}
              {pestana === 'configuracion' && (
                <form
                  onSubmit={guardarConfiguracion}
                  className="card-artesanal rounded-3xl p-5 sm:p-7 max-w-3xl space-y-4"
                >
                  <h2 className="font-display font-bold text-2xl">
                    Datos generales, ubicación y redes sociales
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">
                        Nombre del negocio
                      </label>
                      <input
                        type="text"
                        value={config.nombre_negocio}
                        onChange={(e) => setConfig({ ...config, nombre_negocio: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">
                        WhatsApp (con código de país, ej. 50372836123)
                      </label>
                      <input
                        type="text"
                        value={config.whatsapp_numero}
                        onChange={(e) => setConfig({ ...config, whatsapp_numero: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase mb-1">Horarios</label>
                    <textarea
                      rows={2}
                      value={config.horarios}
                      onChange={(e) => setConfig({ ...config, horarios: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">
                        Dirección / Ubicación escrita
                      </label>
                      <input
                        type="text"
                        value={config.ubicacion_texto}
                        onChange={(e) => setConfig({ ...config, ubicacion_texto: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">
                        Enlace Google Maps
                      </label>
                      <input
                        type="url"
                        value={config.maps_url}
                        onChange={(e) => setConfig({ ...config, maps_url: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">
                        Facebook URL
                      </label>
                      <input
                        type="url"
                        value={config.facebook_url}
                        onChange={(e) => setConfig({ ...config, facebook_url: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">
                        Instagram URL (opcional)
                      </label>
                      <input
                        type="url"
                        value={config.instagram_url}
                        onChange={(e) => setConfig({ ...config, instagram_url: e.target.value })}
                        placeholder="Aún sin perfil"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase mb-1">
                        TikTok URL (opcional)
                      </label>
                      <input
                        type="url"
                        value={config.tiktok_url}
                        onChange={(e) => setConfig({ ...config, tiktok_url: e.target.value })}
                        placeholder="Aún sin perfil"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8F2] border-2 border-[#3B1E12] text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={guardando}
                    className="inline-flex items-center justify-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] text-[#3B1E12] font-extrabold text-sm py-3 px-6 rounded-2xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{guardando ? 'Guardando...' : 'Guardar configuración'}</span>
                  </button>
                </form>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}