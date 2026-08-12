import { CORREO_CONTACTO, HORAS_DE_ENTREGA, MARCA } from "@/lib/contacto";
import { IconoAdvertencia, IconoMarca } from "./Iconos";

export function Footer() {
  return (
    <footer className="border-t-2 border-carter bg-carter text-chapa">
      <div className="mx-auto max-w-taller px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-2">
              <IconoMarca className="h-7 w-7 text-torque" titulo={MARCA} />
              <span className="font-stencil text-lg uppercase leading-none tracking-[0.12em]">
                Mecánica<span className="text-torque">Plus</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm font-cuerpo text-sm leading-relaxed text-humo">
              Mantenimiento preventivo de moto y carro con instrumento en mano:
              intervalos, medidas y par de apriete. Soporte y entrega por un solo
              correo, contestado por quien grabó los videos.
            </p>
            <p className="mt-4 font-dato text-sm text-torque">
              <a href={`mailto:${CORREO_CONTACTO}`} className="underline">
                {CORREO_CONTACTO}
              </a>
            </p>
            <p className="mt-1 font-cuerpo text-xs text-humo">
              Entrega del acceso en menos de {HORAS_DE_ENTREGA} horas, en días hábiles.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="flex gap-3 border-2 border-alerta bg-carterAlto px-4 py-3">
              <IconoAdvertencia className="mt-[2px] h-5 w-5 shrink-0 text-alerta" />
              <p className="font-cuerpo text-sm leading-snug text-chapa">
                <span className="font-bold text-alerta">Seguridad:</span> nunca trabajes
                debajo de un vehículo sostenido solo por el gato. Soportes, ruedas
                calzadas, motor frío y batería desconectada cuando toque. Un curso no
                reemplaza ese criterio.
              </p>
            </div>

            <div className="mt-5 space-y-3 font-cuerpo text-xs leading-relaxed text-humo">
              <p>
                {MARCA} vende contenido educativo en video. No vende insumos, repuestos,
                herramienta ni licencias de software, y no presta servicio de taller.
              </p>
              <p>
                No se garantizan resultados: el estado de cada vehículo, su uso y su
                historia de mantenimiento son distintos. Los intervalos y las medidas
                que publicamos son referencias de uso general; el manual del fabricante
                es el que manda.
              </p>
              <p>
                Bosch, NGK, Motul, Yamaha y Toyota son marcas de sus respectivos dueños:
                se mencionan solo como referencia técnica y no patrocinan ni respaldan
                estos cursos.
              </p>
              <p>
                Los pagos los procesa Wompi. {MARCA} no almacena los datos de tu tarjeta:
                viajan cifrados del navegador a la pasarela.
              </p>
            </div>
          </div>
        </div>

        <p className="mt-10 border-t-2 border-esmalteBajo/40 pt-5 font-dato text-[0.62rem] uppercase tracking-[0.16em] text-humo">
          {MARCA} · Colombia · Precios en pesos colombianos
        </p>
      </div>
    </footer>
  );
}
