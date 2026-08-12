import { NextResponse } from "next/server";

import { parseReference } from "@/lib/orders";
import {
  createTransaction,
  ErrorDeWompi,
  getAcceptanceTokens,
  type MetodoWompi,
} from "@/lib/wompi-api";
import { integritySignature } from "@/lib/wompi";

export const runtime = "nodejs";

const MONEDA = "COP";

interface CuerpoPago {
  reference?: unknown;
  name?: unknown;
  email?: unknown;
  acceptedTerms?: unknown;
  method?: unknown;
  token?: unknown;
  installments?: unknown;
  phone?: unknown;
}

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

export async function POST(request: Request) {
  let cuerpo: CuerpoPago;
  try {
    cuerpo = (await request.json()) as CuerpoPago;
  } catch {
    return NextResponse.json(
      { errores: ["No se pudo leer la orden."] },
      { status: 400 },
    );
  }

  if (cuerpo.acceptedTerms !== true) {
    return NextResponse.json(
      { errores: ["Hay que aceptar los contratos de Wompi para poder cobrar."] },
      { status: 400 },
    );
  }

  const referencia = texto(cuerpo.reference);
  const parseada = parseReference(referencia);
  if (!parseada) {
    return NextResponse.json(
      { errores: ["La referencia de la orden no es válida."] },
      { status: 400 },
    );
  }

  const nombre = texto(cuerpo.name);
  const correo = texto(cuerpo.email);
  if (nombre.length < 3) {
    return NextResponse.json(
      { errores: ["Falta el nombre de quien recibe el curso."] },
      { status: 400 },
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo)) {
    return NextResponse.json(
      { errores: ["El correo de entrega no es válido."] },
      { status: 400 },
    );
  }

  let metodo: MetodoWompi;
  if (cuerpo.method === "CARD") {
    const token = texto(cuerpo.token);
    if (token === "") {
      return NextResponse.json(
        { errores: ["Falta el token de la tarjeta."] },
        { status: 400 },
      );
    }
    const cuotas = Number(cuerpo.installments);
    metodo = {
      type: "CARD",
      token,
      installments: Number.isInteger(cuotas) && cuotas >= 1 && cuotas <= 36 ? cuotas : 1,
    };
  } else if (cuerpo.method === "NEQUI") {
    const celular = texto(cuerpo.phone);
    if (!/^3\d{9}$/.test(celular)) {
      return NextResponse.json(
        { errores: ["El celular de Nequi debe tener 10 dígitos y empezar por 3."] },
        { status: 400 },
      );
    }
    metodo = { type: "NEQUI", phone_number: celular };
  } else {
    return NextResponse.json(
      { errores: ["Medio de pago no soportado."] },
      { status: 400 },
    );
  }

  // El monto lo pone el servidor a partir del catálogo: nunca lo manda el navegador.
  const montoEnCentavos = parseada.plan.priceCOP * 100;

  const secretoIntegridad = process.env.WOMPI_INTEGRITY_SECRET;
  if (!secretoIntegridad) {
    console.error("Falta WOMPI_INTEGRITY_SECRET");
    return NextResponse.json(
      { errores: ["La pasarela no está configurada. Escríbenos y lo resolvemos."] },
      { status: 500 },
    );
  }

  try {
    // Los tokens de aceptación caducan a la hora: se piden aquí, justo antes de cobrar.
    const tokens = await getAcceptanceTokens();

    const transaccion = await createTransaction({
      reference: referencia,
      amountInCents: montoEnCentavos,
      currency: MONEDA,
      customerEmail: correo,
      fullName: nombre,
      signature: integritySignature(
        referencia,
        montoEnCentavos,
        MONEDA,
        secretoIntegridad,
      ),
      acceptanceToken: tokens.acceptanceToken,
      personalDataToken: tokens.personalDataToken,
      paymentMethod: metodo,
    });

    return NextResponse.json({
      id: transaccion.id,
      status: transaccion.status,
      reference: referencia,
    });
  } catch (error) {
    if (error instanceof ErrorDeWompi) {
      return NextResponse.json({ errores: error.mensajes }, { status: 400 });
    }
    console.error("Fallo creando la transacción", error);
    return NextResponse.json(
      { errores: ["No pudimos contactar la pasarela. Intenta de nuevo."] },
      { status: 502 },
    );
  }
}
