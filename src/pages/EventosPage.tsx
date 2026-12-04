import { useOutletContext } from 'react-router-dom';
import type { ContextoCatalogoPublico } from '../layouts/LayoutPublico';
import { BordeOrganico } from '../components/public/BordeOrganico';
import { EventosSection } from '../components/public/EventosSection';
import { EntradaAnimada } from '../components/public/EntradaAnimada';

export function EventosPage() {
  const { datos, cargando } = useOutletContext<ContextoCatalogoPublico>();
  const numeroWhatsapp = datos?.configuracion?.whatsapp_numero || '50372836123';
  const eventos = datos?.eventos ?? [];

  return (
    <>
      <EntradaAnimada direccion="derecha">
        <EventosSection
          eventos={eventos}
          whatsappNumero={numeroWhatsapp}
          cargando={cargando}
        />
      </EntradaAnimada>

      <BordeOrganico colorSuperior="#FDF8F2" colorInferior="#3B1E12" variante="glaseado" />
    </>
  );
}