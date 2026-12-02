import { supabase } from '../lib/supabase';
import type {
  Arreglo,
  Categoria,
  ConfiguracionNegocio,
  Evento,
  Producto,
} from '../types/catalogo';

export interface DatosPublicosCatalogo {
  categorias: Categoria[];
  productos: Producto[];
  eventos: Evento[];
  arreglos: Arreglo[];
  configuracion: ConfiguracionNegocio;
}

const CONFIG_DEFAULT: ConfiguracionNegocio = {
  id: 1,
  nombre_negocio: "Cake's Gabriel",
  eslogan: 'Creamos sonrisas con un dulce sabor',
  whatsapp_numero: '50372836123',
  horarios: 'Lunes a Sábado: 8:00 AM - 6:00 PM',
  ubicacion_texto: 'Pedidos bajo encargo y entrega coordinada',
  maps_url: 'https://maps.google.com',
  instagram_url: '',
  facebook_url: '',
  tiktok_url: '',
};

export async function obtenerCatalogoPublico(): Promise<DatosPublicosCatalogo> {
  const [catRes, prodRes, evRes, arrRes, cfgRes] = await Promise.all([
    supabase.from('categorias').select('*').order('orden', { ascending: true }),
    supabase
      .from('productos')
      .select('*, categorias(*), producto_variantes(*)')
      .eq('activo', true)
      .order('created_at', { ascending: false }),
    supabase.from('eventos').select('*').order('orden', { ascending: true }),
    supabase.from('arreglos').select('*').order('orden', { ascending: true }),
    supabase.from('configuracion_negocio').select('*').eq('id', 1).maybeSingle(),
  ]);

  if (catRes.error) throw catRes.error;
  if (prodRes.error) throw prodRes.error;
  if (evRes.error) throw evRes.error;
  if (arrRes.error) throw arrRes.error;

  const productosOrdenados = ((prodRes.data as Producto[]) || []).map((prod) => ({
    ...prod,
    producto_variantes: [...(prod.producto_variantes || [])].sort((a, b) => a.orden - b.orden),
  }));

  return {
    categorias: (catRes.data as Categoria[]) || [],
    productos: productosOrdenados,
    eventos: (evRes.data as Evento[]) || [],
    arreglos: (arrRes.data as Arreglo[]) || [],
    configuracion: (cfgRes.data as ConfiguracionNegocio) || CONFIG_DEFAULT,
  };
}