interface BordeOrganicoProps {
  colorSuperior: string;
  colorInferior: string;
  variante?: 'onda' | 'glaseado';
}

export function BordeOrganico({
  colorSuperior,
  colorInferior,
  variante = 'onda',
}: BordeOrganicoProps) {
  return (
    <div
      className="w-full overflow-hidden leading-none select-none -my-px"
      style={{ backgroundColor: colorSuperior }}
      aria-hidden="true"
    >
      {variante === 'glaseado' ? (
        <svg
          viewBox="0 0 1440 90"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-10 sm:h-14 md:h-16 block"
          preserveAspectRatio="none"
        >
          <path
            d="M0 32C60 32 90 74 150 74C210 74 230 22 290 22C350 22 380 82 440 82C500 82 525 28 585 28C645 28 675 76 735 76C795 76 820 18 880 18C940 18 970 80 1030 80C1090 80 1120 26 1180 26C1240 26 1270 72 1330 72C1390 72 1415 36 1440 36V90H0V32Z"
            fill={colorInferior}
          />
        </svg>
      ) : (
        <svg
          viewBox="0 0 1440 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-8 sm:h-12 md:h-14 block"
          preserveAspectRatio="none"
        >
          <path
            d="M0 44C240 4 480 76 720 40C960 4 1200 68 1440 28V72H0V44Z"
            fill={colorInferior}
          />
        </svg>
      )}
    </div>
  );
}