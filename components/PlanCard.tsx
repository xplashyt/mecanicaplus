import { formatCOP, formatDuracion, type Plan } from "@/lib/plans";
import { IconoPunzon, Tornillo } from "./Iconos";

export function PlanCard({ plan, maxPuntos, onElegir }: { plan: Plan; maxPuntos: number; onElegir: (plan: Plan) => void }) {
  const [etiqueta, ...resto] = plan.name.split("—");
  const alcance = Math.round((plan.puntos / maxPuntos) * 100);
  const amplia = plan.popular || plan.puntos === maxPuntos;
  return (
    <article className={`chaflan relative border-2 border-carter bg-chapa ${plan.popular ? "border-t-8" : ""}`}>
      <header className={`px-5 py-4 ${plan.popular ? "bg-torque text-tinta" : "bg-carter text-chapa"}`}>
        <p className="font-dato text-[0.65rem] uppercase tracking-[0.15em]">Orden de servicio · {plan.modules} módulos</p>
        <h3 className="mt-3"><span className={`block font-stencil text-2xl uppercase ${plan.popular ? "text-tinta" : "text-torque"}`}>{etiqueta.trim()}</span><span className="mt-1 block text-base font-semibold">{resto.join("—").trim()}</span></h3>
      </header>
      <div className={`grid gap-6 p-5 ${amplia ? "lg:grid-cols-2" : ""}`}>
        <div className="min-w-0">
          <p className="font-dato text-[2rem] font-bold leading-none dato-tabular">{formatCOP(plan.priceCOP)}</p>
          <p className="mt-2 font-dato text-xs uppercase tracking-wider text-sello">COP · pago único</p>
          <p className="mt-5 text-sm leading-relaxed">{plan.summary}</p>
          <div className="mt-5">
            <div className="flex justify-between gap-2 font-dato text-xs"><span>Puntos de revisión</span><strong>{plan.puntos}</strong></div>
            <div className="mt-2 h-3 border-2 border-carter bg-esmalte"><div className="h-full bg-carter" style={{ width: `${alcance}%` }} /></div>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-px border-2 border-carter bg-carter">
            <div className="min-w-0 bg-chapa p-3"><dt className="font-dato text-[0.65rem] uppercase">Módulos</dt><dd className="mt-1 font-dato text-xl font-bold">{plan.modules}</dd></div>
            <div className="min-w-0 bg-chapa p-3"><dt className="font-dato text-[0.65rem] uppercase">Video</dt><dd className="mt-1 font-dato text-lg font-bold">{formatDuracion(plan.minutos)}</dd></div>
          </dl>
          <div className="mt-5 rounded-br-xl border-l-4 border-carter bg-esmalte p-3"><p className="font-dato text-[0.65rem] uppercase tracking-wider">Herramienta mínima</p><p className="mt-2 text-sm font-semibold leading-relaxed">{plan.herramienta}</p></div>
        </div>
        <div className="flex min-w-0 flex-col">
          <p className="font-stencil text-sm uppercase tracking-wider text-sello">Puntos de servicio</p>
          <ul className="mt-4 space-y-3">{plan.includes.map(linea => <li key={linea} className="flex gap-2"><IconoPunzon className="mt-1.5 h-2.5 w-2.5 shrink-0 text-sello" /><span className="text-sm leading-relaxed">{linea}</span></li>)}</ul>
          <div className="mt-auto pt-6"><button type="button" onClick={() => onElegir(plan)} className="chaflan-sm w-full bg-carter px-3 py-4 font-stencil text-sm uppercase tracking-wider text-chapa hover:bg-torque hover:text-tinta">Abrir orden · {etiqueta.trim()}</button></div>
        </div>
      </div>
      <Tornillo className="absolute bottom-1 right-1 h-3 w-3 text-carter" />
    </article>
  );
}
