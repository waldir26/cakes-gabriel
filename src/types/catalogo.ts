export type EstadoDisponibilidad = 'disponible' | 'agotado' | 'no_disponible';

export interface Categoria {
  id: string;
  nombre: string;
  slug: string;
  orden: number;
}

export interface ProductoVariante {
  id: string;
  producto_id: string;
  etiqueta_tamano: string;
  precio: number;
  estado: EstadoDisponibilidad;
  orden: number;
}

export interface Producto {
  id: string;
  categoria_id: string | null;
  nombre: string;
  descripcion: string;
  imagen_url: string | null;
  activo: boolean;
  categorias?: Categoria | null;
  producto_variantes: ProductoVariante[];
}

export interface Evento {
  id: string;
  titulo: string;
  resumen: string;
  detalles: string;
  imagen_url: string | null;
  orden: number;
}

export interface Arreglo {
  id: string;
  titulo: string;
  descripcion: string;
  precio_referencia: number | null;
  estado: EstadoDisponibilidad;
  imagen_url: string | null;
  orden: number;
}

export interface ConfiguracionNegocio {
  id: number;
  nombre_negocio: string;
  eslogan: string;
  whatsapp_numero: string;
  horarios: string;
  ubicacion_texto: string;
  maps_url: string;
  instagram_url: string;
  facebook_url: string;
  tiktok_url: string;
}