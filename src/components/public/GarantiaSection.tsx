import { Clock, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';

const PILARES_CONFIANZA = [
  {
    titulo: 'Preparación fresca y cuidada',
    descripcion:
      'Elaboramos cada pastel, flan, galleta y detalle con ingredientes seleccionados para mantener sabor, textura y frescura en cada bocado.',
    Icono: Sparkles,
    acento: 'bg-[#E8F3FD]',
  },
  {
    titulo: 'Trato directo y sin intermediarios',
    descripcion:
      'Coordina tu pedido, tamaño y detalles directamente con nosotros por WhatsApp, con claridad en precios, disponibilidad y tiempos de entrega.',
    Icono: HeartHandshake,
    acento: 'bg-[#F5EAE0]',
  },
  {
    titulo: 'Compromiso y puntualidad',
    descripcion:
      'Sabemos que un pastel o arreglo acompaña momentos importantes; cuidamos cada entrega para que llegue en buen estado y a tiempo.',
    Icono: ShieldCheck,
    acento: 'bg-[#E8F3FD]',
  },
  {
    titulo: 'Variedad de tamaños a tu medida',
    descripcion:
      'Desde porciones para compartir en casa hasta presentaciones para reuniones o eventos especiales, eliges la opción que más te convenga.',
    Icono: Clock,
    acento: 'bg-[#F5EAE0]',
  },
];

export function GarantiaSection() {
  return (
    <section id="garantia" className="bg-[#FDF8F2] py-14 md:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E8F3FD] text-[#3B1E12] border-2 border-[#3B1E12] shadow-[2px_2px_0px_#3B1E12] mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-[#68A8E8]" />
            Confianza y Seguridad
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#3B1E12]">
            Pide con tranquilidad, todo está pensado para ti
          </h2>
          <p className="text-[#5C3422] text-sm sm:text-base mt-2">
            En Cake&apos;s Gabriel cuidamos cada detalle desde la preparación hasta la entrega para
            que tu única preocupación sea disfrutar.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PILARES_CONFIANZA.map(({ titulo, descripcion, Icono, acento }) => (
            <div
              key={titulo}
              className="card-artesanal rounded-3xl p-5 flex flex-col justify-between"
            >
              <div>
                <div
                  className={`w-12 h-12 rounded-2xl ${acento} border-2 border-[#3B1E12] flex items-center justify-center mb-4 shadow-[2px_2px_0px_#3B1E12]`}
                >
                  <Icono className="w-6 h-6 text-[#3B1E12]" />
                </div>
                <h3 className="font-display font-bold text-lg text-[#3B1E12] leading-snug">
                  {titulo}
                </h3>
                <p className="text-sm text-[#5C3422] mt-2 leading-relaxed">{descripcion}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}