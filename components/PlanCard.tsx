import { formatCOP, formatDuracion, type Plan } from "@/lib/plans";
import { IconoPunzon, Tornillo } from "./Iconos";

function separarNombre(nombre: string): [string, string] {
  const partes = nombre.split("—");
  if (partes.length < 2) return [nombre.trim(), ""];
  return [partes[0].trim(), partes.slice(1).join("—").trim()];
}

export function PlanCard({
  plan,
  maxPuntos,
  onElegir,
}: {
  plan: Plan;
  maxPuntos: number;
  onElegir: (plan: Plan) => void;
}) {
  const [etiqueta, detalle] = separarNombre(plan.name);
  // Porcentaje entero: va a un `style` y los decimales rompen la hidratación.
  const alcance = Math.round((plan.puntos / maxPuntos) * 100);

  return (
    <article
      className={`chaflan relative flex flex-col bg-chapa ${
        plan.popular ? "border-4 border-carter" : "border-2 border-carter"
      }`}
    >
      <header
        className={`px-5 py-4 ${plan.popular ? "bg-torque text-tinta" : "bg-carter text-chapa"}`}
      >
        <div className="flex items-center justify-between gap-3">
          <span
            className={`font-dato text-[0.62rem] uppercase tracking-[0.18em] ${
              plan.popular ? "text-tinta" : "text-humo"
            }`}
          >
            Orden de servicio
          </span>
          <span
            className={`chaflan-sm px-2 py-1 font-dato text-[0.62rem] font-bold uppercase tracking-[0.14em] ${
              plan.popular ? "bg-carter text-torque" : "bg-esmalte text-tinta"
            }`}
          >
            {plan.nivel}
          </span>
        </div>
        <h3 className="mt-3">
          <span
            className={`block font-stencil text-xl uppercase leading-none tracking-[0.06em] ${
              plan.popular ? "text-tinta" : "text-torque"
            }`}
          >
            {etiqueta}
          </span>
          <span className="mt-2 block font-cuerpo text-sm font-semibold leading-snug">
            {detalle}
          </span>
        </h3>
      </header>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-baseline gap-2">
          <span className="font-dato text-[2rem] font-bold leading-none text-tinta dato-tabular">
            {formatCOP(plan.priceCOP)}
          </span>
          <span className="font-dato text-[0.68rem] uppercase tracking-[0.14em] text-sello">
            pago único
          </span>
        </p>

        <p className="mt-4 font-cuerpo text-sm leading-relaxed text-tinta">
          {plan.summary}
        </p>

        {/* Misma escala del hero: la barra dice el alcance real, no un "más popular". */}
        <div className="mt-5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-dato text-[0.62rem] uppercase tracking-[0.16em] text-tinta">
              Alcance
            </span>
            <span className="font-dato text-[0.72rem] font-bold text-tinta dato-tabular">
              {plan.puntos} puntos
            </span>
          </div>
          <div className="mt-1 h-3 w-full border-2 border-carter bg-esmalte">
            <div className="h-full bg-carter" style={{ width: `${alcance}%` }} />
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-3 gap-px border-2 border-carter bg-carter">
          <div className="bg-chapa px-2 py-2 text-center">
            <dt className="font-dato text-[0.58rem] uppercase tracking-[0.12em] text-tinta">
              Módulos
            </dt>
            <dd className="font-dato text-lg font-bold leading-tight text-tinta dato-tabular">
              {plan.modules}
            </dd>
          </div>
          <div className="bg-chapa px-2 py-2 text-center">
            <dt className="font-dato text-[0.58rem] uppercase tracking-[0.12em] text-tinta">
              Duración
            </dt>
            <dd className="font-dato text-lg font-bold leading-tight text-tinta dato-tabular">
              {formatDuracion(plan.minutos)}
            </dd>
          </div>
          <div className="bg-chapa px-2 py-2 text-center">
            <dt className="font-dato text-[0.58rem] uppercase tracking-[0.12em] text-tinta">
              Máquinas
            </dt>
            <dd className="font-dato text-lg font-bold leading-tight text-tinta">
              2
            </dd>
          </div>
        </dl>

        <p className="mt-6 font-stencil text-[0.72rem] uppercase tracking-[0.18em] text-sello">
          Puntos de servicio
        </p>
        <ul className="mt-3 space-y-2">
          {plan.includes.map((linea) => (
            <li key={linea} className="flex gap-2">
              <IconoPunzon className="mt-[5px] h-2.5 w-2.5 shrink-0 text-sello" />
              <span className="font-cuerpo text-sm leading-snug text-tinta">
                {linea}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-6 border-2 border-carter/50 bg-esmalte px-3 py-3">
          <p className="font-dato text-[0.6rem] uppercase tracking-[0.16em] text-tinta">
            Herramienta mínima
          </p>
          <p className="mt-1 font-cuerpo text-sm font-semibold leading-snug text-tinta">
            {plan.herramienta}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onElegir(plan)}
          className={`chaflan-sm mt-6 w-full px-4 py-3 font-stencil text-sm uppercase tracking-[0.12em] ${
            plan.popular
              ? "bg-torque text-tinta hover:bg-carter hover:text-torque"
              : "bg-carter text-chapa hover:bg-torque hover:text-tinta"
          }`}
        >
          Abrir orden · {etiqueta}
        </button>

        {plan.popular ? (
          <p className="mt-3 font-cuerpo text-xs leading-snug text-tinta">
            Es la que más se pide: frenos, suspensión y transmisión son lo que primero
            se gasta y lo que más caro sale hacer tarde.
          </p>
        ) : null}
      </div>

      <Tornillo className="absolute bottom-2 right-2 h-3 w-3 text-carter/50" />
    </article>
  );
}
