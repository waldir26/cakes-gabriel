import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CakeSlice,
  CalendarHeart,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FolderPlus,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Save,
  Search,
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
type FiltroEstadoAdmin = 'todos' | EstadoDisponibilidad;

const LIMITE_INICIAL_ADMIN = 6;
const PASO_CARGA_ADMIN = 6;

interface VarianteDraft {
  etiqueta_tamano: string;
  precio: string;
  estado: EstadoDisponibilidad;
}

interface ProductoFormDraft {
  nombre: string;
  descripcion: string;
  categoriaId: string;
  imagenUrl: string;
  activo: boolean;
  variantes: VarianteDraft[];
}

interface EventoFormDraft {
  titulo: string;
  resumen: string;
  imagenUrl: string;
  activo: boolean;
}

type TipoCreacionModal = 'producto' | 'categoria' | 'evento';

type ObjetivoEliminacion =
  | { tipo: 'producto'; id: string; nombre: string }
  | { tipo: 'categoria'; id: string; nombre: string }
  | { tipo: 'evento'; id: string; nombre: string }
  | null;

const VARIANTE_VACIA: VarianteDraft = {
  etiqueta_tamano: 'Mediano',
  precio: '',
  estado: 'disponible',
};

function crearVariantesIniciales(): VarianteDraft[] {
  return [
    { etiqueta_tamano: 'Pequeño', precio: '', estado: 'disponible' },
    { etiqueta_tamano: 'Mediano', precio: '', estado: 'disponible' },
  ];
}

