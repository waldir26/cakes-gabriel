import { useEffect, useRef, useState, type ReactNode } from 'react';

export type DireccionEntrada = 'izquierda' | 'derecha' | 'arriba' | 'abajo';

interface EntradaAnimadaProps {
  children: ReactNode;
  direccion?: DireccionEntrada;
  retrasoMs?: number;
  inmediato?: boolean;
  className?: string;
}

function claseInicial(direccion: DireccionEntrada): string {
  switch (direccion) {
    case 'izquierda':
      return 'opacity-0 -translate-x-10';
    case 'derecha':
      return 'opacity-0 translate-x-10';
    case 'arriba':
      return 'opacity-0 -translate-y-8';
    case 'abajo':
    default:
      return 'opacity-0 translate-y-9';
  }
}

export function EntradaAnimada({
  children,
  direccion = 'abajo',
  retrasoMs = 0,
  inmediato = false,
  className = '',
}: EntradaAnimadaProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    if (inmediato) {
      const timer = window.setTimeout(() => setVisible(true), 60 + retrasoMs);
      return () => window.clearTimeout(timer);
    }

    const nodo = ref.current;
    if (!nodo) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    observer.observe(nodo);
    return () => observer.disconnect();
  }, [inmediato, retrasoMs]);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${retrasoMs}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`transition-all duration-700 will-change-transform ${
        visible ? 'opacity-100 translate-x-0 translate-y-0 scale-100' : claseInicial(direccion)
      } ${className}`}
    >
      {children}
    </div>
  );
}