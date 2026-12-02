import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import type { ConfiguracionNegocio } from '../../types/catalogo';
import { crearUrlWhatsApp } from '../../utils/whatsapp';
import {
  IconoFacebook,
  IconoInstagram,
  IconoTikTok,
  IconoWhatsApp,
} from './IconosSociales';

interface FooterPublicoProps {
  configuracion: ConfiguracionNegocio;
}

const MAPS_LINK_POR_DEFECTO = 'https://maps.app.goo.gl/PC635iNENEX9QXzF7';
const FACEBOOK_POR_DEFECTO = 'https://www.facebook.com/profile.php?id=61593947443249';

export function FooterPublico({ configuracion }: FooterPublicoProps) {
  const anioActual = new Date().getFullYear();
  const mapsUrl = configuracion.maps_url?.trim() || MAPS_LINK_POR_DEFECTO;
  const facebookUrl = configuracion.facebook_url?.trim() || FACEBOOK_POR_DEFECTO;
  const instagramUrl = configuracion.instagram_url?.trim() || '';
  const tiktokUrl = configuracion.tiktok_url?.trim() || '';

  const urlWhatsapp = crearUrlWhatsApp(
    configuracion.whatsapp_numero,
    "¡Hola Cake's Gabriel! Me gustaría hacer una consulta."
  );

  return (
    <footer className="bg-[#3B1E12] text-[#FDF8F2] pt-12 pb-24 md:pb-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#FDF8F2]/15">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Cake's Gabriel"
                className="w-14 h-14 object-contain bg-[#FDF8F2] rounded-2xl p-1"
              />
              <div>
                <p className="font-display font-extrabold text-2xl text-[#FDF8F2]">
                  {configuracion.nombre_negocio || "Cake's Gabriel"}
                </p>
                <p className="text-xs text-[#68A8E8] font-bold">
                  {configuracion.eslogan || 'Creamos sonrisas con un dulce sabor'}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#F5EAE0]/80 leading-relaxed max-w-sm">
              Catálogo informativo de pastelería artesanal, postres, eventos y detalles. Elige tu
              tamaño favorito y coordina tu pedido directo por WhatsApp.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="font-display font-bold text-lg text-[#FDF8F2]">Explorar</h3>
            <ul className="space-y-2 text-sm text-[#F5EAE0]/80">
              <li>
                <a href="#inicio" className="hover:text-[#68A8E8] transition-colors">
                  Inicio
                </a>
              </li>
              <li>
                <a href="#catalogo" className="hover:text-[#68A8E8] transition-colors">
                  Catálogo de productos
                </a>
              </li>
              <li>
                <a href="#eventos" className="hover:text-[#68A8E8] transition-colors">
                  Bodas, cumpleaños y bautizos
                </a>
              </li>
              <li>
                <a href="#arreglos" className="hover:text-[#68A8E8] transition-colors">
                  Detalles y arreglos
                </a>
              </li>
              <li>
                <a href="#contacto" className="hover:text-[#68A8E8] transition-colors">
                  Horarios y ubicación
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="font-display font-bold text-lg text-[#FDF8F2]">Atención y redes</h3>
            <div className="space-y-2 text-sm text-[#F5EAE0]/85">
              <p className="whitespace-pre-line">
                {configuracion.horarios || 'Lunes a Sábado: 8:00 AM - 6:00 PM'}
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#68A8E8] hover:underline font-semibold"
              >
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Ver ubicación en Google Maps</span>
              </a>
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={urlWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-10 h-10 rounded-xl bg-[#FDF8F2]/10 hover:bg-[#25D366] text-[#FDF8F2] hover:text-[#3B1E12] flex items-center justify-center transition-colors"
              >
                <IconoWhatsApp className="w-5 h-5" />
              </a>

              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-xl bg-[#FDF8F2]/10 hover:bg-[#68A8E8] text-[#FDF8F2] hover:text-[#3B1E12] flex items-center justify-center transition-colors"
              >
                <IconoFacebook className="w-5 h-5" />
              </a>

              {instagramUrl ? (
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-10 h-10 rounded-xl bg-[#FDF8F2]/10 hover:bg-[#68A8E8] text-[#FDF8F2] hover:text-[#3B1E12] flex items-center justify-center transition-colors"
                >
                  <IconoInstagram className="w-5 h-5" />
                </a>
              ) : (
                <span
                  title="Instagram próximamente"
                  aria-label="Instagram (próximamente)"
                  className="w-10 h-10 rounded-xl bg-[#FDF8F2]/5 text-[#FDF8F2]/45 flex items-center justify-center cursor-default"
                >
                  <IconoInstagram className="w-5 h-5" />
                </span>
              )}

              {tiktokUrl ? (
                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok"
                  className="w-10 h-10 rounded-xl bg-[#FDF8F2]/10 hover:bg-[#68A8E8] text-[#FDF8F2] hover:text-[#3B1E12] flex items-center justify-center transition-colors"
                >
                  <IconoTikTok className="w-5 h-5" />
                </a>
              ) : (
                <span
                  title="TikTok próximamente"
                  aria-label="TikTok (próximamente)"
                  className="w-10 h-10 rounded-xl bg-[#FDF8F2]/5 text-[#FDF8F2]/45 flex items-center justify-center cursor-default"
                >
                  <IconoTikTok className="w-5 h-5" />
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#F5EAE0]/65">
          <p>
            © {anioActual} {configuracion.nombre_negocio || "Cake's Gabriel"}. Todos los derechos
            reservados.
          </p>
          <Link
            to="/admin"
            className="text-[#F5EAE0]/50 hover:text-[#68A8E8] transition-colors"
          >
            Administración
          </Link>
        </div>
      </div>
    </footer>
  );
}