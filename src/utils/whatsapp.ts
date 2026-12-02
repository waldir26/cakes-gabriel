export function formatearPrecio(monto: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(monto);
}

export function crearUrlWhatsApp(numeroRaw: string, mensaje: string): string {
  const soloDigitos = (numeroRaw || '50372836123').replace(/\D/g, '');
  const numeroFinal = soloDigitos.length === 8 ? `503${soloDigitos}` : soloDigitos;
  return `https://wa.me/${numeroFinal}?text=${encodeURIComponent(mensaje)}`;
}

export function mensajePedidoProducto(
  nombreProducto: string,
  tamano?: string,
  precio?: number
): string {
  if (tamano && precio !== undefined) {
    return `¡Hola Cake's Gabriel! Me gustaría hacer un pedido:\n• Producto: *${nombreProducto}*\n• Tamaño/Presentación: *${tamano}* (${formatearPrecio(precio)})\n¿Me confirman disponibilidad y detalles para coordinar?`;
  }
  return `¡Hola Cake's Gabriel! Me gustaría consultar por *${nombreProducto}*.`;
}

export function mensajeConsultaServicio(titulo: string, tipo: 'Evento' | 'Arreglo' | 'Personalizado'): string {
  if (tipo === 'Personalizado') {
    return `¡Hola Cake's Gabriel! Me gustaría cotizar un pedido o diseño personalizado que no vi en el catálogo. ¿Me pueden ayudar?`;
  }
  return `¡Hola Cake's Gabriel! Me interesa recibir más información sobre el ${tipo.toLowerCase()}: *${titulo}*.`;
}