import { CONVERSIONES, FUENTES } from "@/lib/mantenimiento";
import { IconoTorquimetro, Tornillo } from "./Iconos";

export function TablaMantenimiento() {
  return (
    <section id="hoja" className="mx-auto max-w-taller px-4 py-16 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div className="max-w-2xl"><p className="font-dato text-xs uppercase tracking-widest">Para tener al lado del manual</p><h2 className="mt-3 font-stencil text-3xl uppercase">Hoja de servicio</h2><p className="mt-4 leading-relaxed">Convierte la unidad antes de ajustar la herramienta. Estos ejemplos ayudan a leer una especificación; el valor de servicio y su procedimiento se consultan para cada vehículo.</p></div>
        <button type="button" onClick={() => window.print()} className="no-print rounded-sm border-2 border-carter px-4 py-3 font-dato text-sm font-bold hover:bg-chapa">Imprimir hoja ↗</button>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <div className="chaflan border-2 border-carter bg-chapa">
            <div className="flex flex-wrap justify-between gap-3 border-b-2 border-carter p-4"><p className="font-stencil text-sm uppercase tracking-wider">Equivalencias de banco</p><p className="font-dato text-xs font-bold text-sello">MP / REF. 01</p></div>
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tabla de conversiones, desplazable horizontalmente">
              <table className="w-full min-w-[650px] border-collapse text-left"><caption className="sr-only">Conversiones de unidades. Los ejemplos no indican cuánto ajustar un vehículo.</caption><thead className="bg-carter font-dato text-xs text-chapa"><tr>{["Magnitud", "De → a", "Operación", "Ejemplo calculado"].map(titulo => <th key={titulo} scope="col" className="px-3 py-3">{titulo}</th>)}</tr></thead><tbody>{CONVERSIONES.map(fila => <tr key={fila.desde} className="border-b border-carter/25 odd:bg-tinta/[0.04]"><th scope="row" className="px-3 py-4 text-sm">{fila.magnitud}</th><td className="px-3 py-4 font-dato text-xs">{fila.desde}</td><td className="px-3 py-4 font-dato text-xs">{fila.factor}</td><td className="px-3 py-4 font-dato text-xs">{fila.ejemplo}</td></tr>)}</tbody></table>
            </div>
            <p className="p-4 text-xs leading-relaxed">Factores redondeados de <a className="underline" href={FUENTES.nist} target="_blank" rel="noreferrer">NIST, guía SI, apéndice B.8</a>. US qt significa cuarto de galón líquido estadounidense. lbf·ft y lbf·in son unidades diferentes.</p>
          </div>
        </div>
        <aside className="min-w-0 lg:col-span-4">
          <div className="relative rounded-br-[28px] border-t-8 border-torque bg-carter p-5 text-chapa">
            <Tornillo className="absolute right-3 top-3 h-3 w-3 text-humo" /><IconoTorquimetro className="h-9 w-9 text-torque" /><h3 className="mt-4 font-stencil text-xl uppercase text-torque">Antes de medir</h3>
            <ol className="mt-5 space-y-5 text-sm leading-relaxed">
              <li><strong className="font-dato text-torque">01 / Identifica.</strong><p className="mt-1">Modelo, año, motor y componente. Anota la página del manual y la unidad de la especificación.</p></li>
              <li><strong className="font-dato text-torque">02 / Comprueba.</strong><p className="mt-1">La presión de las llantas se consulta en la placa del vehículo o su manual y se mide en frío. <a href={FUENTES.llantas} target="_blank" rel="noreferrer" className="underline">Referencia: NHTSA.</a></p></li>
              <li><strong className="font-dato text-torque">03 / Registra.</strong><p className="mt-1">Fecha, kilometraje, especificación y medida obtenida. En bujías, el apriete depende de la aplicación y del tipo de asiento. <a href={FUENTES.bujias} target="_blank" rel="noreferrer" className="underline">Referencia: NGK.</a></p></li>
            </ol>
          </div>
          <p className="mt-4 text-sm leading-relaxed">No hay un torque, una holgura o un intervalo universal para todas las motos y carros.</p>
        </aside>
      </div>
    </section>
  );
}
