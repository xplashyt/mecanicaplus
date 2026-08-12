/**
 * Este módulo lo importan el servidor y el navegador, por eso está separado de
 * `wompi.ts`: ahí vive node:crypto y no puede entrar al bundle del cliente.
 */
export function wompiBaseUrl(publicKey: string): string {
  return publicKey.startsWith("pub_test_")
    ? "https://sandbox.wompi.co/v1"
    : "https://production.wompi.co/v1";
}

export function requirePublicKey(): string {
  const key = process.env.NEXT_PUBLIC_WOMPI_PUBLIC_KEY;
  if (!key) {
    throw new Error(
      "Falta NEXT_PUBLIC_WOMPI_PUBLIC_KEY. Copia las llaves del panel de Wompi en .env.local y reinicia el servidor.",
    );
  }
  return key;
}
