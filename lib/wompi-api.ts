import { wompiBaseUrl } from "./wompi-env";
import { clasificarErrorPasarela, type CodigoErrorPago } from "./payment-errors";

/** SERVIDOR únicamente: todo lo de aquí usa la llave privada. */

function llaves(): { publica: string; privada: string; base: string } {
  const publica = process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY;
  const privada = process.env.WOMPI_PRIVATE_KEY;
  if (!publica) {
    throw new Error(
      "Falta NEXT_PUBLIC_WOMPI_PUBLIC_KEY. Revisa .env.local y reinicia el servidor.",
    );
  }
  if (!privada) {
    throw new Error(
      "Falta WOMPI_PRIVATE_KEY. Revisa .env.local y reinicia el servidor.",
    );
  }
  return { publica, privada, base: wompiBaseUrl(publica) };
}

/** Falla de la pasarela ya clasificada (red caída, bloqueo de seguridad, Wompi caído...). */
export class ErrorPasarela extends Error {
  readonly codigo: CodigoErrorPago;
  constructor(codigo: CodigoErrorPago, mensaje: string) {
    super(mensaje);
    this.name = "ErrorPasarela";
    this.codigo = codigo;
  }
}

function lanzarFallaPasarela(falla: Parameters<typeof clasificarErrorPasarela>[0]): never {
  const clasificado = clasificarErrorPasarela(falla);
  throw new ErrorPasarela(clasificado.codigo, `${clasificado.mensaje} ${clasificado.consejo ?? ""}`.trim());
}

export interface TokensDeAceptacion {
  acceptanceToken: string;
  acceptanceUrl: string;
  personalDataToken: string;
  personalDataUrl: string;
}

/**
 * Los tokens caducan a la hora, así que se piden en el servidor justo antes de
 * cobrar. Al navegador solo se le devuelven los permalinks.
 */
export async function getAcceptanceTokens(): Promise<TokensDeAceptacion> {
  const { publica, base } = llaves();

  let respuesta: Response;
  try {
    respuesta = await fetch(`${base}/merchants/${publica}`, { cache: "no-store" });
  } catch (error) {
    console.error("No se pudo contactar a Wompi (merchants):", error);
    lanzarFallaPasarela({ redCaida: true });
  }

  const crudo = await respuesta.text();

  if (!respuesta.ok) {
    console.error("Wompi /merchants respondió", respuesta.status, crudo);
    lanzarFallaPasarela({ httpStatus: respuesta.status });
  }

  let cuerpo: {
    data?: {
      presigned_acceptance?: { acceptance_token?: string; permalink?: string };
      presigned_personal_data_auth?: {
        acceptance_token?: string;
        permalink?: string;
      };
    };
  };
  try {
    cuerpo = JSON.parse(crudo);
  } catch {
    console.error("Wompi /merchants no devolvió JSON válido:", crudo.slice(0, 500));
    lanzarFallaPasarela({ respuestaNoJson: true });
  }

  const aceptacion = cuerpo.data?.presigned_acceptance;
  const datos = cuerpo.data?.presigned_personal_data_auth;
  if (
    !aceptacion?.acceptance_token ||
    !aceptacion.permalink ||
    !datos?.acceptance_token ||
    !datos.permalink
  ) {
    console.error("Wompi /merchants sin tokens de aceptación", cuerpo);
    throw new Error("Wompi no devolvió los tokens de aceptación.");
  }

  return {
    acceptanceToken: aceptacion.acceptance_token,
    acceptanceUrl: aceptacion.permalink,
    personalDataToken: datos.acceptance_token,
    personalDataUrl: datos.permalink,
  };
}

export type MetodoWompi =
  | {
      type: "CARD";
      token: string;
      installments: number;
    }
  | {
      type: "NEQUI";
      phone_number: string;
    };

export interface TransaccionCreada {
  id: string;
  status: string;
  /**
   * Wompi explica aquí por qué una transacción quedó en ERROR o DECLINED ("La
   * tarjeta usada no es admitida para el ambiente Sandbox", "Fondos insuficientes").
   * Se arrastra hasta la pantalla del comprador: sin él, un ERROR no se puede
   * diagnosticar sin entrar al panel.
   */
  statusMessage: string | null;
}

