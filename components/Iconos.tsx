interface PropsIcono {
  className?: string;
  titulo?: string;
}

/**
 * Glifos dibujados a mano con polígonos, todos derivados de una herramienta o pieza
 * real del taller. Heredan el color con currentColor y el trazo va en unidades del
 * viewBox para que no engorde al escalar.
 */
function Marco({
  children,
  className,
  titulo,
}: PropsIcono & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      role={titulo ? "img" : undefined}
      aria-hidden={titulo ? undefined : true}
      aria-label={titulo}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinejoin="miter"
      strokeLinecap="butt"
    >
      {titulo ? <title>{titulo}</title> : null}
      {children}
    </svg>
  );
}

/** Tuerca hexagonal con la boca de la llave: la marca. */
export function IconoMarca({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="12,2.4 20,7 20,17 12,21.6 4,17 4,7" />
      <polygon points="12,7.2 16,9.6 16,14.4 12,16.8 8,14.4 8,9.6" />
      <polyline points="12,7.2 12,4" />
    </Marco>
  );
}

/** Llave dinamométrica: mango, escala y cabeza de dado. */
export function IconoTorquimetro({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="2,10 15,10 15,14 2,14" />
      <polyline points="5,10 5,7" />
      <polyline points="8,10 8,8" />
      <polyline points="11,10 11,7" />
      <polygon points="15,8.4 21.6,12 15,15.6" />
      <polyline points="17,12 20,12" />
    </Marco>
  );
}

/** Bujía: hexágono de llave, aislador y electrodo. */
export function IconoBujia({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="9.5,1.6 14.5,1.6 14.5,5.6 9.5,5.6" />
      <polygon points="8.6,5.6 15.4,5.6 14.2,10 9.8,10" />
      <polygon points="9.8,10 14.2,10 14.2,17 9.8,17" />
      <polyline points="9.8,12 14.2,12" />
      <polyline points="9.8,14 14.2,14" />
      <polyline points="12,17 12,22.4" />
      <polyline points="14.2,17 14.2,20 12,20" />
    </Marco>
  );
}

/** Filtro de aceite: bote con nervaduras y junta. */
export function IconoFiltro({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="5.5,4 18.5,4 18.5,20 5.5,20" />
      <polyline points="5.5,7 18.5,7" />
      <polyline points="5.5,17 18.5,17" />
      <polygon points="8.5,1.6 15.5,1.6 15.5,4 8.5,4" />
      <polyline points="9,10 15,10" />
      <polyline points="9,13 15,13" />
    </Marco>
  );
}

/** Disco de freno ventilado con la pastilla puesta. */
export function IconoDisco({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="9,2.6 15,2.6 17.4,12 15,21.4 9,21.4 6.6,12" />
      <polygon points="10.6,8.6 13.4,8.6 14.2,12 13.4,15.4 10.6,15.4 9.8,12" />
      <polygon points="18.8,7.4 22,7.4 22,16.6 18.8,16.6" />
      <polyline points="20.4,16.6 20.4,20" />
    </Marco>
  );
}

/** Eslabones de la cadena de transmisión con su holgura. */
export function IconoCadena({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="1.6,8 7.4,8 7.4,13 1.6,13" />
      <polygon points="9.1,8 14.9,8 14.9,13 9.1,13" />
      <polygon points="16.6,8 22.4,8 22.4,13 16.6,13" />
      <polyline points="7.4,10.5 9.1,10.5" />
      <polyline points="14.9,10.5 16.6,10.5" />
      <polyline points="4.5,13 4.5,17.5 19.5,17.5 19.5,13" />
    </Marco>
  );
}

/** Manómetro de llanta: cuerpo, dial y boquilla. */
export function IconoManometro({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="4,3.2 16,3.2 16,13.4 4,13.4" />
      <polyline points="7,6.4 13,6.4" />
      <polyline points="7,9.2 11,9.2" />
      <polygon points="7.4,13.4 12.6,13.4 12.6,21 7.4,21" />
      <polyline points="16,6 21.6,6 21.6,9.4" />
    </Marco>
  );
}

