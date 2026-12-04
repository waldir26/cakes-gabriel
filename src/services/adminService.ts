import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type {
  Arreglo,
  Categoria,
  ConfiguracionNegocio,
  EstadoDisponibilidad,
  Evento,
  Producto,
} from '../types/catalogo';

export interface NuevaVarianteInput {
  etiqueta_tamano: string;
  precio: number;
  estado: EstadoDisponibilidad;
  orden?: number;
}

export interface NuevoProductoInput {
  nombre: string;
  descripcion: string;
  categoria_id: string | null;
  imagen_url: string | null;
  activo: boolean;
}

export interface NuevaCategoriaInput {
  nombre: string;
  slug?: string;
}

export interface NuevoEventoInput {
  titulo: string;
  resumen: string;
  detalles: string;
  imagen_url: string | null;
  activo: boolean;
}

export interface NuevoArregloInput {
  titulo: string;
  descripcion: string;
  precio_referencia: number | null;
  imagen_url: string | null;
  estado: EstadoDisponibilidad;
  activo: boolean;
}

function generarSlug(texto: string): string {
  const base = texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return base || `categoria-${Date.now()}`;
}

function lanzarErrorSupabase(
  error: { message?: string; details?: string; hint?: string } | null
): never {
  const detalle = [error?.message, error?.details, error?.hint].filter(Boolean).join(' — ');
  throw new Error(detalle || 'Error desconocido en Supabase.');
}

function extraerDestinoStorage(
  urlPublica: string | null | undefined
): { bucket: string; path: string } | null {
  if (!urlPublica) return null;

  try {
    const url = new URL(urlPublica);
    const marcador = '/storage/v1/object/public/';
    const indice = url.pathname.indexOf(marcador);
    if (indice === -1) return null;

    const resto = decodeURIComponent(url.pathname.slice(indice + marcador.length));
    const primerSlash = resto.indexOf('/');
    if (primerSlash === -1) return null;

    const bucket = resto.slice(0, primerSlash);
    const path = resto.slice(primerSlash + 1);
    if (!bucket || !path) return null;

    return { bucket, path };
  } catch {
    return null;
  }
}

async function eliminarArchivoStoragePorUrl(urlPublica: string | null | undefined): Promise<void> {
  const destino = extraerDestinoStorage(urlPublica);
  if (!destino) return;

  const { error } = await supabase.storage.from(destino.bucket).remove([destino.path]);
  if (error) {
    console.warn(`No se pudo eliminar la imagen anterior (${destino.path}):`, error.message);
  }
}

async function obtenerImagenActual(
  tabla: 'productos' | 'eventos' | 'arreglos',
  id: string
): Promise<string | null> {
  const { data } = await supabase
    .from(tabla)
    .select('imagen_url')
    .eq('id', id)
    .maybeSingle();

  return (data as { imagen_url: string | null } | null)?.imagen_url ?? null;
}

export async function obtenerSesionAdmin(): Promise<Session | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error) lanzarErrorSupabase(error);
  return data.session;
}

export async function iniciarSesionAdmin(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) lanzarErrorSupabase(error);
}

export async function cerrarSesionAdmin(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) lanzarErrorSupabase(error);
}

// --- CATEGORÍAS ---
export async function crearCategoria(payload: NuevaCategoriaInput): Promise<Categoria> {
  const slug = payload.slug?.trim() || generarSlug(payload.nombre);
  const { data, error } = await supabase
    .from('categorias')
    .insert({ nombre: payload.nombre, slug })
    .select('*')
    .single();
  if (error) lanzarErrorSupabase(error);
  return data as Categoria;
}

export async function actualizarCategoria(
  id: string,
  payload: Partial<NuevaCategoriaInput>
): Promise<Categoria> {
  const datosActualizar: Partial<NuevaCategoriaInput> = { ...payload };
  if (payload.nombre && !payload.slug) {
    datosActualizar.slug = generarSlug(payload.nombre);
  }

  const { data, error } = await supabase
    .from('categorias')
    .update(datosActualizar)
    .eq('id', id)
    .select('*')
    .single();
  if (error) lanzarErrorSupabase(error);
  return data as Categoria;
}

export async function eliminarCategoria(id: string): Promise<void> {
  const { error } = await supabase.from('categorias').delete().eq('id', id);
  if (error) lanzarErrorSupabase(error);
}

// --- PRODUCTOS Y VARIANTES ---
export async function crearProductoConVariantes(
  producto: NuevoProductoInput,
  variantes: NuevaVarianteInput[]
): Promise<Producto> {
  const { data: prodCreado, error: prodError } = await supabase
    .from('productos')
    .insert(producto)
    .select('*')
    .single();
  if (prodError) lanzarErrorSupabase(prodError);

  if (variantes.length > 0) {
    const filasVariantes = variantes.map((v, idx) => ({
      producto_id: prodCreado.id,
      etiqueta_tamano: v.etiqueta_tamano,
      precio: v.precio,
      estado: v.estado,
      orden: v.orden ?? idx,
    }));

    const { error: varError } = await supabase
      .from('producto_variantes')
      .insert(filasVariantes);
    if (varError) lanzarErrorSupabase(varError);
  }

  return prodCreado as Producto;
}

