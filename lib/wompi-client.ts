import { requirePublicKey, wompiBaseUrl } from "./wompi-env";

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

  const respuesta = await fetch(`${base}/tokens/cards`, {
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

  const cuerpo = (await respuesta.json()) as {
    status?: string;
    data?: { id?: string };
    error?: unknown;
  };

  if (!respuesta.ok || !cuerpo.data?.id) {
    console.error("Tokenización rechazada", JSON.stringify(cuerpo));
    throw new Error(
      "La tarjeta no fue aceptada. Revisa el número, la fecha y el código de seguridad.",
    );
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
