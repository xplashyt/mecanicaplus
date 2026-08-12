import { IconoMarca } from "./Iconos";

const ENLACES = [
  { href: "#rutinas", texto: "Rutinas" },
  { href: "#hoja", texto: "Hoja de servicio" },
  { href: "#entrega", texto: "Cómo llega" },
  { href: "#preguntas", texto: "Preguntas" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-carter bg-carter text-chapa">
      <div className="mx-auto flex max-w-taller items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
        <a href="#top" className="flex items-center gap-2">
          <IconoMarca className="h-7 w-7 text-torque" titulo="MecánicaPlus" />
          <span className="font-stencil text-base uppercase leading-none tracking-[0.12em] sm:text-lg">
            Mecánica<span className="text-torque">Plus</span>
          </span>
        </a>

        <nav className="ml-auto hidden md:block" aria-label="Secciones">
          <ul className="flex items-center gap-6">
            {ENLACES.map((enlace) => (
              <li key={enlace.href}>
                <a
                  href={enlace.href}
                  className="font-dato text-[0.78rem] uppercase tracking-[0.12em] text-humo hover:text-chapa"
                >
                  {enlace.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href="#rutinas"
          className="chaflan-sm ml-auto bg-torque px-3 py-2 font-stencil text-[0.7rem] uppercase leading-none tracking-[0.14em] text-tinta hover:bg-chapa md:ml-0 sm:px-4 sm:text-xs"
        >
          {/* Dos etiquetas en vez de whitespace-nowrap: a 360 px la larga desborda. */}
          <span className="sm:hidden">Rutinas</span>
          <span className="hidden sm:inline">Ver las rutinas</span>
        </a>
      </div>
    </header>
  );
}
