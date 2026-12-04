import { Clock, ExternalLink, MapPin } from 'lucide-react';
import type { ConfiguracionNegocio } from '../../types/catalogo';
import { crearUrlWhatsApp } from '../../utils/whatsapp';
import {
  IconoFacebook,
  IconoInstagram,
  IconoTikTok,
  IconoWhatsApp,
} from './IconosSociales';

interface ContactoUbicacionSectionProps {
  configuracion: ConfiguracionNegocio;
}

const MAPS_EMBED_POR_DEFECTO =
  'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d993.657626350686!2d-88.11919334001263!3d13.722231007071496!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2s!5e1!3m2!1ses-419!2ssv!4v1796229379154!5m2!1ses-419!2ssv';
const MAPS_LINK_POR_DEFECTO = 'https://maps.app.goo.gl/PC635iNENEX9QXzF7';
const FACEBOOK_POR_DEFECTO = 'https://www.facebook.com/profile.php?id=61593947443249';
const DIRECCION_POR_DEFECTO = 'Chilanga, Morazán, El Salvador';

export function ContactoUbicacionSection({ configuracion }: ContactoUbicacionSectionProps) {
  const mapsUrl = configuracion.maps_url?.trim() || MAPS_LINK_POR_DEFECTO;
  const facebookUrl = configuracion.facebook_url?.trim() || FACEBOOK_POR_DEFECTO;
  const instagramUrl = configuracion.instagram_url?.trim() || '';
  const tiktokUrl = configuracion.tiktok_url?.trim() || '';
  const direccionTexto = configuracion.ubicacion_texto?.trim() || DIRECCION_POR_DEFECTO;

  const urlWhatsapp = crearUrlWhatsApp(
    configuracion.whatsapp_numero,
    "¡Hola Cake's Gabriel! Quisiera consultar horarios, ubicación o hacer un pedido."
  );

  const tarjetaHorarios = (
    <div className="card-artesanal rounded-3xl p-5">
      <div className="flex items-center gap-3 mb-2.5">
        <div className="w-10 h-10 rounded-xl bg-[#E8F3FD] border-2 border-[#3B1E12] flex items-center justify-center shrink-0">
          <Clock className="w-5 h-5 text-[#3B1E12]" />
        </div>
        <h3 className="font-display font-bold text-xl text-[#3B1E12]">Horarios</h3>
      </div>
      <p className="text-sm text-[#5C3422] whitespace-pre-line leading-relaxed">
        {configuracion.horarios || 'Lunes a Sábado: 8:00 AM - 6:00 PM'}
      </p>
    </div>
  );

  const tarjetaRedes = (
    <div className="card-artesanal rounded-3xl p-5">
      <h3 className="font-display font-bold text-xl text-[#3B1E12] mb-3">Redes sociales</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <a
          href={urlWhatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp de Cake's Gabriel"
          className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#FDF8F2] hover:bg-[#25D366]/20 border-2 border-[#3B1E12] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12]"
        >
          <IconoWhatsApp className="w-5 h-5 text-[#25D366] shrink-0" />
          <span className="text-xs font-extrabold text-[#3B1E12]">WhatsApp</span>
        </a>

        <a
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook de Cake's Gabriel"
          className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#FDF8F2] hover:bg-[#E8F3FD] border-2 border-[#3B1E12] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12]"
        >
          <IconoFacebook className="w-5 h-5 text-[#1877F2] shrink-0" />
          <span className="text-xs font-extrabold text-[#3B1E12]">Facebook</span>
        </a>

        {instagramUrl ? (
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram de Cake's Gabriel"
            className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#FDF8F2] hover:bg-[#F5EAE0] border-2 border-[#3B1E12] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12]"
          >
            <IconoInstagram className="w-5 h-5 text-[#3B1E12] shrink-0" />
            <span className="text-xs font-extrabold text-[#3B1E12]">Instagram</span>
          </a>
        ) : (
          <div
            title="Instagram próximamente"
            aria-label="Instagram (próximamente)"
            className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#F5EAE0]/70 border-2 border-[#3B1E12]/35 opacity-80"
          >
            <div className="flex items-center gap-2 min-w-0">
              <IconoInstagram className="w-5 h-5 text-[#5C3422] shrink-0" />
              <span className="text-xs font-bold text-[#5C3422] truncate">Instagram</span>
            </div>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-white border border-[#3B1E12]/30 text-[#5C3422] shrink-0">
              Pronto
            </span>
          </div>
        )}

        {tiktokUrl ? (
          <a
            href={tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok de Cake's Gabriel"
            className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#FDF8F2] hover:bg-[#F5EAE0] border-2 border-[#3B1E12] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12]"
          >
            <IconoTikTok className="w-5 h-5 text-[#3B1E12] shrink-0" />
            <span className="text-xs font-extrabold text-[#3B1E12]">TikTok</span>
          </a>
        ) : (
          <div
            title="TikTok próximamente"
            aria-label="TikTok (próximamente)"
            className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-[#F5EAE0]/70 border-2 border-[#3B1E12]/35 opacity-80"
          >
            <div className="flex items-center gap-2 min-w-0">
              <IconoTikTok className="w-5 h-5 text-[#5C3422] shrink-0" />
              <span className="text-xs font-bold text-[#5C3422] truncate">TikTok</span>
            </div>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-white border border-[#3B1E12]/30 text-[#5C3422] shrink-0">
              Pronto
            </span>
          </div>
        )}
      </div>
    </div>
  );

  const bloqueUbicacionYMapa = (
    <div className="h-full flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3 px-1">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#F5EAE0] border-2 border-[#3B1E12] flex items-center justify-center shrink-0 mt-0.5">
            <MapPin className="w-5 h-5 text-[#3B1E12]" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-xl text-[#3B1E12] leading-tight">
              Ubicación
            </h3>
            <p className="text-sm text-[#5C3422] mt-0.5 leading-relaxed">{direccionTexto}</p>
          </div>
        </div>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#E8F3FD] text-[#3B1E12] text-xs font-extrabold border-2 border-[#3B1E12] shadow-[2px_2px_0px_#3B1E12] transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B1E12]"
        >
          <span>Abrir en Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      <div className="flex-1 min-h-[320px] sm:min-h-[400px] rounded-3xl overflow-hidden border-2 border-[#3B1E12] shadow-[6px_6px_0px_#3B1E12] bg-[#F5EAE0]">
        <iframe
          src={MAPS_EMBED_POR_DEFECTO}
          title="Ubicación de Cake's Gabriel en Google Maps"
          className="w-full h-full min-h-[320px] sm:min-h-[400px] border-0"
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );

  return (
    <section id="contacto" className="bg-[#FDF8F2] py-14 md:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E8F3FD] text-[#3B1E12] border-2 border-[#3B1E12] shadow-[2px_2px_0px_#3B1E12] mb-3">
            <MapPin className="w-3.5 h-3.5 text-[#68A8E8]" />
            Horarios, Ubicación y Redes
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#3B1E12] tracking-tight">
            Encuéntranos y síguenos de cerca
          </h2>
          <p className="text-[#5C3422] text-sm sm:text-base mt-2 leading-relaxed">
            Revisa nuestros horarios de atención, consulta la ubicación en el mapa o escríbenos
            directamente por nuestras redes.
          </p>
        </div>

        <div className="flex flex-col gap-6 lg:hidden">
          {tarjetaHorarios}
          {bloqueUbicacionYMapa}
          {tarjetaRedes}
        </div>

        <div className="hidden lg:grid grid-cols-12 gap-7 items-stretch">
          <div className="col-span-5 flex flex-col gap-5">
            {tarjetaHorarios}
            {tarjetaRedes}
          </div>
          <div className="col-span-7">{bloqueUbicacionYMapa}</div>
        </div>
      </div>
    </section>
  );
}