export async function actualizarProductoConVariantes(
  id: string,
  producto: Partial<NuevoProductoInput>,
  variantes: NuevaVarianteInput[]
): Promise<void> {
  const imagenAnterior =
    producto.imagen_url !== undefined ? await obtenerImagenActual('productos', id) : null;

  const { error: prodError } = await supabase
    .from('productos')
    .update(producto)
    .eq('id', id);
  if (prodError) lanzarErrorSupabase(prodError);

  const { error: delError } = await supabase
    .from('producto_variantes')
    .delete()
    .eq('producto_id', id);
  if (delError) lanzarErrorSupabase(delError);

  if (variantes.length > 0) {
    const filasVariantes = variantes.map((v, idx) => ({
      producto_id: id,
      etiqueta_tamano: v.etiqueta_tamano,
      precio: v.precio,
      estado: v.estado,
      orden: v.orden ?? idx,
    }));

    const { error: insError } = await supabase
      .from('producto_variantes')
      .insert(filasVariantes);
    if (insError) lanzarErrorSupabase(insError);
  }

  if (
    producto.imagen_url !== undefined &&
    imagenAnterior &&
    imagenAnterior !== producto.imagen_url
  ) {
    await eliminarArchivoStoragePorUrl(imagenAnterior);
  }
}

export async function eliminarProducto(id: string): Promise<void> {
  const imagenAnterior = await obtenerImagenActual('productos', id);

  const { error } = await supabase.from('productos').delete().eq('id', id);
  if (error) lanzarErrorSupabase(error);

  await eliminarArchivoStoragePorUrl(imagenAnterior);
}

// --- EVENTOS ---
export async function crearEvento(payload: NuevoEventoInput): Promise<Evento> {
  const { data, error } = await supabase
    .from('eventos')
    .insert(payload)
    .select('*')
    .single();
  if (error) lanzarErrorSupabase(error);
  return data as Evento;
}

export async function actualizarEvento(
  id: string,
  payload: Partial<NuevoEventoInput>
): Promise<Evento> {
  const imagenAnterior =
    payload.imagen_url !== undefined ? await obtenerImagenActual('eventos', id) : null;

  const { data, error } = await supabase
    .from('eventos')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();
  if (error) lanzarErrorSupabase(error);

  if (
    payload.imagen_url !== undefined &&
    imagenAnterior &&
    imagenAnterior !== payload.imagen_url
  ) {
    await eliminarArchivoStoragePorUrl(imagenAnterior);
  }

  return data as Evento;
}

export async function eliminarEvento(id: string): Promise<void> {
  const imagenAnterior = await obtenerImagenActual('eventos', id);

  const { error } = await supabase.from('eventos').delete().eq('id', id);
  if (error) lanzarErrorSupabase(error);

  await eliminarArchivoStoragePorUrl(imagenAnterior);
}

// --- DETALLES Y ARREGLOS ---
export async function crearArreglo(payload: NuevoArregloInput): Promise<Arreglo> {
  const { data, error } = await supabase
    .from('arreglos')
    .insert(payload)
    .select('*')
    .single();
  if (error) lanzarErrorSupabase(error);
  return data as Arreglo;
}

export async function actualizarArreglo(
  id: string,
  payload: Partial<NuevoArregloInput>
): Promise<Arreglo> {
  const imagenAnterior =
    payload.imagen_url !== undefined ? await obtenerImagenActual('arreglos', id) : null;

  const { data, error } = await supabase
    .from('arreglos')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();
  if (error) lanzarErrorSupabase(error);

  if (
    payload.imagen_url !== undefined &&
    imagenAnterior &&
    imagenAnterior !== payload.imagen_url
  ) {
    await eliminarArchivoStoragePorUrl(imagenAnterior);
  }

  return data as Arreglo;
}

export async function eliminarArreglo(id: string): Promise<void> {
  const imagenAnterior = await obtenerImagenActual('arreglos', id);

  const { error } = await supabase.from('arreglos').delete().eq('id', id);
  if (error) lanzarErrorSupabase(error);

  await eliminarArchivoStoragePorUrl(imagenAnterior);
}

// --- CONFIGURACIÓN DEL NEGOCIO ---
export async function actualizarConfiguracionNegocio(
  payload: Partial<ConfiguracionNegocio>
): Promise<void> {
  const { error } = await supabase
    .from('configuracion_negocio')
    .update(payload)
    .eq('id', 1);
  if (error) lanzarErrorSupabase(error);
}