import { requirePublicKey, wompiBaseUrl } from "./wompi-env";
import { clasificarErrorPasarela } from "./payment-errors";

/**
 * NAVEGADOR únicamente. La tarjeta se tokeniza contra Wompi desde aquí: el número
 * y el CVC nunca pasan por nuestro servidor ni por nuestros logs, y eso es lo que
 * nos deja fuera del alcance pesado de PCI DSS. No mover esta llamada al backend.
 */
export async function tokenizeCard(entrada: {
  numero: string;
  cvc: string;
  expiracion: string;
  titular: string;
}): Promise<string> {
  const publica = requirePublicKey();
  const base = wompiBaseUrl(publica);
  const [mes, anio] = entrada.expiracion.split("/");

  let respuesta: Response;
  try {
    respuesta = await fetch(`${base}/tokens/cards`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${publica}`,
      },
      body: JSON.stringify({
        number: soloDigitos(entrada.numero),
        cvc: soloDigitos(entrada.cvc),
        exp_month: (mes ?? "").padStart(2, "0"),
        exp_year: (anio ?? "").slice(-2),
        card_holder: entrada.titular.trim(),
      }),
    });
  } catch (error) {
    console.error("No se pudo contactar a Wompi (tokenización):", error);
    const clasificado = clasificarErrorPasarela({ redCaida: true });
    throw new Error(`${clasificado.mensaje} ${clasificado.consejo ?? ""}`.trim());
  }

  const crudo = await respuesta.text();
  let cuerpo: {
    status?: string;
    data?: { id?: string };
    error?: { type?: string } & Record<string, unknown>;
  };
  try {
    cuerpo = JSON.parse(crudo);
  } catch {
    console.error(`Tokenización no devolvió JSON válido (status ${respuesta.status}):`, crudo.slice(0, 500));
    const clasificado = clasificarErrorPasarela({ httpStatus: respuesta.status, respuestaNoJson: true });
    throw new Error(`${clasificado.mensaje} ${clasificado.consejo ?? ""}`.trim());
  }

  if (!respuesta.ok || !cuerpo.data?.id) {
    console.error("Tokenización rechazada", JSON.stringify(cuerpo));
    // Si Wompi contestó con la forma de un rechazo de tarjeta (no de un
    // bloqueo de la pasarela), el mensaje de siempre sigue siendo el más
    // claro: viene de examinar los datos que se enviaron.
    if (respuesta.status === 422 || respuesta.status === 400) {
      throw new Error(
        "La tarjeta no fue aceptada. Revisa el número, la fecha y el código de seguridad.",
      );
    }
    const clasificado = clasificarErrorPasarela({
      httpStatus: respuesta.status,
      wompiErrorType: cuerpo.error?.type ?? null,
    });
    throw new Error(`${clasificado.mensaje} ${clasificado.consejo ?? ""}`.trim());
  }

  return cuerpo.data.id;
}

export function soloDigitos(valor: string): string {
  return valor.replace(/\D+/g, "");
}

export function formatearTarjeta(valor: string): string {
  const digitos = soloDigitos(valor).slice(0, 19);
  const grupos = digitos.match(/.{1,4}/g);
  return grupos ? grupos.join(" ") : "";
}

export function formatearExpiracion(valor: string): string {
  const digitos = soloDigitos(valor).slice(0, 4);
  if (digitos.length <= 2) return digitos;
  return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
}

export function expiracionValida(valor: string): boolean {
  const coincidencia = /^(\d{2})\/(\d{2})$/.exec(valor);
  if (!coincidencia) return false;
  const mes = Number(coincidencia[1]);
  return mes >= 1 && mes <= 12;
}
