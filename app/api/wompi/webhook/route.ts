import { NextResponse } from "next/server";

import { parseReference } from "@/lib/orders";
import { formatCOP } from "@/lib/plans";
import { verifyEventSignature, type WompiEvent } from "@/lib/wompi";

export const runtime = "nodejs";

/**
 * Evita repetir la línea del log cuando Wompi reintenta el mismo evento. Vive en
 * memoria: con varias instancias o tras un reinicio no garantiza nada, y eso está
 * bien porque el log es informativo, no la contabilidad.
 */
const yaRegistradas = new Set<string>();

export async function POST(request: Request) {
  const secretoEventos = process.env.WOMPI_EVENTS_SECRET;
  if (!secretoEventos) {
    console.error("Falta WOMPI_EVENTS_SECRET: no se puede verificar el evento");
    return NextResponse.json({ error: "sin configurar" }, { status: 401 });
  }

  let evento: WompiEvent;
  try {
    evento = (await request.json()) as WompiEvent;
  } catch {
    return NextResponse.json({ error: "cuerpo ilegible" }, { status: 401 });
  }

  if (!verifyEventSignature(evento, secretoEventos)) {
    console.error("Evento de Wompi con firma que no cuadra");
    return NextResponse.json({ error: "firma inválida" }, { status: 401 });
  }

  const transaccion = evento.data?.transaction;
  const referencia = transaccion?.reference ?? "";
  const parseada = parseReference(referencia);

  // La URL de eventos del comercio es una sola: si otro proyecto comparte comercio,
  // sus referencias llegan aquí y hay que ignorarlas sin ruido.
  if (!parseada) {
    return NextResponse.json({ ok: true });
  }

  if (transaccion?.status === "APPROVED" && transaccion.id) {
    if (!yaRegistradas.has(transaccion.id)) {
      yaRegistradas.add(transaccion.id);
      console.log(
        `[VENTA PAGADA] curso="${parseada.plan.name}" referencia=${referencia} transaccion=${transaccion.id} correo=${transaccion.customer_email ?? "sin correo"} monto=${formatCOP((transaccion.amount_in_cents ?? 0) / 100)} medio=${transaccion.payment_method_type ?? "desconocido"}`,
      );
    }
  }

  // Con la firma verificada ya no hay nada que pueda fallar: 200 siempre, para que
  // Wompi no reintente.
  return NextResponse.json({ ok: true });
}
