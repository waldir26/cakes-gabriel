import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import type { Producto } from '../types/catalogo';
import type { ContextoCatalogoPublico } from '../layouts/LayoutPublico';
import { crearUrlWhatsApp } from '../utils/whatsapp';
import { IconoWhatsApp } from '../components/public/IconosSociales';
import { BordeOrganico } from '../components/public/BordeOrganico';
import { HeroSection } from '../components/public/HeroSection';
import { CatalogoSection } from '../components/public/CatalogoSection';
import { ModalProducto } from '../components/public/ModalProducto';
import { EntradaAnimada } from '../components/public/EntradaAnimada';

export function HomePage() {
  const { datos, cargando } = useOutletContext<ContextoCatalogoPublico>();
  const [productoModal, setProductoModal] = useState<Producto | null>(null);

  const numeroWhatsapp = datos.configuracion.whatsapp_numero || '50372836123';
  const urlWhatsappPersonalizado = crearUrlWhatsApp(
    numeroWhatsapp,
    "¡Hola Cake's Gabriel! No vi lo que buscaba en el catálogo y me gustaría consultar por un pedido especial o personalizado."
  );

  return (
    <>
      <HeroSection whatsappNumero={numeroWhatsapp} />

      <BordeOrganico colorSuperior="#FDF8F2" colorInferior="#F5EAE0" variante="glaseado" />

      <EntradaAnimada direccion="izquierda">
        <CatalogoSection
          categorias={datos.categorias}
          productos={datos.productos}
          cargando={cargando}
          onSeleccionarProducto={(prod) => setProductoModal(prod)}
        />
      </EntradaAnimada>

      <BordeOrganico colorSuperior="#F5EAE0" colorInferior="#FDF8F2" variante="onda" />

      <section className="bg-[#FDF8F2] py-14 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E8F3FD] text-[#3B1E12] border-2 border-[#3B1E12] shadow-[2px_2px_0px_#3B1E12] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#68A8E8]" />
            A tu medida
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl md:text-4xl text-[#3B1E12] tracking-tight">
            ¿No viste lo que buscabas? ¡Podemos armarlo juntos!
          </h2>
          <p className="text-sm sm:text-base text-[#5C3422] max-w-2xl mx-auto mt-3 leading-relaxed">
            Si buscas un tamaño especial, una combinación distinta o un detalle para una ocasión
            única que aún no aparece en el catálogo, cuéntanos tu idea por WhatsApp y revisamos
            cómo prepararlo.
          </p>
          <div className="mt-6">
            <a
              href={urlWhatsappPersonalizado}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5b] text-[#3B1E12] font-extrabold text-sm sm:text-base px-6 py-3.5 rounded-2xl border-2 border-[#3B1E12] shadow-[4px_4px_0px_#3B1E12] transition-transform active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FDF8F2]"
            >
              <IconoWhatsApp className="w-5 h-5 text-[#3B1E12]" />
              <span>Contar mi idea por WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      <BordeOrganico colorSuperior="#FDF8F2" colorInferior="#3B1E12" variante="glaseado" />

      <ModalProducto
        producto={productoModal}
        whatsappNumero={numeroWhatsapp}
        onCerrar={() => setProductoModal(null)}
      />
    </>
  );
}