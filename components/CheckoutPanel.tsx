"use client";

import { useEffect, useRef, useState } from "react";

import { CORREO_CONTACTO, HORAS_DE_ENTREGA } from "@/lib/contacto";
import { buildReference } from "@/lib/orders";
import { clasificarRechazo } from "@/lib/payment-errors";
import { formatCOP, type Plan } from "@/lib/plans";
import {
  expiracionValida,
  formatearExpiracion,
  formatearTarjeta,
  soloDigitos,
  tokenizeCard,
} from "@/lib/wompi-client";
import {
  IconoAdvertencia,
  IconoCelular,
  IconoCerrar,
  IconoEtiqueta,
  IconoTarjeta,
  Tornillo,
} from "./Iconos";

type Fase = "form" | "procesando" | "aprobado" | "rechazado" | "expirado";
type Metodo = "CARD" | "NEQUI";

const CUOTAS = [1, 2, 3, 6, 12, 24, 36];
const LIMITE_SONDEO_MS = 5 * 60 * 1000;

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function reloj(segundos: number): string {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function CheckoutPanel({
  plan,
  onCerrar,
}: {
  plan: Plan;
  onCerrar: () => void;
}) {
  const [fase, setFase] = useState<Fase>("form");
  const [metodo, setMetodo] = useState<Metodo>("CARD");
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [correoConfirma, setCorreoConfirma] = useState("");
  const [terminos, setTerminos] = useState(false);
  const [tarjeta, setTarjeta] = useState("");
  const [expiracion, setExpiracion] = useState("");
  const [cvc, setCvc] = useState("");
  const [cuotas, setCuotas] = useState(1);
  const [celular, setCelular] = useState("");
  const [errores, setErrores] = useState<string[]>([]);
  const [transaccionId, setTransaccionId] = useState<string | null>(null);
  const [segundos, setSegundos] = useState(0);
  const [copiada, setCopiada] = useState(false);
  const [contratos, setContratos] = useState<{
    acceptanceUrl: string;
    personalDataUrl: string;
  } | null>(null);

  // La referencia se arma una sola vez, al abrir la orden.
  const [referencia] = useState(() => buildReference(plan.id, Date.now()));

  const primerCampo = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    primerCampo.current?.focus();
  }, []);

  useEffect(() => {
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previo;
    };
  }, []);

  useEffect(() => {
    function alTeclado(evento: KeyboardEvent) {
      if (evento.key === "Escape") onCerrar();
    }
    window.addEventListener("keydown", alTeclado);
    return () => window.removeEventListener("keydown", alTeclado);
  }, [onCerrar]);

  useEffect(() => {
    let vivo = true;
    fetch("/api/wompi/acceptance", { cache: "no-store" })
      .then((respuesta) => (respuesta.ok ? respuesta.json() : null))
      .then((datos: { acceptanceUrl?: string; personalDataUrl?: string } | null) => {
        if (!vivo || !datos?.acceptanceUrl || !datos.personalDataUrl) return;
        setContratos({
          acceptanceUrl: datos.acceptanceUrl,
          personalDataUrl: datos.personalDataUrl,
        });
      })
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, []);

  /**
   * El estado que ve el navegador es cosmético: la verdad la pone el webhook. Por eso
   * al agotarse el sondeo no se dice "falló", y por eso muere si se cierra la bandeja.
   */
  useEffect(() => {
    if (fase !== "procesando" || !transaccionId) return;

    let vivo = true;
    const inicio = Date.now();

    const cronometro = window.setInterval(() => {
      if (!vivo) return;
      setSegundos(Math.floor((Date.now() - inicio) / 1000));
    }, 1000);

    const sondeo = window.setInterval(() => {
      if (!vivo) return;
      if (Date.now() - inicio > LIMITE_SONDEO_MS) {
        setFase("expirado");
        return;
      }
      fetch(`/api/wompi/status/${transaccionId}`, { cache: "no-store" })
        .then((respuesta) => (respuesta.ok ? respuesta.json() : null))
        .then((datos: { status?: string; message?: string | null } | null) => {
          if (!vivo || !datos?.status) return;
          if (datos.status === "APPROVED") {
            setFase("aprobado");
          } else if (datos.status !== "PENDING") {
            // El status_message de Wompi es el que de verdad explica el fallo,
            // pero se traduce a un mensaje claro en vez de mostrarlo crudo.
            const clasificado = clasificarRechazo(datos.message);
            setErrores([`${clasificado.mensaje} ${clasificado.consejo ?? ""}`.trim()]);
            setFase("rechazado");
          }
        })
        .catch(() => undefined);
    }, 2500);

    return () => {
      vivo = false;
      window.clearInterval(cronometro);
      window.clearInterval(sondeo);
    };
  }, [fase, transaccionId]);

  const correoOk = CORREO_VALIDO.test(correo.trim());
  const correosIguales =
    correo.trim().toLowerCase() === correoConfirma.trim().toLowerCase();
  const datosOk =
    nombre.trim().length >= 3 && correoOk && correosIguales && terminos;
  const tarjetaOk =
    soloDigitos(tarjeta).length >= 13 &&
    expiracionValida(expiracion) &&
    soloDigitos(cvc).length >= 3;
  const nequiOk = /^3\d{9}$/.test(celular);
  const puedePagar = datosOk && (metodo === "CARD" ? tarjetaOk : nequiOk);

  async function pagar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!puedePagar) return;

    setErrores([]);
    setSegundos(0);
    setFase("procesando");

    try {
      let token: string | undefined;
      if (metodo === "CARD") {
        // La tarjeta se tokeniza aquí, en el navegador: el número y el CVC no pasan
        // por nuestro servidor ni por nuestros logs.
        token = await tokenizeCard({
          numero: tarjeta,
          cvc,
          expiracion,
          titular: nombre,
        });
      }

      const respuesta = await fetch("/api/wompi/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: referencia,
          name: nombre.trim(),
          email: correo.trim(),
          acceptedTerms: terminos,
          method: metodo,
          token,
          installments: cuotas,
          phone: celular,
        }),
      });

      const datos = (await respuesta.json()) as {
        id?: string;
        status?: string;
        message?: string | null;
        errores?: string[];
      };

      if (!respuesta.ok || !datos.id || !datos.status) {
        setErrores(
          datos.errores && datos.errores.length > 0
            ? datos.errores
            : ["No se pudo crear la transacción."],
        );
        setFase("form");
        return;
      }

      setTransaccionId(datos.id);

      if (datos.status === "APPROVED") {
        setFase("aprobado");
      } else if (datos.status !== "PENDING") {
        const clasificado = clasificarRechazo(datos.message);
        setErrores([`${clasificado.mensaje} ${clasificado.consejo ?? ""}`.trim()]);
        setFase("rechazado");
      }
    } catch (error) {
      setErrores([
        error instanceof TypeError
          ? "No pudimos conectar con el servidor. Revisa tu conexión a internet e intenta de nuevo."
          : error instanceof Error
            ? error.message
            : "Algo se atravesó procesando el pago.",
      ]);
      setFase("form");
    }
  }

  async function copiarReferencia() {
    try {
      await navigator.clipboard.writeText(referencia);
      setCopiada(true);
    } catch {
      setCopiada(false);
    }
  }

  const asunto = encodeURIComponent(`Acceso ${referencia}`);

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-tinta/75"
        onClick={onCerrar}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-orden"
        className="chaflan-bandeja anim-bandeja absolute inset-x-0 bottom-0 max-h-[94vh] overflow-y-auto border-t-4 border-torque bg-carter text-chapa"
      >
        <div className="mx-auto max-w-taller px-4 pb-8 pt-5 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-esmalteBajo/40 pb-4">
            <div className="min-w-0">
              <p className="font-dato text-[0.62rem] uppercase tracking-[0.2em] text-humo">
                Bandeja de trabajo · {plan.nivel}
              </p>
              <h2
                id="titulo-orden"
                className="mt-1 font-stencil text-lg uppercase leading-tight tracking-[0.08em] text-torque sm:text-xl"
              >
                {fase === "form" && "Orden de trabajo"}
                {fase === "procesando" && "En el elevador"}
                {fase === "aprobado" && "Salida de taller"}
                {fase === "rechazado" && "Orden devuelta"}
                {fase === "expirado" && "Sigue en proceso"}
              </h2>
              <p className="mt-1 font-cuerpo text-sm text-humo">{plan.name}</p>
            </div>

            <div className="flex items-center gap-4">
              <p className="text-right">
                <span className="block font-dato text-[0.6rem] uppercase tracking-[0.16em] text-humo">
                  Total a pagar
                </span>
                <span className="font-dato text-2xl font-bold leading-none text-torque dato-tabular">
                  {formatCOP(plan.priceCOP)}
                </span>
              </p>
              <button
                type="button"
                onClick={onCerrar}
                className="chaflan-sm border-2 border-humo/60 p-2 text-humo hover:border-torque hover:text-torque"
                aria-label="Cerrar la orden de trabajo"
              >
                <IconoCerrar className="h-4 w-4" />
              </button>
            </div>
          </div>

          {errores.length > 0 && fase !== "rechazado" ? (
            <ul className="mt-4 space-y-2 border-2 border-alerta bg-carterAlto px-3 py-3">
              {errores.map((error) => (
                <li key={error} className="flex gap-2">
                  <IconoAdvertencia className="mt-[2px] h-4 w-4 shrink-0 text-alerta" />
                  <span className="font-cuerpo text-sm text-alerta">{error}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {fase === "form" ? (
            <form onSubmit={pagar} className="mt-5 grid gap-px bg-esmalteBajo/40 lg:grid-cols-2">
              <fieldset className="bg-carter p-4 sm:p-5">
                <legend className="font-stencil text-[0.74rem] uppercase tracking-[0.16em] text-torque">
                  Datos de entrega
                </legend>

                <div className="mt-4">
                  <label
                    htmlFor="nombre"
                    className="block font-dato text-[0.62rem] uppercase tracking-[0.16em] text-humo"
                  >
                    Nombre de quien recibe
                  </label>
                  <input
                    id="nombre"
                    ref={primerCampo}
                    type="text"
                    value={nombre}
                    onChange={(evento) => setNombre(evento.target.value)}
                    autoComplete="name"
                    placeholder="Como aparece en la tarjeta"
                    className="mt-1 w-full border-2 border-humo/50 bg-carterAlto px-3 py-2 font-cuerpo text-base text-chapa placeholder:text-humo"
                  />
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="correo"
                    className="block font-dato text-[0.62rem] uppercase tracking-[0.16em] text-humo"
                  >
                    Correo de entrega
                  </label>
                  <input
                    id="correo"
                    type="email"
                    value={correo}
                    onChange={(evento) => setCorreo(evento.target.value)}
                    autoComplete="email"
                    inputMode="email"
                    placeholder="ahi@llega.el.acceso"
                    className="mt-1 w-full border-2 border-humo/50 bg-carterAlto px-3 py-2 font-cuerpo text-base text-chapa placeholder:text-humo"
                  />
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="correo-confirma"
                    className="block font-dato text-[0.62rem] uppercase tracking-[0.16em] text-humo"
                  >
                    Confirma el correo
                  </label>
                  <input
                    id="correo-confirma"
                    type="email"
                    value={correoConfirma}
                    onChange={(evento) => setCorreoConfirma(evento.target.value)}
                    autoComplete="email"
                    inputMode="email"
                    placeholder="el mismo, sin typos"
                    className="mt-1 w-full border-2 border-humo/50 bg-carterAlto px-3 py-2 font-cuerpo text-base text-chapa placeholder:text-humo"
                  />
                  {correoConfirma.length > 0 && !correosIguales ? (
                    <p className="mt-1 font-cuerpo text-xs text-alerta">
                      Los dos correos no coinciden. Si queda con un typo, el acceso se
                      pierde.
                    </p>
                  ) : null}
                </div>

                <p className="mt-4 border-l-4 border-torque bg-carterAlto px-3 py-2 font-cuerpo text-xs leading-snug text-humo">
                  No te pedimos contraseñas de ninguna otra cuenta. Solo nombre, correo
                  y el medio de pago.
                </p>

                <div className="mt-4 flex gap-3">
                  <input
                    id="terminos"
                    type="checkbox"
                    checked={terminos}
                    onChange={(evento) => setTerminos(evento.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-torque"
                  />
                  <label
                    htmlFor="terminos"
                    className="font-cuerpo text-xs leading-snug text-humo"
                  >
                    Acepto el{" "}
                    {contratos ? (
                      <a
                        href={contratos.acceptanceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-torque underline"
                      >
                        reglamento de Wompi
                      </a>
                    ) : (
                      "reglamento de Wompi"
                    )}{" "}
                    y la{" "}
                    {contratos ? (
                      <a
                        href={contratos.personalDataUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-torque underline"
                      >
                        autorización de datos personales
                      </a>
                    ) : (
                      "autorización de datos personales"
                    )}
                    .
                  </label>
                </div>
              </fieldset>

              <fieldset className="bg-carter p-4 sm:p-5">
                <legend className="font-stencil text-[0.74rem] uppercase tracking-[0.16em] text-torque">
                  Medio de pago
                </legend>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    aria-pressed={metodo === "CARD"}
                    onClick={() => setMetodo("CARD")}
                    className={`chaflan-sm flex items-center gap-2 border-2 px-3 py-2 font-dato text-xs uppercase tracking-[0.12em] ${
                      metodo === "CARD"
                        ? "border-torque bg-torque text-tinta"
                        : "border-humo/50 text-humo"
                    }`}
                  >
                    <IconoTarjeta className="h-5 w-5" />
                    Tarjeta
                  </button>
                  <button
                    type="button"
                    aria-pressed={metodo === "NEQUI"}
                    onClick={() => setMetodo("NEQUI")}
                    className={`chaflan-sm flex items-center gap-2 border-2 px-3 py-2 font-dato text-xs uppercase tracking-[0.12em] ${
                      metodo === "NEQUI"
                        ? "border-torque bg-torque text-tinta"
                        : "border-humo/50 text-humo"
                    }`}
                  >
                    <IconoCelular className="h-5 w-5" />
                    Nequi
                  </button>
                </div>

                {metodo === "CARD" ? (
                  <div className="mt-4 space-y-4">
                    <div>
                      <label
                        htmlFor="tarjeta"
                        className="block font-dato text-[0.62rem] uppercase tracking-[0.16em] text-humo"
                      >
                        Número de la tarjeta
                      </label>
                      <input
                        id="tarjeta"
                        type="text"
                        value={tarjeta}
                        onChange={(evento) =>
                          setTarjeta(formatearTarjeta(evento.target.value))
                        }
                        autoComplete="cc-number"
                        inputMode="numeric"
                        placeholder="0000 0000 0000 0000"
                        className="mt-1 w-full border-2 border-humo/50 bg-carterAlto px-3 py-2 font-dato text-base text-chapa placeholder:text-humo dato-tabular"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="expiracion"
                          className="block font-dato text-[0.62rem] uppercase tracking-[0.16em] text-humo"
                        >
                          Vence (MM/AA)
                        </label>
                        <input
                          id="expiracion"
                          type="text"
                          value={expiracion}
                          onChange={(evento) =>
                            setExpiracion(formatearExpiracion(evento.target.value))
                          }
                          autoComplete="cc-exp"
                          inputMode="numeric"
                          placeholder="08/29"
                          className="mt-1 w-full border-2 border-humo/50 bg-carterAlto px-3 py-2 font-dato text-base text-chapa placeholder:text-humo dato-tabular"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="cvc"
                          className="block font-dato text-[0.62rem] uppercase tracking-[0.16em] text-humo"
                        >
                          CVC
                        </label>
                        <input
                          id="cvc"
                          type="text"
                          value={cvc}
                          onChange={(evento) =>
                            setCvc(soloDigitos(evento.target.value).slice(0, 4))
                          }
                          autoComplete="cc-csc"
                          inputMode="numeric"
                          placeholder="123"
                          className="mt-1 w-full border-2 border-humo/50 bg-carterAlto px-3 py-2 font-dato text-base text-chapa placeholder:text-humo dato-tabular"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="cuotas"
                        className="block font-dato text-[0.62rem] uppercase tracking-[0.16em] text-humo"
                      >
                        Cuotas
                      </label>
                      <select
                        id="cuotas"
                        value={cuotas}
                        onChange={(evento) => setCuotas(Number(evento.target.value))}
                        className="mt-1 w-full border-2 border-humo/50 bg-carterAlto px-3 py-2 font-dato text-base text-chapa"
                      >
                        {CUOTAS.map((numero) => (
                          <option key={numero} value={numero}>
                            {numero === 1 ? "1 cuota" : `${numero} cuotas`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4">
                    <label
                      htmlFor="celular"
                      className="block font-dato text-[0.62rem] uppercase tracking-[0.16em] text-humo"
                    >
                      Celular de Nequi
                    </label>
                    <input
                      id="celular"
                      type="tel"
                      value={celular}
                      onChange={(evento) =>
                        setCelular(soloDigitos(evento.target.value).slice(0, 10))
                      }
                      autoComplete="tel-national"
                      inputMode="numeric"
                      placeholder="3001234567"
                      className="mt-1 w-full border-2 border-humo/50 bg-carterAlto px-3 py-2 font-dato text-base text-chapa placeholder:text-humo dato-tabular"
                    />
                    <p className="mt-2 font-cuerpo text-xs leading-snug text-humo">
                      Después de darle a pagar, abre la app de Nequi y aprueba el cobro.
                      No cierres esta bandeja.
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!puedePagar}
                  className="chaflan-sm mt-6 w-full bg-torque px-4 py-3 font-stencil text-sm uppercase tracking-[0.12em] text-tinta disabled:cursor-not-allowed disabled:bg-carterAlto disabled:text-humo"
                >
                  Apretar el pago · {formatCOP(plan.priceCOP)}
                </button>
                <p className="mt-3 font-dato text-[0.62rem] uppercase tracking-[0.14em] text-humo">
                  Referencia {referencia}
                </p>
              </fieldset>
            </form>
          ) : null}

          {fase === "procesando" ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-[auto,1fr] sm:items-center">
              <div className="border-2 border-torque px-5 py-4">
                <p className="font-dato text-[0.6rem] uppercase tracking-[0.16em] text-humo">
                  Tiempo transcurrido
                </p>
                <p className="font-dato text-3xl font-bold leading-none text-torque dato-tabular">
                  {reloj(segundos)}
                </p>
              </div>
              <div>
                <p className="font-cuerpo text-base leading-relaxed text-chapa">
                  La transacción está en proceso. No sabemos cuánto va a tardar la
                  pasarela, así que no te mostramos una barra que se inventa el
                  progreso: solo el tiempo que llevamos esperando.
                </p>
                <p className="mt-2 font-cuerpo text-sm text-humo">
                  {metodo === "NEQUI"
                    ? "Abre Nequi y aprueba el cobro desde la notificación."
                    : "Si tu banco pide confirmación, revisa la app del banco."}
                </p>
              </div>
            </div>
          ) : null}

          {fase === "aprobado" ? (
            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <div className="min-w-0 lg:col-span-7">
                <p className="font-stencil text-base uppercase tracking-[0.12em] text-torque">
                  Pago aprobado
                </p>
                <p className="mt-3 font-cuerpo text-base leading-relaxed text-chapa">
                  El acceso a <strong>{plan.name}</strong> llega al correo que
                  escribiste, en menos de {HORAS_DE_ENTREGA} horas. Esta pantalla es tu
                  recibo: no te mandamos ningún correo de confirmación.
                </p>
                <p className="mt-3 font-cuerpo text-sm leading-relaxed text-humo">
                  Si a las {HORAS_DE_ENTREGA} horas no ha llegado, escríbenos a{" "}
                  <a
                    href={`mailto:${CORREO_CONTACTO}?subject=${asunto}`}
                    className="text-torque underline"
                  >
                    {CORREO_CONTACTO}
                  </a>{" "}
                  con esta referencia o con el comprobante del banco. Ese correo es el
                  canal de soporte y de entrega.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={copiarReferencia}
                    className="chaflan-sm flex items-center gap-2 bg-torque px-4 py-3 font-stencil text-xs uppercase tracking-[0.12em] text-tinta"
                  >
                    <IconoEtiqueta className="h-4 w-4" />
                    {copiada ? "Referencia copiada" : "Copiar la referencia"}
                  </button>
                  <a
                    href={`mailto:${CORREO_CONTACTO}?subject=${asunto}`}
                    className="chaflan-sm border-2 border-torque px-4 py-3 font-stencil text-xs uppercase tracking-[0.12em] text-torque"
                  >
                    Escribir al taller
                  </a>
                </div>
              </div>

              <div className="min-w-0 lg:col-span-5">
                <div className="relative border-2 border-torque bg-carterAlto p-4">
                  <Tornillo className="absolute right-2 top-2 h-3 w-3 text-humo" />
                  <p className="font-stencil text-[0.7rem] uppercase tracking-[0.16em] text-torque">
                    Comprobante
                  </p>
                  <dl className="mt-3 space-y-3">
                    <div>
                      <dt className="font-dato text-[0.6rem] uppercase tracking-[0.16em] text-humo">
                        Correo de entrega
                      </dt>
                      <dd className="break-all font-dato text-sm text-chapa">
                        {correo.trim()}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-dato text-[0.6rem] uppercase tracking-[0.16em] text-humo">
                        Referencia
                      </dt>
                      <dd className="break-all font-dato text-sm font-bold text-torque dato-tabular">
                        {referencia}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-dato text-[0.6rem] uppercase tracking-[0.16em] text-humo">
                        Id de la transacción
                      </dt>
                      <dd className="break-all font-dato text-sm text-chapa dato-tabular">
                        {transaccionId ?? "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-dato text-[0.6rem] uppercase tracking-[0.16em] text-humo">
                        Valor
                      </dt>
                      <dd className="font-dato text-sm text-chapa dato-tabular">
                        {formatCOP(plan.priceCOP)}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          ) : null}

          {fase === "rechazado" ? (
            <div className="mt-6 max-w-2xl">
              <p className="flex items-center gap-2 font-stencil text-base uppercase tracking-[0.12em] text-alerta">
                <IconoAdvertencia className="h-5 w-5" />
                El pago no pasó
              </p>
              <ul className="mt-3 space-y-1">
                {(errores.length > 0
                  ? errores
                  : ["La pasarela rechazó el cobro y no se descontó nada."]
                ).map((error) => (
                  <li key={error} className="font-cuerpo text-sm text-chapa">
                    {error}
                  </li>
                ))}
              </ul>
              <p className="mt-3 font-cuerpo text-sm text-humo">
                No se cobró nada. Puedes corregir los datos y volver a intentar, o
                escribirnos a{" "}
                <a
                  href={`mailto:${CORREO_CONTACTO}?subject=${asunto}`}
                  className="text-torque underline"
                >
                  {CORREO_CONTACTO}
                </a>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  setErrores([]);
                  setTransaccionId(null);
                  setFase("form");
                }}
                className="chaflan-sm mt-5 bg-torque px-4 py-3 font-stencil text-xs uppercase tracking-[0.12em] text-tinta"
              >
                Volver a la orden
              </button>
            </div>
          ) : null}

          {fase === "expirado" ? (
            <div className="mt-6 max-w-2xl">
              <p className="font-stencil text-base uppercase tracking-[0.12em] text-torque">
                Sigue en proceso
              </p>
              <p className="mt-3 font-cuerpo text-base leading-relaxed text-chapa">
                La pasarela todavía no confirma la transacción. No significa que haya
                fallado: si se aprueba, el acceso llega igual al correo que escribiste,
                en menos de {HORAS_DE_ENTREGA} horas.
              </p>
              <div className="mt-4 border-2 border-torque bg-carterAlto p-4">
                <p className="font-dato text-[0.6rem] uppercase tracking-[0.16em] text-humo">
                  Referencia
                </p>
                <p className="break-all font-dato text-sm font-bold text-torque dato-tabular">
                  {referencia}
                </p>
                <p className="mt-3 font-cuerpo text-sm text-humo">
                  Guárdala y escríbenos a{" "}
                  <a
                    href={`mailto:${CORREO_CONTACTO}?subject=${asunto}`}
                    className="text-torque underline"
                  >
                    {CORREO_CONTACTO}
                  </a>{" "}
                  si en {HORAS_DE_ENTREGA} horas no tienes acceso.
                </p>
              </div>
              <button
                type="button"
                onClick={copiarReferencia}
                className="chaflan-sm mt-5 flex items-center gap-2 bg-torque px-4 py-3 font-stencil text-xs uppercase tracking-[0.12em] text-tinta"
              >
                <IconoEtiqueta className="h-4 w-4" />
                {copiada ? "Referencia copiada" : "Copiar la referencia"}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
