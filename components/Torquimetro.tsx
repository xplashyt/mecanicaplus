import type { CSSProperties } from "react";

/**
 * Motivo firma: la escala de la llave de torque apretando hasta el clic.
 * Toda la geometría sale de estas constantes para que el número que dice el texto y
 * la posición donde queda la aguja no se puedan separar.
 */
const X_CERO = 40;
const PX_POR_NM = 3;
const MAX_NM = 160;
const ESPEC_NM = 110;

const X_ESPEC = X_CERO + ESPEC_NM * PX_POR_NM;
const RECORRIDO = ESPEC_NM * PX_POR_NM;
const ANCHO_ESCALA = MAX_NM * PX_POR_NM;

const MARCAS = Array.from({ length: MAX_NM / 10 + 1 }, (_, i) => i * 10);

export function Torquimetro() {
  return (
    <figure className="relative bg-carter text-chapa">
      <div className="flex items-baseline justify-between gap-4 border-b-2 border-esmalteBajo/40 px-4 py-3 sm:px-6">
        <span className="font-stencil text-[0.7rem] uppercase leading-none tracking-[0.22em] text-torque">
          Llave de torque · 20–210 N·m
        </span>
        <span className="hidden font-dato text-[0.7rem] uppercase tracking-[0.14em] text-humo sm:inline">
          Escala N·m
        </span>
      </div>

      <div className="px-2 pb-2 pt-4 sm:px-4">
        <svg
          viewBox="0 0 560 250"
          className="block h-auto w-full"
          role="img"
          aria-label={`Escala de una llave de torque apretada hasta ${ESPEC_NM} newton metro, donde suena el clic.`}
        >
          {MARCAS.map((nm, i) => {
            const x = X_CERO + nm * PX_POR_NM;
            const larga = i % 4 === 0;
            return (
              <g key={nm}>
                <line
                  x1={x}
                  y1={larga ? 58 : 66}
                  x2={x}
                  y2={78}
                  stroke="#9AA39C"
                  strokeWidth={larga ? 2 : 1}
                />
                {larga ? (
                  <text
                    x={x}
                    y={48}
                    textAnchor="middle"
                    className="font-dato dato-tabular"
                    fontSize="15"
                    fill="#9AA39C"
                  >
                    {nm}
                  </text>
                ) : null}
              </g>
            );
          })}

          <rect
            x={X_CERO}
            y={82}
            width={ANCHO_ESCALA}
            height={12}
            fill="#262E29"
            stroke="#9AA39C"
            strokeWidth={1}
          />
          <rect
            x={X_CERO}
            y={82}
            width={RECORRIDO}
            height={12}
            fill="#FFCC00"
            className="anim-escala"
          />

          <g
            className="anim-apriete"
            style={{ "--x": `${RECORRIDO}px` } as CSSProperties}
          >
            <rect x={X_ESPEC - 32} y={4} width={64} height={26} fill="#FFCC00" />
            <text
              x={X_ESPEC}
              y={24}
              textAnchor="middle"
              className="font-dato dato-tabular"
              fontSize="19"
              fontWeight="700"
              fill="#131714"
            >
              {ESPEC_NM}
            </text>
            <line
              x1={X_ESPEC}
              y1={30}
              x2={X_ESPEC}
              y2={76}
              stroke="#FFCC00"
              strokeWidth={3}
            />
            <polygon
              points={`${X_ESPEC - 9},76 ${X_ESPEC + 9},76 ${X_ESPEC},94`}
              fill="#FFCC00"
            />
          </g>

          <g className="anim-clic">
            <polygon
              points={`${X_ESPEC + 22},2 ${X_ESPEC + 118},2 ${X_ESPEC + 118},30 ${X_ESPEC + 34},30 ${X_ESPEC + 22},18`}
              fill="none"
              stroke="#FFCC00"
              strokeWidth={2}
            />
            <text
              x={X_ESPEC + 40}
              y={23}
              className="font-stencil"
              fontSize="16"
              letterSpacing="3"
              fill="#FFCC00"
            >
              CLIC
            </text>
          </g>

          <g stroke="#9AA39C" fill="#262E29" strokeWidth={2}>
            <polygon points="40,118 152,118 152,158 40,158" />
            <polygon points="152,126 462,126 462,150 152,150" fill="#1B211E" />
            <polygon points="462,110 520,110 520,166 462,166" />
            <polygon points="478,126 504,126 504,150 478,150" fill="#7D8880" />
          </g>
          <g stroke="#7D8880" strokeWidth={2}>
            <line x1="58" y1="122" x2="58" y2="154" />
            <line x1="74" y1="122" x2="74" y2="154" />
            <line x1="90" y1="122" x2="90" y2="154" />
            <line x1="106" y1="122" x2="106" y2="154" />
            <line x1="122" y1="122" x2="122" y2="154" />
            <line x1="138" y1="122" x2="138" y2="154" />
          </g>

          <text
            x={X_CERO}
            y={196}
            className="font-stencil"
            fontSize="17"
            letterSpacing="2"
            fill="#E9EAE4"
          >
            TUERCAS DE RUEDA
          </text>
          <text
            x={X_CERO}
            y={224}
            className="font-dato"
            fontSize="15"
            fill="#9AA39C"
          >
            Secuencia en estrella · torquímetro perpendicular · en frío
          </text>
        </svg>
      </div>

      <figcaption className="border-t-2 border-esmalteBajo/40 px-4 py-3 font-cuerpo text-sm leading-snug text-humo sm:px-6">
        <span className="text-chapa">110 N·m es el valor típico de un carro liviano.</span>{" "}
        El de tu vehículo está en el manual, y en la Rutina A aprendes a buscarlo y a
        llegarle sin pasarte.
      </figcaption>
    </figure>
  );
}
