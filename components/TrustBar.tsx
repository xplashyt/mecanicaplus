import { formatDuracion, type Plan } from "@/lib/plans";
import { IconoCadena, IconoEscaner, IconoTorquimetro } from "./Iconos";

/**
 * Los tres hechos se calculan del catálogo, no se escriben a mano: si mañana cambia
 * una rutina, la franja no queda mintiendo.
 */
export function TrustBar({ planes }: { planes: Plan[] }) {
  const minutos = planes.reduce((suma, plan) => suma + plan.minutos, 0);
  const puntos = planes.reduce((suma, plan) => suma + plan.puntos, 0);

  const hechos = [
    {
      Icono: IconoCadena,
      cifra: "Moto y carro",
      texto:
        "Cada procedimiento va en las dos máquinas, con la diferencia dicha donde de verdad existe.",
    },
    {
      Icono: IconoTorquimetro,
      cifra: formatDuracion(minutos),
      texto: `De video en total, repartido en ${planes.length} rutinas de servicio con instrumento en mano.`,
    },
    {
      Icono: IconoEscaner,
      cifra: `${puntos} puntos`,
      texto:
        "De revisión en el catálogo. Algunas rutinas amplían contenido de otras; revisa su alcance antes de elegir.",
    },
  ];

  return (
    <section aria-label="Datos del contenido" className="border-y-2 border-carter bg-carterAlto">
      <div className="mx-auto grid max-w-taller gap-px bg-esmalteBajo/40 px-0 sm:grid-cols-3">
        {hechos.map((hecho) => (
          <div
            key={hecho.cifra}
            className="flex items-start gap-4 bg-carter px-4 py-6 sm:px-6"
          >
            <hecho.Icono className="mt-1 h-7 w-7 shrink-0 text-torque" />
            <div className="min-w-0">
              <p className="font-dato text-xl font-bold leading-none text-chapa dato-tabular">
                {hecho.cifra}
              </p>
              <p className="mt-2 font-cuerpo text-sm leading-snug text-humo">
                {hecho.texto}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
