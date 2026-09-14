import { Torquimetro } from "./Torquimetro";
import { Tornillo } from "./Iconos";
import { PLANS } from "@/lib/plans";

const FICHA = [
  { rotulo: "Nivel", valor: "Avanzado a experto" },
  { rotulo: "Máquinas", valor: "Moto y carro" },
  { rotulo: "Formato", valor: "Video + hoja de servicio" },
  { rotulo: "Pago", valor: "Único, sin mensualidad" },
];

export function Hero() {
  return (
    <section id="top" className="mx-auto max-w-taller px-4 pb-14 pt-10 sm:px-6 sm:pt-14">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="min-w-0 lg:col-span-7 lg:pr-6">
          <p className="anim-placa font-dato text-[0.72rem] font-semibold uppercase tracking-[0.24em] text-tinta">
            Mantenimiento preventivo · moto y carro
          </p>

          <h1 className="anim-placa mt-4 font-stencil text-[2.15rem] uppercase leading-[0.95] tracking-tight text-tinta sm:text-5xl lg:text-[3.9rem]">
            El mantenimiento
            <br />
            empieza con
            <br />
            {/* inline-block con su propio interlineado: si hereda el 0.95 del titular,
                el bloque oscuro se le monta encima a la línea de arriba. */}
            <span className="mt-3 inline-block bg-carter px-2 leading-[1.15] text-torque">
              una medida.
            </span>
          </h1>

          <p
            className="anim-placa mt-6 max-w-xl font-cuerpo text-base font-medium leading-relaxed text-tinta sm:text-lg"
            style={{ animationDelay: "80ms" }}
          >
            {PLANS.length} rutinas de servicio para tu moto y tu carro. Qué se revisa,
            con qué instrumento, cada cuántos kilómetros y a cuántos newton-metro se
            aprieta. Para quienes ya usan herramientas y quieren revisar con el manual al lado.
          </p>

          <div
            className="anim-placa mt-8 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "160ms" }}
          >
            <a
              href="#rutinas"
              className="chaflan-sm bg-torque px-5 py-3 font-stencil text-sm uppercase tracking-[0.12em] text-tinta hover:bg-carter hover:text-torque"
            >
              Ver las rutinas
            </a>
            <a
              href="#hoja"
              className="chaflan-sm border-2 border-carter px-5 py-3 font-stencil text-sm uppercase tracking-[0.12em] text-tinta hover:bg-carter hover:text-chapa"
            >
              Hoja de servicio
            </a>
          </div>

        </div>

        <div className="min-w-0 lg:col-span-5">
          <div className="anim-placa relative" style={{ animationDelay: "120ms" }}>
            <Tornillo className="absolute left-1 top-1 z-10 h-3 w-3 text-humo" />
            <Tornillo className="absolute right-1 top-1 z-10 h-3 w-3 text-humo" />
            <Tornillo className="absolute bottom-1 left-1 z-10 h-3 w-3 text-humo" />
            <Tornillo className="absolute bottom-1 right-1 z-10 h-3 w-3 text-humo" />
            <Torquimetro />
          </div>

          <dl
            className="anim-placa mt-6 grid grid-cols-2 gap-px border-2 border-carter bg-carter"
            style={{ animationDelay: "240ms" }}
          >
            {FICHA.map((item) => (
              <div key={item.rotulo} className="bg-esmalte px-3 py-3">
                <dt className="font-dato text-[0.62rem] uppercase tracking-[0.16em] text-tinta">
                  {item.rotulo}
                </dt>
                <dd className="mt-1 font-cuerpo text-sm font-bold leading-tight text-tinta">
                  {item.valor}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
