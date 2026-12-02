import { Wand2 } from 'lucide-react';
import { crearUrlWhatsApp, mensajeConsultaServicio } from '../../utils/whatsapp';
import { IconoWhatsApp } from './IconosSociales';

interface PedidoPersonalizadoSectionProps {
  whatsappNumero: string;
}

export function PedidoPersonalizadoSection({ whatsappNumero }: PedidoPersonalizadoSectionProps) {
  const urlWsp = crearUrlWhatsApp(
    whatsappNumero,
    mensajeConsultaServicio('Pedido personalizado', 'Personalizado')
  );

  return (
    <section className="bg-[#F5EAE0] py-14 md:py-18">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="rounded-[2rem] bg-white border-2 border-[#3B1E12] shadow-[6px_6px_0px_#3B1E12] p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2.5 text-center md:text-left max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E8F3FD] text-[#3B1E12] border border-[#3B1E12]">
              <Wand2 className="w-3.5 h-3.5 text-[#68A8E8]" />
              Pedidos a Medida
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#3B1E12]">
              ¿No viste lo que buscabas? ¡Podemos armarlo juntos!
            </h2>
            <p className="text-sm sm:text-base text-[#5C3422] leading-relaxed">
              Si buscas un tamaño especial, una combinación distinta o un detalle para una ocasión
              única que aún no aparece en el catálogo, cuéntanos tu idea por WhatsApp y revisamos
              cómo prepararlo.
            </p>
          </div>

          <a
            href={urlWsp}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-2.5 bg-[#25D366] hover:bg-[#1ebe5b] text-[#3B1E12] font-extrabold text-sm sm:text-base px-6 py-4 rounded-2xl border-2 border-[#3B1E12] shadow-[4px_4px_0px_#3B1E12] transition-transform active:translate-y-0.5"
          >
            <IconoWhatsApp className="w-5 h-5 text-[#3B1E12]" />
            <span>Armar pedido por WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
}