import { useOutletContext } from 'react-router-dom';
import type { ContextoCatalogoPublico } from '../layouts/LayoutPublico';
import { BordeOrganico } from '../components/public/BordeOrganico';
import { ContactoUbicacionSection } from '../components/public/ContactoUbicacionSection';
import { EntradaAnimada } from '../components/public/EntradaAnimada';

export function UbicacionPage() {
  const { datos } = useOutletContext<ContextoCatalogoPublico>();

  return (
    <>
      <EntradaAnimada direccion="derecha">
        <ContactoUbicacionSection configuracion={datos.configuracion} />
      </EntradaAnimada>

      <BordeOrganico colorSuperior="#F5EAE0" colorInferior="#3B1E12" variante="glaseado" />
    </>
  );
}