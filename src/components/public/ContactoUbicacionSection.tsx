import { Clock, ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import type { ConfiguracionNegocio } from '../../types/catalogo';
import { crearUrlWhatsApp } from '../../utils/whatsapp';

interface ContactoUbicacionSectionProps {
  configuracion: ConfiguracionNegocio;
}

const MAPS_LINK_POR_DEFECTO = 'https://maps.app.goo.gl/PC635iNENEX9QXzF7';
const MAPS_EMBED_POR_DEFECTO =
  'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d993.657626350686!2d-88.11919334001263!3d13.722231007071496!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2s!5e1!3m2!1ses-419!2ssv!4v1796229379154!5m2!1ses-419!2ssv';
const FACEBOOK_POR_DEFECTO = 'https://www.facebook.com/profile.php?id=61593947443249';

function IconoFacebook({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.5c0-.9.3-1.6 1.6-1.6h1.7V4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.3v2.4H8v3.2h2.7V22h2.8z" />
    </svg>
  );
}

function IconoInstagram({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function IconoTikTok({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.2 8.2 0 0 0 4.79 1.52V6.77a4.85 4.85 0 0 1-1.02-.08z" />
    </svg>
  );
}

export function ContactoUbicacionSection({ configuracion }: ContactoUbicacionSectionProps) {
  const mapsUrl = configuracion.maps_url?.trim() || MAPS_LINK_POR_DEFECTO;
  const facebookUrl = configuracion.facebook_url?.trim() || FACEBOOK_POR_DEFECTO;
  const instagramUrl = configuracion.instagram_url?.trim() || '';
  const tiktokUrl = configuracion.tiktok_url?.trim() || '';

  const urlWhatsapp = crearUrlWhatsApp(
    configuracion.whatsapp_numero,
    "¡Hola Cake's Gabriel! Quisiera consultar horarios, ubicación o hacer un pedido."
  );

  return (
    <section id="contacto" className="bg-[#FDF8F2] py-14 md:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E8F3FD] text-[#3B1E12] border-2 border-[#3B1E12] shadow-[2px_2px_0px_#3B1E12] mb-3">
            <MapPin className="w-3.5 h-3.5 text-[#68A8E8]" />
            Horarios, Ubicación y Redes
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#3B1E12]">
            Encuéntranos y síguenos de cerca
          </h2>
          <p className="text-[#5C3422] text-sm sm:text-base mt-2">
            Revisa nuestros horarios de atención, abre la ubicación exacta en Google Maps o
            escríbenos directamente por nuestras redes.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Columna izquierda: Horarios, enlace de Maps y redes sociales */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Horarios */}
            <div className="card-artesanal rounded-3xl p-5">
              <div className="flex items-center gap-3 mb-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#E8F3FD] border-2 border-[#3B1E12] flex items-center justify-center">
                  <Clock className="w-5 h-5 text-[#3B1E12]" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#3B1E12]">Horarios</h3>
              </div>
              <p className="text-sm text-[#5C3422] whitespace-pre-line leading-relaxed">
                {configuracion.horarios || 'Lunes a Sábado: 8:00 AM - 6:00 PM'}
              </p>
            </div>

            {/* Ubicación con link de Google Maps */}
            <div className="card-artesanal rounded-3xl p-5">
              <div className="flex items-center gap-3 mb-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#F5EAE0] border-2 border-[#3B1E12] flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-[#3B1E12]" />
                </div>
                <h3 className="font-display font-bold text-xl text-[#3B1E12]">Ubicación</h3>
              </div>
              <p className="text-sm text-[#5C3422] leading-relaxed mb-4">
                {configuracion.ubicacion_texto || 'Visítanos o abre nuestra ubicación en Google Maps.'}
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#68A8E8] hover:bg-[#5799dc] text-[#3B1E12] font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl border-2 border-[#3B1E12] shadow-[3px_3px_0px_#3B1E12] transition-transform active:translate-y-0.5"
              >
                <MapPin className="w-4 h-4" />
                <span>Abrir en Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Redes sociales: Facebook, WhatsApp, Instagram (próximamente) y TikTok (próximamente) */}
            <div className="card-artesanal rounded-3xl p-5">
              <h3 className="font-display font-bold text-xl text-[#3B1E12] mb-3">
                Redes sociales
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5">
                <a
                  href={urlWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="WhatsApp de Cake's Gabriel"
                  className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#FDF8F2] hover:bg-[#25D366]/20 border-2 border-[#3B1E12] transition-colors"
                >
                  <MessageCircle className="w-5 h-5 text-[#25D366] shrink-0" />
                  <span className="text-xs font-extrabold text-[#3B1E12]">WhatsApp</span>
                </a>

                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook de Cake's Gabriel"
                  className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#FDF8F2] hover:bg-[#E8F3FD] border-2 border-[#3B1E12] transition-colors"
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
                    className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#FDF8F2] hover:bg-[#F5EAE0] border-2 border-[#3B1E12] transition-colors"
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
                    <div className="flex items-center gap-2">
                      <IconoInstagram className="w-5 h-5 text-[#5C3422] shrink-0" />
                      <span className="text-xs font-bold text-[#5C3422]">Instagram</span>
                    </div>
                    <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-white border border-[#3B1E12]/30 text-[#5C3422]">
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
                    className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#FDF8F2] hover:bg-[#F5EAE0] border-2 border-[#3B1E12] transition-colors"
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
                    <div className="flex items-center gap-2">
                      <IconoTikTok className="w-5 h-5 text-[#5C3422] shrink-0" />
                      <span className="text-xs font-bold text-[#5C3422]">TikTok</span>
                    </div>
                    <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-white border border-[#3B1E12]/30 text-[#5C3422]">
                      Pronto
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Columna derecha: Mapa interactivo embebido */}
          <div className="lg:col-span-7">
            <div className="h-full min-h-[320px] sm:min-h-[420px] rounded-3xl overflow-hidden border-2 border-[#3B1E12] shadow-[6px_6px_0px_#3B1E12] bg-[#F5EAE0]">
              <iframe
                src={MAPS_EMBED_POR_DEFECTO}
                title="Ubicación de Cake's Gabriel en Google Maps"
                className="w-full h-full min-h-[320px] sm:min-h-[420px] border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}