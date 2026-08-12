import { NextResponse } from "next/server";

import { getAcceptanceTokens } from "@/lib/wompi-api";

export const runtime = "nodejs";
// Sin esto, Next intenta prerenderizar la ruta en el build, cuando todavía no hay llaves.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const tokens = await getAcceptanceTokens();
    // Al navegador solo van los permalinks: los tokens se quedan en el servidor.
    return NextResponse.json({
      acceptanceUrl: tokens.acceptanceUrl,
      personalDataUrl: tokens.personalDataUrl,
    });
  } catch (error) {
    console.error("No se pudieron leer los contratos de Wompi", error);
    return NextResponse.json(
      { error: "No se pudieron cargar los contratos de Wompi." },
      { status: 502 },
    );
  }
}
