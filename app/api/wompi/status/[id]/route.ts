import { NextResponse } from "next/server";

import { getTransaction } from "@/lib/wompi-api";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const id = params.id;
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(id)) {
    return NextResponse.json({ error: "Id inválido." }, { status: 400 });
  }

  try {
    const transaccion = await getTransaction(id);
    return NextResponse.json({ id: transaccion.id, status: transaccion.status });
  } catch (error) {
    console.error("Fallo consultando el estado", error);
    return NextResponse.json(
      { error: "No se pudo consultar el estado." },
      { status: 502 },
    );
  }
}
