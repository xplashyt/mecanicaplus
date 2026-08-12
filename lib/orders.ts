import { findPlan, type Plan } from "./plans";

export const PREFIJO_REFERENCIA = "mpv";

/**
 * La referencia es `<idPlan>-<timestamp>` y el id del plan ya empieza por el prefijo
 * del proyecto ("mpv-inicio"), así que el prefijo no se repite.
 */
export function buildReference(planId: string, timestamp: number): string {
  return `${planId}-${timestamp}`;
}

export interface ReferenciaParseada {
  prefijo: string;
  planId: string;
  timestamp: number;
  plan: Plan;
}

/**
 * Se parsea DESDE LA DERECHA porque el id del plan contiene guiones ("mpv-inicio"):
 * partir por el primer separador dejaría el id mocho.
 */
export function parseReference(reference: string): ReferenciaParseada | null {
  const partes = reference.trim().split("-");
  if (partes.length < 3) return null;

  const ultimo = partes[partes.length - 1];
  if (!/^\d+$/.test(ultimo)) return null;

  const prefijo = partes[0];
  if (prefijo !== PREFIJO_REFERENCIA) return null;

  const planId = partes.slice(0, partes.length - 1).join("-");
  const plan = findPlan(planId);
  if (!plan) return null;

  return { prefijo, planId, timestamp: Number(ultimo), plan };
}
