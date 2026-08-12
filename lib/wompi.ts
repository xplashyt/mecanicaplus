import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Firma de integridad: sha256(referencia + montoEnCentavos + moneda + secreto).
 * Verificar el orden exacto contra la documentación vigente de Wompi antes de
 * pasar a producción: si cambia, la transacción se rechaza sin explicación clara.
 */
export function integritySignature(
  reference: string,
  amountInCents: number,
  currency: string,
  integritySecret: string,
): string {
  return createHash("sha256")
    .update(`${reference}${amountInCents}${currency}${integritySecret}`)
    .digest("hex");
}

export interface WompiEvent {
  event?: string;
  data?: {
    transaction?: {
      id?: string;
      status?: string;
      reference?: string;
      amount_in_cents?: number;
      currency?: string;
      customer_email?: string;
      payment_method_type?: string;
    };
  };
  signature?: {
    properties?: string[];
    checksum?: string;
  };
  timestamp?: number;
}

function leerRuta(objeto: unknown, ruta: string): string {
  let actual: unknown = objeto;
  for (const llave of ruta.split(".")) {
    if (typeof actual !== "object" || actual === null) return "";
    actual = (actual as Record<string, unknown>)[llave];
  }
  return actual === undefined || actual === null ? "" : String(actual);
}

/**
 * Checksum del evento: sha256(valores de signature.properties concatenados +
 * timestamp + secreto de eventos). Las rutas de `properties` apuntan dentro de
 * `data`, por eso se leen desde ahí.
 */
export function verifyEventSignature(
  event: WompiEvent,
  eventsSecret: string,
): boolean {
  const propiedades = event.signature?.properties;
  const checksum = event.signature?.checksum;
  if (!Array.isArray(propiedades) || typeof checksum !== "string") return false;
  if (event.timestamp === undefined || event.timestamp === null) return false;

  const concatenado =
    propiedades.map((ruta) => leerRuta(event.data, ruta)).join("") +
    String(event.timestamp) +
    eventsSecret;

  const calculado = createHash("sha256").update(concatenado).digest("hex");

  const a = Buffer.from(calculado, "utf8");
  const b = Buffer.from(checksum.toLowerCase(), "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
