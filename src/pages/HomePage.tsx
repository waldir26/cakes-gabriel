import { useEffect, useState } from 'react';
import { obtenerCatalogoPublico, type DatosPublicosCatalogo } from '../services/catalogoService';
import type { Producto } from '../types/catalogo';
import { BordeOrganico } from '../components/public/BordeOrganico';
import { NavbarPublica } from '../components/public/NavbarPublica';
import { HeroSection } from '../components/public/HeroSection';
import { CatalogoSection } from '../components/public/CatalogoSection';
import { ModalProducto } from '../components/public/ModalProducto';
import { EventosSection } from '../components/public/EventosSection';
import { ArreglosSection } from '../components/public/ArreglosSection';
import { GarantiaSection } from '../components/public/GarantiaSection';
import { PedidoPersonalizadoSection } from '../components/public/PedidoPersonalizadoSection';
import { ContactoUbicacionSection } from '../components/public/ContactoUbicacionSection';
import { FooterPublico } from '../components/public/FooterPublico';

const ESTADO_INICIAL: DatosPublicosCatalogo = {
  categorias: [],
  productos: [],
  eventos: [],
  arreglos: [],
  configuracion: {
    id: 1,
    nombre_negocio: "Cake's Gabriel",
    eslogan: 'Creamos sonrisas con un dulce sabor',
    whatsapp_numero: '50372836123',
    horarios: 'Lunes a Sábado: 8:00 AM - 6:00 PM',
    ubicacion_texto: 'Ver ubicación exacta en Google Maps',
    maps_url: 'https://maps.app.goo.gl/PC635iNENEX9QXzF7',
    instagram_url: '',
    facebook_url: 'https://www.facebook.com/profile.php?id=61593947443249',
    tiktok_url: '',
  },
};

export function HomePage() {
  const [datos, setDatos] = useState<DatosPublicosCatalogo>(ESTADO_INICIAL);
  const [cargando, setCargando] = useState<boolean>(true);
  const [productoModal, setProductoModal] = useState<Producto | null>(null);

  useEffect(() => {
    let montado = true;
    obtenerCatalogoPublico()
      .then((res) => {
        if (montado) setDatos(res);
      })
      .catch((err) => {
        console.error('Error al cargar catálogo público:', err);
      })
      .finally(() => {
        if (montado) setCargando(false);
      });

    return () => {
      montado = false;
    };
  }, []);

  const numeroWhatsapp = datos.configuracion.whatsapp_numero || '50372836123';

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF8F2] text-[#3B1E12]">
      <NavbarPublica whatsappNumero={numeroWhatsapp} />

      <main className="flex-1">
        <HeroSection
          eslogan={datos.configuracion.eslogan || 'Creamos sonrisas con un dulce sabor'}
          whatsappNumero={numeroWhatsapp}
        />

        <BordeOrganico colorSuperior="#FDF8F2" colorInferior="#F5EAE0" variante="glaseado" />

        <CatalogoSection
          categorias={datos.categorias}
          productos={datos.productos}
          cargando={cargando}
          onSeleccionarProducto={(prod) => setProductoModal(prod)}
        />

        <BordeOrganico colorSuperior="#F5EAE0" colorInferior="#FDF8F2" variante="onda" />

        <EventosSection
          eventos={datos.eventos}
          whatsappNumero={numeroWhatsapp}
          cargando={cargando}
        />

        <BordeOrganico colorSuperior="#FDF8F2" colorInferior="#F5EAE0" variante="onda" />

        <ArreglosSection
          arreglos={datos.arreglos}
          whatsappNumero={numeroWhatsapp}
          cargando={cargando}
        />

        <BordeOrganico colorSuperior="#F5EAE0" colorInferior="#FDF8F2" variante="glaseado" />

        <GarantiaSection />

        <BordeOrganico colorSuperior="#FDF8F2" colorInferior="#F5EAE0" variante="onda" />

        <PedidoPersonalizadoSection whatsappNumero={numeroWhatsapp} />

        <BordeOrganico colorSuperior="#F5EAE0" colorInferior="#FDF8F2" variante="onda" />

        <ContactoUbicacionSection configuracion={datos.configuracion} />

        <BordeOrganico colorSuperior="#FDF8F2" colorInferior="#3B1E12" variante="glaseado" />
      </main>

      <FooterPublico configuracion={datos.configuracion} />

      <ModalProducto
        producto={productoModal}
        whatsappNumero={numeroWhatsapp}
        onCerrar={() => setProductoModal(null)}
      />
    </div>
  );
}