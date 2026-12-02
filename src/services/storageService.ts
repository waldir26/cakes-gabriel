import { supabase } from '../lib/supabase';

const BUCKET = 'catalogo-imagenes';

export async function subirImagenCatalogo(file: File, carpeta: string): Promise<string> {
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const nombreUnico = `${carpeta}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${extension}`;

  const { error } = await supabase.storage.from(BUCKET).upload(nombreUnico, file, {
    cacheControl: '3600',
    upsert: false,
  });

  if (error) {
    throw new Error(`Error al subir imagen: ${error.message}`);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(nombreUnico);
  return data.publicUrl;
}

export async function eliminarImagenPorUrl(publicUrl: string | null): Promise<void> {
  if (!publicUrl || !publicUrl.includes(`/${BUCKET}/`)) return;

  const rutaRelativa = publicUrl.split(`/${BUCKET}/`)[1];
  if (!rutaRelativa) return;

  await supabase.storage.from(BUCKET).remove([rutaRelativa]);
}