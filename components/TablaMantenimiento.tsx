import { FILAS_MANTENIMIENTO, LECTURAS_MULTIMETRO } from "@/lib/mantenimiento";
import { IconoBateria, Tornillo } from "./Iconos";

export function TablaMantenimiento() {
  return (
    <section id="hoja" className="mx-auto max-w-taller px-4 py-16 sm:px-6">
      <div className="max-w-3xl">
        <h2 className="font-stencil text-2xl uppercase leading-tight tracking-[0.06em] text-tinta sm:text-3xl">
          Hoja de servicio
        </h2>
        <p className="mt-3 font-cuerpo text-base leading-relaxed text-tinta">
          Los intervalos y las medidas que uno termina pegando a la pared del garaje.
          Son rangos de uso general: sirven para armar el calendario, pero el manual de
          tu vehículo es el que manda cuando hay diferencia.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* min-w-0: sin esto el hijo del grid no baja de su ancho de contenido y el
            overflow-x-auto de la tabla se convierte en scroll de toda la página. */}
        <div className="min-w-0 lg:col-span-8">
          <div className="chaflan border-2 border-carter bg-chapa">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-carter px-4 py-3">
              <p className="font-stencil text-[0.78rem] uppercase tracking-[0.16em] text-tinta">
                Intervalos y especificaciones
              </p>
              <p className="border-2 border-sello px-2 py-1 font-dato text-[0.6rem] font-bold uppercase leading-none tracking-[0.14em] text-sello">
                Punto de partida · el manual manda
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left">
                <thead>
                  <tr className="bg-carter text-chapa">
                    <th
                      scope="col"
                      className="px-3 py-2 font-dato text-[0.62rem] uppercase tracking-[0.14em]"
                    >
                      Punto
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-2 font-dato text-[0.62rem] uppercase tracking-[0.14em]"
                    >
                      Carro
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-2 font-dato text-[0.62rem] uppercase tracking-[0.14em]"
                    >
                      Moto
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-2 font-dato text-[0.62rem] uppercase tracking-[0.14em]"
                    >
                      Dato de referencia
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {FILAS_MANTENIMIENTO.map((fila) => (
                    <tr
                      key={fila.punto}
                      className="border-b border-carter/25 align-top odd:bg-tinta/[0.05]"
                    >
                      <th
                        scope="row"
                        className="w-[18%] px-3 py-3 font-cuerpo text-sm font-bold leading-snug text-tinta"
                      >
                        {fila.punto}
                      </th>
                      <td className="w-[20%] px-3 py-3 font-dato text-[0.78rem] leading-snug text-tinta dato-tabular">
                        {fila.carro}
                      </td>
                      <td className="w-[20%] px-3 py-3 font-dato text-[0.78rem] leading-snug text-tinta dato-tabular">
                        {fila.moto}
                      </td>
                      <td className="px-3 py-3 font-cuerpo text-[0.82rem] leading-snug text-tinta">
                        {fila.dato}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-4">
          <div className="relative bg-carter text-chapa">
            <Tornillo className="absolute right-2 top-2 h-3 w-3 text-humo" />
            <div className="flex items-center gap-3 border-b-2 border-esmalteBajo/40 px-4 py-3">
              <IconoBateria className="h-6 w-6 shrink-0 text-torque" />
              <p className="font-stencil text-[0.76rem] uppercase leading-tight tracking-[0.14em] text-torque">
                Qué debe marcar el multímetro
              </p>
            </div>
            <dl className="divide-y divide-esmalteBajo/30">
              {LECTURAS_MULTIMETRO.map((lectura) => (
                <div
                  key={lectura.prueba}
                  className="flex items-baseline justify-between gap-3 px-4 py-3"
                >
                  <dt className="font-cuerpo text-[0.82rem] leading-snug text-humo">
                    {lectura.prueba}
                  </dt>
                  <dd className="shrink-0 font-dato text-sm font-bold text-torque dato-tabular">
                    {lectura.valor}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="border-t-2 border-esmalteBajo/40 px-4 py-3 font-cuerpo text-xs leading-snug text-humo">
              Punta negra a masa limpia, no a pintura. Si la caída de tensión pasa de
              0,2 V, el problema es el cable, no el componente.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
