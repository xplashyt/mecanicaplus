"use client";

import { useState } from "react";

import { CheckoutPanel } from "@/components/CheckoutPanel";
import { Footer } from "@/components/Footer";
import { GalgaSeparador } from "@/components/GalgaSeparador";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { PlanCard } from "@/components/PlanCard";
import { TablaMantenimiento } from "@/components/TablaMantenimiento";
import { TrustBar } from "@/components/TrustBar";
import { IconoEscaner, IconoEtiqueta, IconoTorquimetro } from "@/components/Iconos";
import { CORREO_CONTACTO, HORAS_DE_ENTREGA } from "@/lib/contacto";
import { PLANS, type Plan } from "@/lib/plans";

const PASOS = [
  {
    Icono: IconoTorquimetro,
    titulo: "Abres la orden",
    texto:
      "Eliges la rutina, pones tu nombre y tu correo, y pagas con tarjeta sin salir de esta página.",
  },
  {
    Icono: IconoEtiqueta,
    titulo: "Te queda el comprobante",
    texto:
      "La pantalla de pago aprobado muestra la referencia y el id de la transacción, con un botón para copiar la referencia. Esa pantalla es el recibo: no mandamos correo de confirmación.",
  },
  {
    Icono: IconoEscaner,
    titulo: "Llega el acceso",
    texto: `Dentro de ${HORAS_DE_ENTREGA} horas, el vendedor se comunicará personalmente al correo que registraste para coordinar la entrega de los videos y la hoja de servicio. Si no hay contacto, escribe a ${CORREO_CONTACTO} con la referencia.`,
  },
];

const PREGUNTAS = [
  {
    pregunta: "Pagué y no me llega el acceso. ¿Qué hago?",
    respuesta: `Escríbenos a ${CORREO_CONTACTO} con la referencia de tu orden (la que aparece en la pantalla de pago aprobado) o con el comprobante del banco. La entrega es manual y ese correo es el único canal de soporte: lo atiende el vendedor.`,
  },
  {
    pregunta: "¿Es para moto o para carro?",
    respuesta:
      "Para los dos. Cada procedimiento va con la variante de moto y la de carro, y donde el criterio cambia de verdad —cadena, calibración de válvulas, purga de frenos— se dice y se muestra aparte.",
  },
  {
    pregunta: "¿Qué herramienta necesito para seguir las rutinas?",
    respuesta:
      "Depende de la rutina: las más económicas piden herramienta básica (llaves, torquímetro, recipiente de drenaje) y algunas suman lo justo para su tema, como embudo de purga o fusibles de repuesto. Frenos y suspensión piden además pie de rey y galga de espesores. El diagnóstico con datos en vivo necesita multímetro y un escáner OBD-II de los económicos. Cada tarjeta dice la \"herramienta mínima\" exacta de esa rutina, y en cada módulo se dice qué se puede hacer sin ella y qué no se debe intentar sin ella.",
  },
  {
    pregunta: "¿Es suscripción?",
    respuesta:
      "No. Cada rutina es un pago único y el acceso queda. No hay renovación, ni cobro mensual, ni cargo automático.",
  },
  {
    pregunta: "¿Cómo puedo pagar?",
    respuesta:
      "El pago en esta página es únicamente con tarjeta, procesado por Wompi. Escribe tu correo una sola vez: el vendedor lo usará para coordinar contigo la entrega.",
  },
  {
    pregunta: "¿Esto reemplaza ir al taller?",
    respuesta:
      "No, y el curso lo dice de frente. Hay trabajos que exigen prensa, alineadora, elevador o torque angular con procedimiento del fabricante: la Rutina C incluye la lista de lo que se lleva a taller y por qué. Lo que sí cambia es que llegas sabiendo qué pedir y pudiendo revisar si lo hicieron.",
  },
];

export default function Pagina() {
  const [planElegido, setPlanElegido] = useState<Plan | null>(null);

  // Sin asumir cuántas rutinas hay: el alcance se mide contra la más grande del catálogo.
  const maxPuntos = PLANS.reduce((maximo, plan) => Math.max(maximo, plan.puntos), 1);

  return (
    <>
      <Header />
      <main>
        <Hero />
        <TrustBar planes={PLANS} />

        <div className="pt-12">
          <GalgaSeparador nota="0,25 mm no se estima a ojo: o entra la lámina, o no entra." />
        </div>

        <section id="rutinas" className="mx-auto max-w-taller px-4 py-14 sm:px-6">
          <div className="max-w-3xl">
            <h2 className="font-stencil text-2xl uppercase leading-tight tracking-[0.06em] text-tinta sm:text-3xl">
              Las rutinas de servicio
            </h2>
            <p className="mt-3 font-cuerpo text-base leading-relaxed text-tinta">
              {PLANS.length} rutinas que se diferencian por alcance real: cuántos puntos
              de revisión trae cada una, cuánto video y qué instrumento hay que tener en
              la mano. Cada una es un pago único.
            </p>
          </div>

          <div className="mt-8 grid items-start gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <div key={plan.id} className={`min-w-0 ${plan.popular || plan.puntos === maxPuntos ? "lg:col-span-2" : ""}`}>
                <PlanCard
                  plan={plan}
                  maxPuntos={maxPuntos}
                  onElegir={setPlanElegido}
                />
              </div>
            ))}
          </div>
        </section>

        <GalgaSeparador nota="La medida decide: por eso todo intervalo va con su instrumento." />

        <TablaMantenimiento />

        <GalgaSeparador nota="Del pago al acceso hay tres pasos y un correo, nada más." />

        <section id="entrega" className="mx-auto max-w-taller px-4 py-16 sm:px-6">
          <h2 className="font-stencil text-2xl uppercase leading-tight tracking-[0.06em] text-tinta sm:text-3xl">
            Cómo llega el curso
          </h2>
          <ol className="mt-8 grid gap-px bg-carter sm:grid-cols-3">
            {PASOS.map((paso, indice) => (
              <li key={paso.titulo} className="bg-esmalte p-5">
                <div className="flex items-center gap-3">
                  <span className="font-dato text-3xl font-bold leading-none text-tinta dato-tabular">
                    {indice + 1}
                  </span>
                  <paso.Icono className="h-7 w-7 text-tinta" />
                </div>
                <h3 className="mt-4 font-stencil text-base uppercase tracking-[0.1em] text-tinta">
                  {paso.titulo}
                </h3>
                <p className="mt-2 font-cuerpo text-sm leading-relaxed text-tinta">
                  {paso.texto}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section id="preguntas" className="mx-auto max-w-taller px-4 pb-20 sm:px-6">
          <h2 className="font-stencil text-2xl uppercase leading-tight tracking-[0.06em] text-tinta sm:text-3xl">
            Preguntas
          </h2>
          <dl className="mt-8 grid gap-6 lg:grid-cols-2">
            {PREGUNTAS.map((item) => (
              <div
                key={item.pregunta}
                className="chaflan border-2 border-carter bg-chapa p-5"
              >
                <dt className="font-cuerpo text-base font-bold leading-snug text-tinta">
                  {item.pregunta}
                </dt>
                <dd className="mt-2 font-cuerpo text-sm leading-relaxed text-tinta">
                  {item.respuesta}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <Footer />

      {planElegido ? (
        <CheckoutPanel plan={planElegido} onCerrar={() => setPlanElegido(null)} />
      ) : null}
    </>
  );
}
