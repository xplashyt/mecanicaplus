import { Tornillo } from "./Iconos";

/**
 * Separador de secciones: el juego de galgas de espesores abierto en abanico. Las
 * alturas van en enteros porque se imprimen en un `style` y los decimales se
 * redondean distinto en Node y en el navegador (desajuste de hidratación).
 */
const LAMINAS: { mm: string; alto: number }[] = [
  { mm: "0,05", alto: 2 },
  { mm: "0,10", alto: 3 },
  { mm: "0,15", alto: 4 },
  { mm: "0,20", alto: 5 },
  { mm: "0,25", alto: 6 },
  { mm: "0,30", alto: 8 },
  { mm: "0,40", alto: 10 },
];

export function GalgaSeparador({ nota }: { nota: string }) {
  return (
    <div className="mx-auto max-w-taller px-4 sm:px-6">
      <div className="flex flex-col gap-4 border-y-2 border-carter/45 py-5 sm:flex-row sm:items-end sm:gap-8">
        <div className="relative flex items-center gap-3 bg-carter px-3 py-2 text-chapa">
          <Tornillo className="h-2.5 w-2.5 text-humo" />
          <span className="font-stencil text-[0.68rem] uppercase leading-none tracking-[0.2em] text-torque">
            Galga de espesores
          </span>
          <Tornillo className="h-2.5 w-2.5 text-humo" />
        </div>

        <ul className="flex flex-1 items-end gap-2 sm:gap-4">
          {LAMINAS.map((lamina) => (
            <li key={lamina.mm} className="flex-1">
              <span className="mb-1 block font-dato text-[0.62rem] leading-none tracking-tight text-tinta dato-tabular">
                {lamina.mm}
              </span>
              <span
                className="block w-full bg-carter"
                style={{ height: `${lamina.alto}px` }}
              />
            </li>
          ))}
        </ul>

        <p className="max-w-xs font-cuerpo text-sm font-semibold leading-snug text-tinta">
          {nota}
        </p>
      </div>
    </div>
  );
}
