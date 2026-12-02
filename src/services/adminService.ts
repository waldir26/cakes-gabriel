import { supabase } from '../lib/supabase';
import type {
  Arreglo,
  Categoria,
  ConfiguracionNegocio,
  EstadoDisponibilidad,
  Evento,
  Producto,
} from '../types/catalogo';

export interface VarianteInput {
  id?: string;
  etiqueta_tamano: string;
  precio: number;
  estado: EstadoDisponibilidad;
  orden: number;
}

export interface ProductoInput {
  categoria_id: string | null;
  nombre: string;
  descripcion: string;
  imagen_url: string | null;
  activo: boolean;
  variantes: VarianteInput[];
}

// --- AUTENTICACIÓN ---
export async function iniciarSesionAdmin(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function cerrarSesionAdmin() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

// --- CATEGORÍAS ---
export async function listarCategorias(): Promise<Categoria[]> {
  const { data, error } = await supabase.from('categorias').select('*').order('orden', { ascending: true });
  if (error) throw error;
  return (data as Categoria[]) || [];
}

export async function guardarCategoria(categoria: Omit<Categoria, 'id'> & { id?: string }) {
  const slug = categoria.nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const payload = { nombre: categoria.nombre.trim(), slug, orden: categoria.orden };

  if (categoria.id) {
    const { error } = await supabase.from('categorias').update(payload).eq('id', categoria.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('categorias').insert(payload);
    if (error) throw error;
  }
}

export async function eliminarCategoria(id: string) {
  const { error } = await supabase.from('categorias').delete().eq('id', id);
  if (error) throw error;
}

// --- PRODUCTOS Y VARIANTES DE TAMAÑO ---
export async function listarTodosProductos(): Promise<Producto[]> {
  const { data, error } = await supabase
    .from('productos')
    .select('*, categorias(*), producto_variantes(*)')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return ((data as Producto[]) || []).map((p) => ({
    ...p,
    producto_variantes: [...(p.producto_variantes || [])].sort((a, b) => a.orden - b.orden),
  }));
}

export async function guardarProductoConVariantes(input: ProductoInput, productoId?: string) {
  const datosProducto = {
    categoria_id: input.categoria_id || null,
    nombre: input.nombre.trim(),
    descripcion: input.descripcion.trim(),
    imagen_url: input.imagen_url,
    activo: input.activo,
  };

  let idFinal = productoId;

  if (productoId) {
    const { error } = await supabase.from('productos').update(datosProducto).eq('id', productoId);
    if (error) throw error;

    const { error: delError } = await supabase
      .from('producto_variantes')
      .delete()
      .eq('producto_id', productoId);
    if (delError) throw delError;
  } else {
    const { data, error } = await supabase
      .from('productos')
      .insert(datosProducto)
      .select('id')
      .single();
    if (error) throw error;
    idFinal = data.id;
  }

  if (idFinal && input.variantes.length > 0) {
    const filasVariantes = input.variantes.map((v, idx) => ({
      producto_id: idFinal,
      etiqueta_tamano: v.etiqueta_tamano.trim(),
      precio: Number(v.precio),
      estado: v.estado,
      orden: idx,
    }));

    const { error: varError } = await supabase.from('producto_variantes').insert(filasVariantes);
    if (varError) throw varError;
  }
}

export async function eliminarProducto(id: string) {
  const { error } = await supabase.from('productos').delete().eq('id', id);
  if (error) throw error;
}

// --- EVENTOS (BODAS, CUMPLEAÑOS, BAUTIZOS) ---
export async function listarEventos(): Promise<Evento[]> {
  const { data, error } = await supabase.from('eventos').select('*').order('orden', { ascending: true });
  if (error) throw error;
  return (data as Evento[]) || [];
}

export async function guardarEvento(evento: Omit<Evento, 'id'> & { id?: string }) {
  const payload = {
    titulo: evento.titulo.trim(),
    resumen: evento.resumen.trim(),
    detalles: evento.detalles.trim(),
    imagen_url: evento.imagen_url,
    orden: evento.orden,
  };

  if (evento.id) {
    const { error } = await supabase.from('eventos').update(payload).eq('id', evento.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('eventos').insert(payload);
    if (error) throw error;
  }
}

export async function eliminarEvento(id: string) {
  const { error } = await supabase.from('eventos').delete().eq('id', id);
  if (error) throw error;
}

// --- DETALLES Y ARREGLOS ---
export async function listarArreglos(): Promise<Arreglo[]> {
  const { data, error } = await supabase.from('arreglos').select('*').order('orden', { ascending: true });
  if (error) throw error;
  return (data as Arreglo[]) || [];
}

export async function guardarArreglo(arreglo: Omit<Arreglo, 'id'> & { id?: string }) {
  const payload = {
    titulo: arreglo.titulo.trim(),
    descripcion: arreglo.descripcion.trim(),
    precio_referencia: arreglo.precio_referencia !== null ? Number(arreglo.precio_referencia) : null,
    estado: arreglo.estado,
    imagen_url: arreglo.imagen_url,
    orden: arreglo.orden,
  };

  if (arreglo.id) {
    const { error } = await supabase.from('arreglos').update(payload).eq('id', arreglo.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('arreglos').insert(payload);
    if (error) throw error;
  }
}

export async function eliminarArreglo(id: string) {
  const { error } = await supabase.from('arreglos').delete().eq('id', id);
  if (error) throw error;
}

// --- CONFIGURACIÓN GENERAL ---
export async function obtenerConfiguracion(): Promise<ConfiguracionNegocio | null> {
  const { data, error } = await supabase.from('configuracion_negocio').select('*').eq('id', 1).maybeSingle();
  if (error) throw error;
  return data as ConfiguracionNegocio | null;
}

export async function guardarConfiguracion(config: Omit<ConfiguracionNegocio, 'id'>) {
  const { error } = await supabase
    .from('configuracion_negocio')
    .upsert({ id: 1, ...config }, { onConflict: 'id' });
  if (error) throw error;
}