export async function createTransaction(entrada: {
  reference: string;
  amountInCents: number;
  currency: string;
  customerEmail: string;
  fullName: string;
  signature: string;
  acceptanceToken: string;
  personalDataToken: string;
  paymentMethod: MetodoWompi;
}): Promise<TransaccionCreada> {
  const { privada, base } = llaves();

  let respuesta: Response;
  try {
    respuesta = await fetch(`${base}/transactions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${privada}`,
      },
      cache: "no-store",
      body: JSON.stringify({
        amount_in_cents: entrada.amountInCents,
        currency: entrada.currency,
        customer_email: entrada.customerEmail,
        reference: entrada.reference,
        signature: entrada.signature,
        acceptance_token: entrada.acceptanceToken,
        accept_personal_auth: entrada.personalDataToken,
        payment_method: entrada.paymentMethod,
        customer_data: { full_name: entrada.fullName },
      }),
    });
  } catch (error) {
    console.error("No se pudo contactar a Wompi (transactions):", error);
    lanzarFallaPasarela({ redCaida: true });
  }

  const crudo = await respuesta.text();
  let cuerpo: {
    data?: { id?: string; status?: string; status_message?: string | null };
    error?: { type?: string } & Record<string, unknown>;
  };
  try {
    cuerpo = JSON.parse(crudo);
  } catch {
    console.error(`Wompi /transactions no devolvió JSON válido (status ${respuesta.status}):`, crudo.slice(0, 500));
    lanzarFallaPasarela({ httpStatus: respuesta.status, respuestaNoJson: true });
  }

  if (!respuesta.ok || !cuerpo.data?.id || !cuerpo.data.status) {
    console.error(
      "Wompi /transactions respondió",
      respuesta.status,
      JSON.stringify(cuerpo),
    );

    // Un mensaje de validación de Wompi (token vencido, firma inválida...) se
    // conserva tal cual: es información concreta sobre lo que falló en la
    // solicitud. Si no hay uno, la falla es de la pasarela —bloqueo de
    // seguridad, sobrecarga, configuración— y se clasifica por el status HTTP.
    const hojas = mensajesDeError(cuerpo);
    if (hojas.length > 0) {
      throw new ErrorDeWompi(hojas);
    }

    lanzarFallaPasarela({ httpStatus: respuesta.status, wompiErrorType: cuerpo.error?.type ?? null });
  }

  return {
    id: cuerpo.data.id,
    status: cuerpo.data.status,
    statusMessage: cuerpo.data.status_message ?? null,
  };
}

export async function getTransaction(id: string): Promise<TransaccionCreada> {
  const { privada, base } = llaves();

  let respuesta: Response;
  try {
    respuesta = await fetch(`${base}/transactions/${id}`, {
      headers: { Authorization: `Bearer ${privada}` },
      cache: "no-store",
    });
  } catch (error) {
    console.error("No se pudo contactar a Wompi (consulta de transacción):", error);
    throw new Error("No se pudo consultar el estado de la transacción.");
  }

  const crudo = await respuesta.text();
  let cuerpo: { data?: { id?: string; status?: string; status_message?: string | null } };
  try {
    cuerpo = JSON.parse(crudo);
  } catch {
    console.error(`Wompi /transactions/{id} no devolvió JSON válido:`, crudo.slice(0, 500));
    throw new Error("No se pudo consultar el estado de la transacción.");
  }

  if (!respuesta.ok || !cuerpo.data?.status) {
    console.error("Wompi /transactions/{id} respondió", respuesta.status, cuerpo);
    throw new Error("No se pudo consultar el estado de la transacción.");
  }
  return {
    id: cuerpo.data.id ?? id,
    status: cuerpo.data.status,
    statusMessage: cuerpo.data.status_message ?? null,
  };
}

export class ErrorDeWompi extends Error {
  readonly mensajes: string[];
  constructor(mensajes: string[]) {
    super(mensajes.join(" "));
    this.name = "ErrorDeWompi";
    this.mensajes = mensajes;
  }
}

/**
 * Los errores de validación llegan anidados con profundidad variable
 * ({ payment_method: { messages: { token: [...] } } }), así que se recorre el
 * árbol y se recogen solo los textos hoja.
 */
export function mensajesDeError(valor: unknown, profundidad = 0): string[] {
  if (profundidad > 6) return [];
  if (typeof valor === "string") return valor.trim() === "" ? [] : [valor];
  if (Array.isArray(valor)) {
    return valor.flatMap((item) => mensajesDeError(item, profundidad + 1));
  }
  if (typeof valor === "object" && valor !== null) {
    return Object.values(valor as Record<string, unknown>).flatMap((item) =>
      mensajesDeError(item, profundidad + 1),
    );
  }
  return [];
}