/** Batería de 12 V con sus bornes. */
export function IconoBateria({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="2.6,6.4 21.4,6.4 21.4,19.4 2.6,19.4" />
      <polygon points="5.4,3.6 8.6,3.6 8.6,6.4 5.4,6.4" />
      <polygon points="15.4,3.6 18.6,3.6 18.6,6.4 15.4,6.4" />
      <polyline points="6,12 9,12" />
      <polyline points="7.5,10.5 7.5,13.5" />
      <polyline points="15,12 18,12" />
    </Marco>
  );
}

/** Escáner OBD-II: pantalla de códigos y conector trapezoidal. */
export function IconoEscaner({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="4.4,1.8 19.6,1.8 19.6,15.4 4.4,15.4" />
      <polygon points="7,4.6 17,4.6 17,9 7,9" />
      <polyline points="7,11.8 11,11.8" />
      <polyline points="13,11.8 17,11.8" />
      <polygon points="8.4,15.4 15.6,15.4 13.8,22.2 10.2,22.2" />
    </Marco>
  );
}

/** Galga de espesores con las láminas abiertas. */
export function IconoGalga({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="2.4,9.6 6,9.6 6,14.4 2.4,14.4" />
      <polyline points="6,10.6 21.6,4.6" />
      <polyline points="6,11.8 21.6,9.4" />
      <polyline points="6,12.8 21.6,14.2" />
      <polyline points="6,13.8 21.6,19" />
    </Marco>
  );
}

/** Marca de punzón: el viñeta de los listados. */
export function IconoPunzon({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="12,3 19.8,7.5 19.8,16.5 12,21 4.2,16.5 4.2,7.5" fill="currentColor" stroke="none" />
    </Marco>
  );
}

export function IconoTarjeta({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="1.8,5 22.2,5 22.2,19 1.8,19" />
      <polyline points="1.8,9.4 22.2,9.4" />
      <polygon points="4.6,12.6 10.4,12.6 10.4,16 4.6,16" />
    </Marco>
  );
}

export function IconoCelular({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="6,1.8 18,1.8 18,22.2 6,22.2" />
      <polyline points="9.4,4.6 14.6,4.6" />
      <polygon points="8.4,7.6 15.6,7.6 15.6,15 8.4,15" />
      <polyline points="10.4,19.4 13.6,19.4" />
    </Marco>
  );
}

/** Triángulo de advertencia del tablero: errores y rechazos. */
export function IconoAdvertencia({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="12,2.6 22.4,20.4 1.6,20.4" />
      <polyline points="12,8.4 12,14.4" />
      <polyline points="12,16.6 12,18" />
    </Marco>
  );
}

/** Etiqueta de servicio duplicada: copiar la referencia. */
export function IconoEtiqueta({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polygon points="3,3 13,3 13,15 3,15" />
      <polygon points="8,8 21,8 21,21 8,21" />
      <polyline points="11,13 18,13" />
      <polyline points="11,16.5 18,16.5" />
    </Marco>
  );
}

export function IconoCerrar({ className, titulo }: PropsIcono) {
  return (
    <Marco className={className} titulo={titulo}>
      <polyline points="4.4,4.4 19.6,19.6" />
      <polyline points="19.6,4.4 4.4,19.6" />
    </Marco>
  );
}

/** Cabeza de tornillo hexagonal: remata las esquinas de los paneles. */
export function Tornillo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} aria-hidden="true">
      <polygon
        points="6,0.6 10.3,3.3 10.3,8.7 6,11.4 1.7,8.7 1.7,3.3"
        fill="currentColor"
        opacity="0.5"
      />
      <polyline
        points="3.4,4.6 8.6,7.4"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.4}
      />
    </svg>
  );
}