export function DashboardAdmin() {
  const [pestana, setPestana] = useState<PestanaAdmin>('productos');
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  // --- FILTROS Y PAGINACIÓN EN ADMIN DE PRODUCTOS ---
  const [busquedaProd, setBusquedaProd] = useState('');
  const [filtroCatProd, setFiltroCatProd] = useState<string>('');
  const [filtroEstadoProd, setFiltroEstadoProd] = useState<FiltroEstadoAdmin>('todos');
  const [limiteVisibleProd, setLimiteVisibleProd] = useState<number>(LIMITE_INICIAL_ADMIN);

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

  // --- MODALES DE CREACIÓN ---
  const [modalCrearAbierto, setModalCrearAbierto] = useState<TipoCreacionModal | null>(null);
  const [confirmarCancelarCreacion, setConfirmarCancelarCreacion] =
    useState<TipoCreacionModal | null>(null);

  // --- CREAR CATEGORÍA ---
  const [nuevaCatNombre, setNuevaCatNombre] = useState('');

  // --- EDITAR CATEGORÍA (MODAL) ---
  const [editCat, setEditCat] = useState<{ id: string; nombre: string } | null>(null);

  // --- CREAR PRODUCTO ---
  const [nuevoProdNombre, setNuevoProdNombre] = useState('');
  const [nuevoProdDescripcion, setNuevoProdDescripcion] = useState('');
  const [nuevoProdCategoriaId, setNuevoProdCategoriaId] = useState('');
  const [nuevoProdImagenUrl, setNuevoProdImagenUrl] = useState('');
  const [nuevoProdActivo, setNuevoProdActivo] = useState(true);
  const [nuevoProdVariantes, setNuevoProdVariantes] = useState<VarianteDraft[]>(
    crearVariantesIniciales()
  );

  // --- EDITAR PRODUCTO (MODAL) ---
  const [editProdId, setEditProdId] = useState<string | null>(null);
  const [editProdDraft, setEditProdDraft] = useState<ProductoFormDraft | null>(null);

  // --- CREAR EVENTO ---
  const [nuevoEvTitulo, setNuevoEvTitulo] = useState('');
  const [nuevoEvResumen, setNuevoEvResumen] = useState('');
  const [nuevoEvImagenUrl, setNuevoEvImagenUrl] = useState('');
  const [nuevoEvActivo, setNuevoEvActivo] = useState(true);

  // --- EDITAR EVENTO (MODAL) ---
  const [editEvId, setEditEvId] = useState<string | null>(null);
  const [editEvDraft, setEditEvDraft] = useState<EventoFormDraft | null>(null);

  // --- CONFIRMACIÓN DE ELIMINACIÓN (MODAL) ---
  const [objetivoEliminar, setObjetivoEliminar] = useState<ObjetivoEliminacion>(null);

  async function cargarDatos() {
    setCargando(true);
    try {
      const data = await obtenerCatalogoPublico();
      setCategorias(data.categorias);
      setProductos(data.productos);
      setEventos(data.eventos);
      setConfig(data.configuracion);
      if (!nuevoProdCategoriaId && data.categorias.length > 0) {
        setNuevoProdCategoriaId(data.categorias[0].id);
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

  useEffect(() => {
    if (categorias.length > 0 && !categorias.some((c) => c.id === filtroCatProd)) {
      setFiltroCatProd(categorias[0].id);
    }
  }, [categorias, filtroCatProd]);

  useEffect(() => {
    setLimiteVisibleProd(LIMITE_INICIAL_ADMIN);
  }, [busquedaProd, filtroCatProd, filtroEstadoProd]);

  const productosDeCategoriaFiltrados = useMemo(() => {
    const termino = busquedaProd.trim().toLowerCase();

    return productos.filter((prod) => {
      if (filtroCatProd && prod.categoria_id !== filtroCatProd) {
        return false;
      }

      if (filtroEstadoProd !== 'todos') {
        const variantes = prod.producto_variantes || [];
        if (!variantes.some((v) => v.estado === filtroEstadoProd)) {
          return false;
        }
      }

      if (termino) {
        const nombre = prod.nombre.toLowerCase();
        const desc = (prod.descripcion || '').toLowerCase();
        const tamanoMatch = (prod.producto_variantes || []).some((v) =>
          v.etiqueta_tamano.toLowerCase().includes(termino)
        );
        if (!nombre.includes(termino) && !desc.includes(termino) && !tamanoMatch) {
          return false;
        }
      }

      return true;
    });
  }, [productos, busquedaProd, filtroCatProd, filtroEstadoProd]);

  const productosVisiblesAdmin = productosDeCategoriaFiltrados.slice(0, limiteVisibleProd);
  const hayMasProductosAdmin = productosDeCategoriaFiltrados.length > productosVisiblesAdmin.length;

  const hayModalAbierto = Boolean(
    modalCrearAbierto ||
      confirmarCancelarCreacion ||
      editCat ||
      editProdDraft ||
      editEvDraft ||
      objetivoEliminar
  );

  useEffect(() => {
    if (!hayModalAbierto) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function manejarTeclaEscape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !guardando) {
        if (confirmarCancelarCreacion) {
          setConfirmarCancelarCreacion(null);
          return;
        }
        if (modalCrearAbierto) {
          setConfirmarCancelarCreacion(modalCrearAbierto);
          return;
        }
        setEditCat(null);
        setEditProdId(null);
        setEditProdDraft(null);
        setEditEvId(null);
        setEditEvDraft(null);
        setObjetivoEliminar(null);
      }
    }

    window.addEventListener('keydown', manejarTeclaEscape);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', manejarTeclaEscape);
    };
  }, [hayModalAbierto, guardando, confirmarCancelarCreacion, modalCrearAbierto]);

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
      mostrarExito('Imagen subida correctamente. Recuerda guardar los cambios.');
    } catch (err) {
      mostrarError(err, 'No se pudo subir la imagen.');
    } finally {
      setGuardando(false);
    }
  }

  function abrirModalCrear(tipo: TipoCreacionModal) {
    setAviso(null);
    setConfirmarCancelarCreacion(null);
    if (tipo === 'producto' && !nuevoProdCategoriaId && categorias.length > 0) {
      setNuevoProdCategoriaId(categorias[0].id);
    }
    setModalCrearAbierto(tipo);
  }

  function solicitarCancelarCreacion(tipo: TipoCreacionModal) {
    if (guardando) return;
    setConfirmarCancelarCreacion(tipo);
  }

  function aceptarCancelarCreacion() {
    const tipo = confirmarCancelarCreacion;
    setConfirmarCancelarCreacion(null);
    setModalCrearAbierto(null);

    if (tipo === 'producto') {
      limpiarFormularioNuevoProducto();
    } else if (tipo === 'categoria') {
      setNuevaCatNombre('');
    } else if (tipo === 'evento') {
      limpiarFormularioNuevoEvento();
    }
  }

  // --- CATEGORÍAS ---
  async function crearNuevaCategoria(e: FormEvent) {
    e.preventDefault();
    if (!nuevaCatNombre.trim()) return;
    setGuardando(true);
    setAviso(null);
    try {
      const creada = await crearCategoria({ nombre: nuevaCatNombre.trim() });
      setNuevaCatNombre('');
      setModalCrearAbierto(null);
      setConfirmarCancelarCreacion(null);
      setFiltroCatProd(creada.id);
      mostrarExito('Categoría creada.');
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo crear la categoría.');
    } finally {
      setGuardando(false);
    }
  }

  function abrirModalEditarCategoria(cat: Categoria) {
    setAviso(null);
    setEditCat({ id: cat.id, nombre: cat.nombre });
  }

  async function guardarEdicionCategoria(e: FormEvent) {
    e.preventDefault();
    if (!editCat || !editCat.nombre.trim()) return;
    setGuardando(true);
    setAviso(null);
    try {
      await actualizarCategoria(editCat.id, { nombre: editCat.nombre.trim() });
      setEditCat(null);
      mostrarExito('Categoría actualizada.');
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo actualizar la categoría.');
    } finally {
      setGuardando(false);
    }
  }

  // --- PRODUCTOS ---
  function limpiarFormularioNuevoProducto() {
    setNuevoProdNombre('');
    setNuevoProdDescripcion('');
    setNuevoProdCategoriaId(categorias[0]?.id || '');
    setNuevoProdImagenUrl('');
    setNuevoProdActivo(true);
    setNuevoProdVariantes(crearVariantesIniciales());
  }

  function normalizarVariantes(lista: VarianteDraft[]) {
    return lista
      .filter((v) => v.etiqueta_tamano.trim() && v.precio.trim() !== '')
      .map((v, idx) => ({
        etiqueta_tamano: v.etiqueta_tamano.trim(),
        precio: Number(v.precio) || 0,
        estado: v.estado,
        orden: idx,
      }));
  }

  async function crearNuevoProducto(e: FormEvent) {
    e.preventDefault();
    if (!nuevoProdNombre.trim()) return;

    const variantesLimpias = normalizarVariantes(nuevoProdVariantes);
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
      const categoriaDestino = nuevoProdCategoriaId || null;
      await crearProductoConVariantes(
        {
          nombre: nuevoProdNombre.trim(),
          descripcion: nuevoProdDescripcion.trim(),
          categoria_id: categoriaDestino,
          imagen_url: nuevoProdImagenUrl.trim() || null,
          activo: nuevoProdActivo,
        },
        variantesLimpias
      );
      if (categoriaDestino) {
        setFiltroCatProd(categoriaDestino);
      }
      limpiarFormularioNuevoProducto();
      setModalCrearAbierto(null);
      setConfirmarCancelarCreacion(null);
      mostrarExito('Producto creado en el catálogo.');
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo crear el producto.');
    } finally {
      setGuardando(false);
    }
  }

  function abrirModalEditarProducto(prod: Producto) {
    setAviso(null);
    const vars = prod.producto_variantes || [];
    setEditProdId(prod.id);
    setEditProdDraft({
      nombre: prod.nombre,
      descripcion: prod.descripcion,
      categoriaId: prod.categoria_id || categorias[0]?.id || '',
      imagenUrl: prod.imagen_url || '',
      activo: prod.activo,
      variantes:
        vars.length > 0
          ? vars.map((v) => ({
              etiqueta_tamano: v.etiqueta_tamano,
              precio: String(v.precio),
              estado: v.estado,
            }))
          : [{ ...VARIANTE_VACIA }],
    });
  }

  function cerrarModalEditarProducto() {
    setEditProdId(null);
    setEditProdDraft(null);
  }

  async function guardarEdicionProducto(e: FormEvent) {
    e.preventDefault();
    if (!editProdId || !editProdDraft || !editProdDraft.nombre.trim()) return;

    const variantesLimpias = normalizarVariantes(editProdDraft.variantes);
    if (variantesLimpias.length === 0) {
      setAviso({
        tipo: 'error',
        texto: 'El producto debe tener al menos un tamaño/presentación con su precio.',
      });
      return;
    }

    setGuardando(true);
    setAviso(null);
    try {
      await actualizarProductoConVariantes(
        editProdId,
        {
          nombre: editProdDraft.nombre.trim(),
          descripcion: editProdDraft.descripcion.trim(),
          categoria_id: editProdDraft.categoriaId || null,
          imagen_url: editProdDraft.imagenUrl.trim() || null,
          activo: editProdDraft.activo,
        },
        variantesLimpias
      );
      cerrarModalEditarProducto();
      mostrarExito('Producto y tamaños actualizados.');
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo actualizar el producto.');
    } finally {
      setGuardando(false);
    }
  }

  // --- EVENTOS ---
  function limpiarFormularioNuevoEvento() {
    setNuevoEvTitulo('');
    setNuevoEvResumen('');
    setNuevoEvImagenUrl('');
    setNuevoEvActivo(true);
  }

  async function crearNuevoEvento(e: FormEvent) {
    e.preventDefault();
    if (!nuevoEvTitulo.trim()) return;
    setGuardando(true);
    setAviso(null);
    try {
      await crearEvento({
        titulo: nuevoEvTitulo.trim(),
        resumen: nuevoEvResumen.trim(),
        detalles: '',
        imagen_url: nuevoEvImagenUrl.trim() || null,
        activo: nuevoEvActivo,
      });
      limpiarFormularioNuevoEvento();
      setModalCrearAbierto(null);
      setConfirmarCancelarCreacion(null);
      mostrarExito('Evento agregado.');
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo crear el evento.');
    } finally {
      setGuardando(false);
    }
  }

  function abrirModalEditarEvento(ev: Evento) {
    setAviso(null);
    setEditEvId(ev.id);
    setEditEvDraft({
      titulo: ev.titulo,
      resumen: ev.resumen || ev.detalles || '',
      imagenUrl: ev.imagen_url || '',
      activo: ev.activo,
    });
  }

  function cerrarModalEditarEvento() {
    setEditEvId(null);
    setEditEvDraft(null);
  }

  async function guardarEdicionEvento(e: FormEvent) {
    e.preventDefault();
    if (!editEvId || !editEvDraft || !editEvDraft.titulo.trim()) return;
    setGuardando(true);
    setAviso(null);
    try {
      await actualizarEvento(editEvId, {
        titulo: editEvDraft.titulo.trim(),
        resumen: editEvDraft.resumen.trim(),
        detalles: '',
        imagen_url: editEvDraft.imagenUrl.trim() || null,
        activo: editEvDraft.activo,
      });
      cerrarModalEditarEvento();
      mostrarExito('Evento actualizado.');
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo actualizar el evento.');
    } finally {
      setGuardando(false);
    }
  }

  // --- ELIMINACIÓN CON MODAL ---
  async function confirmarEliminacion() {
    if (!objetivoEliminar) return;
    setGuardando(true);
    setAviso(null);
    try {
      if (objetivoEliminar.tipo === 'producto') {
        await eliminarProducto(objetivoEliminar.id);
        mostrarExito('Producto eliminado.');
      } else if (objetivoEliminar.tipo === 'categoria') {
        await eliminarCategoria(objetivoEliminar.id);
        mostrarExito('Categoría eliminada.');
      } else if (objetivoEliminar.tipo === 'evento') {
        await eliminarEvento(objetivoEliminar.id);
        mostrarExito('Evento eliminado.');
      }
      setObjetivoEliminar(null);
      await cargarDatos();
    } catch (err) {
      mostrarError(err, 'No se pudo completar la eliminación.');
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

  function renderTarjetaProductoAdmin(prod: Producto) {
    return (
      <div
        key={prod.id}
        className="card-artesanal rounded-2xl p-3.5 sm:p-4 flex items-start justify-between gap-2.5 sm:gap-3 min-w-0"
      >
        <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
          {prod.imagen_url && (
            <img
              src={prod.imagen_url}
              alt={prod.nombre}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-[#3B1E12] shrink-0"
              loading="lazy"
            />
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="font-display font-bold text-sm sm:text-base leading-snug break-words">
                {prod.nombre}
              </h3>
              {!prod.activo && (
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-gray-200 border border-[#3B1E12]/30 shrink-0">
                  Oculto
                </span>
              )}
            </div>
            <p className="text-xs text-[#5C3422] line-clamp-1 mt-0.5">{prod.descripcion}</p>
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
            onClick={() => abrirModalEditarProducto(prod)}
            aria-label="Editar producto"
            className="p-2 rounded-xl bg-[#E8F3FD] hover:bg-[#d2e8fc] border border-[#3B1E12] cursor-pointer"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              setObjetivoEliminar({
                tipo: 'producto',
                id: prod.id,
                nombre: prod.nombre,
              })
            }
            aria-label="Eliminar producto"
            className="p-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-700 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  function renderEditorVariantes(
    variantes: VarianteDraft[],
    onChangeLista: (next: VarianteDraft[]) => void
  ) {
    return (
      <div className="space-y-2.5 pt-2 border-t border-[#3B1E12]/15">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase">
            Tamaños / Presentaciones, Precio y Estado
          </span>
          <button
            type="button"
            onClick={() =>
              onChangeLista([...variantes, { ...VARIANTE_VACIA, etiqueta_tamano: 'Grande' }])
            }
            className="inline-flex items-center gap-1 text-xs font-extrabold px-2.5 py-1 rounded-lg bg-[#E8F3FD] border border-[#3B1E12] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar tamaño</span>
          </button>
        </div>

        {variantes.map((v, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-2.5 rounded-2xl bg-[#FDF8F2] border border-[#3B1E12]/25"
          >
            <input
              type="text"
              value={v.etiqueta_tamano}
              onChange={(e) =>
                onChangeLista(
                  variantes.map((item, i) =>
                    i === idx ? { ...item, etiqueta_tamano: e.target.value } : item
                  )
                )
              }
              placeholder="Tamaño (ej. Mediano)"
              className="sm:col-span-4 px-2.5 py-1.5 rounded-lg bg-white border border-[#3B1E12] text-xs font-semibold"
            />
            <input
              type="number"
              step="0.01"
              min="0"
              value={v.precio}
              onChange={(e) =>
                onChangeLista(
                  variantes.map((item, i) => (i === idx ? { ...item, precio: e.target.value } : item))
                )
              }
              placeholder="Precio ($)"
              className="sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-[#3B1E12] text-xs font-semibold"
            />
            <select
              value={v.estado}
              onChange={(e) =>
                onChangeLista(
                  variantes.map((item, i) =>
                    i === idx ? { ...item, estado: e.target.value as EstadoDisponibilidad } : item
                  )
                )
              }
              className="sm:col-span-3 px-2 py-1.5 rounded-lg bg-white border border-[#3B1E12] text-xs font-bold"
            >
              <option value="disponible">Disponible</option>
              <option value="agotado">Agotado</option>
              <option value="no_disponible">No disponible</option>
            </select>
            <button
              type="button"
              onClick={() =>
                onChangeLista(
                  variantes.length > 1 ? variantes.filter((_, i) => i !== idx) : variantes
                )
              }
              aria-label="Quitar tamaño"
              className="sm:col-span-2 inline-flex items-center justify-center p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-700 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    );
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
      subtitulo: 'Bodas, cumpleaños, bautizos y más',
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
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display font-bold text-xl">
                        Productos ({productosDeCategoriaFiltrados.length})
                      </h2>
                      <p className="text-xs font-semibold text-[#5C3422] mt-0.5 tabular-nums">
                        Mostrando {productosVisiblesAdmin.length} de{' '}
                        {productosDeCategoriaFiltrados.length}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => abrirModalCrear('producto')}
                      className="inline-flex items-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] text-[#3B1E12] font-extrabold text-xs sm:text-sm py-2.5 px-4 rounded-2xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Crear producto</span>
                    </button>
                  </div>

                  {categorias.length === 0 ? (
                    <div className="card-artesanal rounded-3xl p-6 text-sm text-[#5C3422]">
                      Primero crea al menos una categoría en la pestaña &ldquo;Categorías&rdquo; para
                      organizar tus productos.
                    </div>
                  ) : (
                    <>
                      <div className="card-artesanal rounded-2xl p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                        <select
                          value={filtroCatProd}
                          onChange={(e) => setFiltroCatProd(e.target.value)}
                          aria-label="Seleccionar categoría"
                          className="sm:col-span-4 px-3 py-2 rounded-xl bg-white border-2 border-[#3B1E12] text-xs sm:text-sm font-bold"
                        >
                          {categorias.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nombre}
                            </option>
                          ))}
                        </select>

                        <div className="relative sm:col-span-5">
                          <Search className="w-4 h-4 text-[#5C3422] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="search"
                            value={busquedaProd}
                            onChange={(e) => setBusquedaProd(e.target.value)}
                            placeholder="Buscar por nombre o tamaño..."
                            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border-2 border-[#3B1E12] text-xs sm:text-sm"
                          />
                        </div>

                        <select
                          value={filtroEstadoProd}
                          onChange={(e) =>
                            setFiltroEstadoProd(e.target.value as FiltroEstadoAdmin)
                          }
                          aria-label="Filtrar por estado"
                          className="sm:col-span-3 px-3 py-2 rounded-xl bg-white border-2 border-[#3B1E12] text-xs sm:text-sm font-bold"
                        >
                          <option value="todos">Todos los estados</option>
                          <option value="disponible">Disponible</option>
                          <option value="agotado">Agotado</option>
                          <option value="no_disponible">No disponible</option>
                        </select>
                      </div>

                      {productosVisiblesAdmin.length === 0 ? (
                        <div className="card-artesanal rounded-3xl p-6 text-center space-y-2">
                          <p className="font-display font-bold text-base">
                            No hay productos en esta categoría con ese filtro
                          </p>
                          {(busquedaProd || filtroEstadoProd !== 'todos') && (
                            <button
                              type="button"
                              onClick={() => {
                                setBusquedaProd('');
                                setFiltroEstadoProd('todos');
                              }}
                              className="px-4 py-2 rounded-xl bg-[#E8F3FD] text-xs font-extrabold border-2 border-[#3B1E12] cursor-pointer"
                            >
                              Limpiar filtros
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {productosVisiblesAdmin.map((prod) =>
                              renderTarjetaProductoAdmin(prod)
                            )}
                          </div>

                          {hayMasProductosAdmin && (
                            <div className="pt-2 flex flex-col items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setLimiteVisibleProd((prev) => prev + PASO_CARGA_ADMIN)
                                }
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#F5EAE0] text-xs sm:text-sm font-extrabold text-[#3B1E12] border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                              >
                                <span>
                                  Mostrar más (
                                  {productosDeCategoriaFiltrados.length -
                                    productosVisiblesAdmin.length}{' '}
                                  restantes)
                                </span>
                                <ChevronDown className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {/* PESTAÑA 2: CATEGORÍAS */}
              {pestana === 'categorias' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display font-bold text-xl">
                      Categorías ({categorias.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => abrirModalCrear('categoria')}
                      className="inline-flex items-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] text-[#3B1E12] font-extrabold text-xs sm:text-sm py-2.5 px-4 rounded-2xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Crear categoría</span>
                    </button>
                  </div>

                  {categorias.length === 0 ? (
                    <div className="card-artesanal rounded-3xl p-6 text-sm text-[#5C3422]">
                      Aún no hay categorías creadas.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {categorias.map((cat) => (
                        <div
                          key={cat.id}
                          className="card-artesanal rounded-2xl p-4 flex items-center justify-between gap-3"
                        >
                          <p className="font-display font-bold text-base">{cat.nombre}</p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => abrirModalEditarCategoria(cat)}
                              aria-label="Editar categoría"
                              className="p-2 rounded-xl bg-[#E8F3FD] hover:bg-[#d2e8fc] border border-[#3B1E12] cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setObjetivoEliminar({
                                  tipo: 'categoria',
                                  id: cat.id,
                                  nombre: cat.nombre,
                                })
                              }
                              aria-label="Eliminar categoría"
                              className="p-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* PESTAÑA 3: EVENTOS */}
              {pestana === 'eventos' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display font-bold text-xl">Eventos ({eventos.length})</h2>
                    <button
                      type="button"
                      onClick={() => abrirModalCrear('evento')}
                      className="inline-flex items-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] text-[#3B1E12] font-extrabold text-xs sm:text-sm py-2.5 px-4 rounded-2xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Crear evento</span>
                    </button>
                  </div>

                  {eventos.length === 0 ? (
                    <div className="card-artesanal rounded-3xl p-6 text-sm text-[#5C3422]">
                      Aún no hay eventos creados.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {eventos.map((ev) => (
                        <div
                          key={ev.id}
                          className="card-artesanal rounded-2xl p-4 flex items-start justify-between gap-3"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            {ev.imagen_url && (
                              <img
                                src={ev.imagen_url}
                                alt={ev.titulo}
                                className="w-16 h-16 rounded-xl object-cover border border-[#3B1E12] shrink-0"
                              />
                            )}
                            <div className="min-w-0">
                              <h3 className="font-display font-bold text-base">{ev.titulo}</h3>
                              <p className="text-xs text-[#5C3422] mt-0.5">
                                {ev.resumen || ev.detalles}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => abrirModalEditarEvento(ev)}
                              aria-label="Editar evento"
                              className="p-2 rounded-xl bg-[#E8F3FD] hover:bg-[#d2e8fc] border border-[#3B1E12] cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setObjetivoEliminar({
                                  tipo: 'evento',
                                  id: ev.id,
                                  nombre: ev.titulo,
                                })
                              }
                              aria-label="Eliminar evento"
                              className="p-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-700 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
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

      {/* MODAL CREAR PRODUCTO */}
      {modalCrearAbierto === 'producto' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs overflow-y-auto"
          onClick={() => solicitarCancelarCreacion('producto')}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-[#FDF8F2] border-2 border-[#3B1E12] shadow-[8px_8px_0px_#3B1E12] p-5 sm:p-6 my-auto max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-[#3B1E12]/15">
              <h2 className="font-display font-extrabold text-xl text-[#3B1E12]">
                Nuevo producto
              </h2>
              <button
                type="button"
                onClick={() => solicitarCancelarCreacion('producto')}
                aria-label="Cerrar modal de nuevo producto"
                className="p-2 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] border border-[#3B1E12] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={crearNuevoProducto} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-extrabold uppercase mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  value={nuevoProdNombre}
                  onChange={(e) => setNuevoProdNombre(e.target.value)}
                  placeholder="Ej. Pastel Tres Leches"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold uppercase mb-1">
                    Categoría
                  </label>
                  <select
                    value={nuevoProdCategoriaId}
                    onChange={(e) => setNuevoProdCategoriaId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-sm"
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
                      checked={nuevoProdActivo}
                      onChange={(e) => setNuevoProdActivo(e.target.checked)}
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
                  value={nuevoProdDescripcion}
                  onChange={(e) => setNuevoProdDescripcion(e.target.value)}
                  placeholder="Describe el sabor, relleno o presentación..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase">
                  Fotografía del producto
                </label>
                {nuevoProdImagenUrl && (
                  <div className="w-full max-h-44 rounded-2xl overflow-hidden border-2 border-[#3B1E12] bg-[#F5EAE0] flex items-center justify-center p-2">
                    <img
                      src={nuevoProdImagenUrl}
                      alt="Vista previa del producto"
                      className="max-h-40 w-auto object-contain rounded-xl"
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="url"
                    value={nuevoProdImagenUrl}
                    onChange={(e) => setNuevoProdImagenUrl(e.target.value)}
                    placeholder="https://... o sube una foto"
                    className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-white border-2 border-[#3B1E12] text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8F3FD] border-2 border-[#3B1E12] text-xs font-extrabold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Subir foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const archivo = e.target.files?.[0];
                        e.target.value = '';
                        await manejarSubidaArchivo(archivo, 'productos', setNuevoProdImagenUrl);
                      }}
                    />
                  </label>
                </div>
              </div>

              {renderEditorVariantes(nuevoProdVariantes, setNuevoProdVariantes)}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#3B1E12]/15">
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => solicitarCancelarCreacion('producto')}
                  className="px-4 py-2.5 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] text-xs font-extrabold border-2 border-[#3B1E12] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="inline-flex items-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] disabled:opacity-60 text-[#3B1E12] font-extrabold text-xs sm:text-sm py-2.5 px-5 rounded-xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{guardando ? 'Guardando...' : 'Publicar producto'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CREAR CATEGORÍA */}
      {modalCrearAbierto === 'categoria' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          onClick={() => solicitarCancelarCreacion('categoria')}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#FDF8F2] border-2 border-[#3B1E12] shadow-[8px_8px_0px_#3B1E12] p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-[#3B1E12]/15">
              <h2 className="font-display font-extrabold text-xl text-[#3B1E12]">
                Nueva categoría
              </h2>
              <button
                type="button"
                onClick={() => solicitarCancelarCreacion('categoria')}
                aria-label="Cerrar modal de nueva categoría"
                className="p-2 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] border border-[#3B1E12] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={crearNuevaCategoria} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-extrabold uppercase mb-1">
                  Nombre de categoría
                </label>
                <input
                  type="text"
                  required
                  value={nuevaCatNombre}
                  onChange={(e) => setNuevaCatNombre(e.target.value)}
                  placeholder="Ej. Pasteles, Flanes, Galletas"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => solicitarCancelarCreacion('categoria')}
                  className="px-4 py-2.5 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] text-xs font-extrabold border-2 border-[#3B1E12] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="inline-flex items-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] disabled:opacity-60 text-[#3B1E12] font-extrabold text-xs sm:text-sm py-2.5 px-5 rounded-xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{guardando ? 'Guardando...' : 'Guardar categoría'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CREAR EVENTO */}
      {modalCrearAbierto === 'evento' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs overflow-y-auto"
          onClick={() => solicitarCancelarCreacion('evento')}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-[#FDF8F2] border-2 border-[#3B1E12] shadow-[8px_8px_0px_#3B1E12] p-5 sm:p-6 my-auto max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-[#3B1E12]/15">
              <h2 className="font-display font-extrabold text-xl text-[#3B1E12]">
                Nuevo evento
              </h2>
              <button
                type="button"
                onClick={() => solicitarCancelarCreacion('evento')}
                aria-label="Cerrar modal de nuevo evento"
                className="p-2 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] border border-[#3B1E12] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={crearNuevoEvento} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-extrabold uppercase mb-1">Título</label>
                <input
                  type="text"
                  required
                  value={nuevoEvTitulo}
                  onChange={(e) => setNuevoEvTitulo(e.target.value)}
                  placeholder="Ej. Bodas, Cumpleaños, Bautizos"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase mb-1">
                  Resumen / Descripción del evento
                </label>
                <textarea
                  rows={3}
                  required
                  value={nuevoEvResumen}
                  onChange={(e) => setNuevoEvResumen(e.target.value)}
                  placeholder="Ej. Pasteles temáticos, golosinas, mesas dulces y detalles personalizados."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase">Imagen</label>
                {nuevoEvImagenUrl && (
                  <div className="w-full max-h-44 rounded-2xl overflow-hidden border-2 border-[#3B1E12] bg-[#F5EAE0] flex items-center justify-center p-2">
                    <img
                      src={nuevoEvImagenUrl}
                      alt="Vista previa del evento"
                      className="max-h-40 w-auto object-contain rounded-xl"
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="url"
                    value={nuevoEvImagenUrl}
                    onChange={(e) => setNuevoEvImagenUrl(e.target.value)}
                    placeholder="https://... o sube una imagen"
                    className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-white border-2 border-[#3B1E12] text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8F3FD] border-2 border-[#3B1E12] text-xs font-extrabold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Subir foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const archivo = e.target.files?.[0];
                        e.target.value = '';
                        await manejarSubidaArchivo(archivo, 'eventos', setNuevoEvImagenUrl);
                      }}
                    />
                  </label>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={nuevoEvActivo}
                  onChange={(e) => setNuevoEvActivo(e.target.checked)}
                  className="w-4 h-4 accent-[#3B1E12]"
                />
                <span>Mostrar en sección de eventos</span>
              </label>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#3B1E12]/15">
                <button
                  type="button"
                  disabled={guardando}
                  onClick={() => solicitarCancelarCreacion('evento')}
                  className="px-4 py-2.5 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] text-xs font-extrabold border-2 border-[#3B1E12] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="inline-flex items-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] disabled:opacity-60 text-[#3B1E12] font-extrabold text-xs sm:text-sm py-2.5 px-5 rounded-xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{guardando ? 'Guardando...' : 'Guardar evento'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NOTIFICACIÓN DE CONFIRMACIÓN AL CANCELAR FORMULARIO DE CREACIÓN */}
      {confirmarCancelarCreacion && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setConfirmarCancelarCreacion(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#FDF8F2] border-2 border-[#3B1E12] shadow-[8px_8px_0px_#3B1E12] p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-100 border-2 border-amber-700 text-amber-900 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-extrabold text-lg text-[#3B1E12]">
                  ¿Cancelar formulario?
                </h2>
                <p className="text-xs sm:text-sm text-[#5C3422] mt-1 leading-relaxed">
                  Acepta cancelar para cerrar y descartar los datos ingresados, o elige seguir
                  llenando el formulario.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmarCancelarCreacion(null)}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-[#F5EAE0] text-xs sm:text-sm font-extrabold text-[#3B1E12] border-2 border-[#3B1E12] cursor-pointer"
              >
                Seguir llenando
              </button>
              <button
                type="button"
                onClick={aceptarCancelarCreacion}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs sm:text-sm font-extrabold text-white border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EDITAR PRODUCTO */}
      {editProdDraft && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs overflow-y-auto"
          onClick={() => !guardando && cerrarModalEditarProducto()}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-[#FDF8F2] border-2 border-[#3B1E12] shadow-[8px_8px_0px_#3B1E12] p-5 sm:p-6 my-auto max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-[#3B1E12]/15">
              <h2 className="font-display font-extrabold text-xl text-[#3B1E12]">
                Editar producto
              </h2>
              <button
                type="button"
                onClick={cerrarModalEditarProducto}
                aria-label="Cerrar modal de edición de producto"
                className="p-2 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] border border-[#3B1E12] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={guardarEdicionProducto} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-extrabold uppercase mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  value={editProdDraft.nombre}
                  onChange={(e) =>
                    setEditProdDraft({ ...editProdDraft, nombre: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold uppercase mb-1">Categoría</label>
                  <select
                    value={editProdDraft.categoriaId}
                    onChange={(e) =>
                      setEditProdDraft({ ...editProdDraft, categoriaId: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-sm"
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
                      checked={editProdDraft.activo}
                      onChange={(e) =>
                        setEditProdDraft({ ...editProdDraft, activo: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#3B1E12]"
                    />
                    <span>Visible en catálogo público</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase mb-1">Descripción</label>
                <textarea
                  rows={3}
                  required
                  value={editProdDraft.descripcion}
                  onChange={(e) =>
                    setEditProdDraft({ ...editProdDraft, descripcion: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase">
                  Fotografía del producto
                </label>
                {editProdDraft.imagenUrl && (
                  <div className="w-full max-h-44 rounded-2xl overflow-hidden border-2 border-[#3B1E12] bg-[#F5EAE0] flex items-center justify-center p-2">
                    <img
                      src={editProdDraft.imagenUrl}
                      alt="Vista previa del producto"
                      className="max-h-40 w-auto object-contain rounded-xl"
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="url"
                    value={editProdDraft.imagenUrl}
                    onChange={(e) =>
                      setEditProdDraft({ ...editProdDraft, imagenUrl: e.target.value })
                    }
                    placeholder="https://... o sube una foto"
                    className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-white border-2 border-[#3B1E12] text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8F3FD] border-2 border-[#3B1E12] text-xs font-extrabold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Subir foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const archivo = e.target.files?.[0];
                        e.target.value = '';
                        await manejarSubidaArchivo(archivo, 'productos', (url) =>
                          setEditProdDraft((prev) => (prev ? { ...prev, imagenUrl: url } : prev))
                        );
                      }}
                    />
                  </label>
                </div>
              </div>

              {renderEditorVariantes(editProdDraft.variantes, (nextVariantes) =>
                setEditProdDraft({ ...editProdDraft, variantes: nextVariantes })
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#3B1E12]/15">
                <button
                  type="button"
                  onClick={cerrarModalEditarProducto}
                  className="px-4 py-2.5 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] text-xs font-extrabold border-2 border-[#3B1E12] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="inline-flex items-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] disabled:opacity-60 text-[#3B1E12] font-extrabold text-xs sm:text-sm py-2.5 px-5 rounded-xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{guardando ? 'Guardando...' : 'Guardar cambios'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR CATEGORÍA */}
      {editCat && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          onClick={() => !guardando && setEditCat(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#FDF8F2] border-2 border-[#3B1E12] shadow-[8px_8px_0px_#3B1E12] p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-[#3B1E12]/15">
              <h2 className="font-display font-extrabold text-xl text-[#3B1E12]">
                Editar categoría
              </h2>
              <button
                type="button"
                onClick={() => setEditCat(null)}
                aria-label="Cerrar modal de edición de categoría"
                className="p-2 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] border border-[#3B1E12] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={guardarEdicionCategoria} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-extrabold uppercase mb-1">
                  Nombre de categoría
                </label>
                <input
                  type="text"
                  required
                  value={editCat.nombre}
                  onChange={(e) => setEditCat({ ...editCat, nombre: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditCat(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] text-xs font-extrabold border-2 border-[#3B1E12] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="inline-flex items-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] disabled:opacity-60 text-[#3B1E12] font-extrabold text-xs sm:text-sm py-2.5 px-5 rounded-xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{guardando ? 'Guardando...' : 'Actualizar categoría'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDITAR EVENTO */}
      {editEvDraft && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs overflow-y-auto"
          onClick={() => !guardando && cerrarModalEditarEvento()}
        >
          <div
            className="w-full max-w-xl rounded-3xl bg-[#FDF8F2] border-2 border-[#3B1E12] shadow-[8px_8px_0px_#3B1E12] p-5 sm:p-6 my-auto max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b-2 border-[#3B1E12]/15">
              <h2 className="font-display font-extrabold text-xl text-[#3B1E12]">Editar evento</h2>
              <button
                type="button"
                onClick={cerrarModalEditarEvento}
                aria-label="Cerrar modal de edición de evento"
                className="p-2 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] border border-[#3B1E12] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={guardarEdicionEvento} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-extrabold uppercase mb-1">Título</label>
                <input
                  type="text"
                  required
                  value={editEvDraft.titulo}
                  onChange={(e) => setEditEvDraft({ ...editEvDraft, titulo: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold uppercase mb-1">
                  Resumen / Descripción del evento
                </label>
                <textarea
                  rows={3}
                  required
                  value={editEvDraft.resumen}
                  onChange={(e) => setEditEvDraft({ ...editEvDraft, resumen: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#3B1E12] text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-extrabold uppercase">Imagen</label>
                {editEvDraft.imagenUrl && (
                  <div className="w-full max-h-44 rounded-2xl overflow-hidden border-2 border-[#3B1E12] bg-[#F5EAE0] flex items-center justify-center p-2">
                    <img
                      src={editEvDraft.imagenUrl}
                      alt="Vista previa del evento"
                      className="max-h-40 w-auto object-contain rounded-xl"
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="url"
                    value={editEvDraft.imagenUrl}
                    onChange={(e) =>
                      setEditEvDraft({ ...editEvDraft, imagenUrl: e.target.value })
                    }
                    placeholder="https://... o sube una imagen"
                    className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-white border-2 border-[#3B1E12] text-xs"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E8F3FD] border-2 border-[#3B1E12] text-xs font-extrabold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Subir foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const archivo = e.target.files?.[0];
                        e.target.value = '';
                        await manejarSubidaArchivo(archivo, 'eventos', (url) =>
                          setEditEvDraft((prev) => (prev ? { ...prev, imagenUrl: url } : prev))
                        );
                      }}
                    />
                  </label>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={editEvDraft.activo}
                  onChange={(e) => setEditEvDraft({ ...editEvDraft, activo: e.target.checked })}
                  className="w-4 h-4 accent-[#3B1E12]"
                />
                <span>Mostrar en sección de eventos</span>
              </label>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#3B1E12]/15">
                <button
                  type="button"
                  onClick={cerrarModalEditarEvento}
                  className="px-4 py-2.5 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] text-xs font-extrabold border-2 border-[#3B1E12] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="inline-flex items-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] disabled:opacity-60 text-[#3B1E12] font-extrabold text-xs sm:text-sm py-2.5 px-5 rounded-xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{guardando ? 'Guardando...' : 'Actualizar evento'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMAR ELIMINACIÓN */}
      {objetivoEliminar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
          onClick={() => !guardando && setObjetivoEliminar(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#FDF8F2] border-2 border-[#3B1E12] shadow-[8px_8px_0px_#3B1E12] p-5 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-100 border-2 border-rose-700 text-rose-900 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display font-extrabold text-lg text-[#3B1E12]">
                  {objetivoEliminar.tipo === 'producto' && '¿Eliminar producto?'}
                  {objetivoEliminar.tipo === 'categoria' && '¿Eliminar categoría?'}
                  {objetivoEliminar.tipo === 'evento' && '¿Eliminar evento?'}
                </h2>
                <p className="text-xs sm:text-sm text-[#5C3422] mt-1 leading-relaxed">
                  Se eliminará{' '}
                  <span className="font-extrabold text-[#3B1E12]">
                    &ldquo;{objetivoEliminar.nombre}&rdquo;
                  </span>
                  . Esta acción no se puede deshacer.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={guardando}
                onClick={() => setObjetivoEliminar(null)}
                className="px-4 py-2.5 rounded-xl bg-[#F5EAE0] hover:bg-[#e8d7c7] text-xs font-extrabold border-2 border-[#3B1E12] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={guardando}
                onClick={confirmarEliminacion}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>{guardando ? 'Eliminando...' : 'Sí, eliminar'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}