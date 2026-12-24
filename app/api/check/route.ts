import { computeVerdict } from "@/lib/rules/verdict";
import type { Ingredient } from "@/lib/types";

export const maxDuration = 60;

const MAX_INGREDIENTS = 20;

/**
 * Validates the ingredients sent by the confirm step.
 * @param body The parsed request body.
 * @returns The ingredients and date, or null when the body is not usable.
 */
function readBody(body: unknown): { ingredients: Ingredient[]; madeOn?: string } | null {
  if (typeof body !== "object" || body === null) return null;
  const { ingredients, madeOn } = body as Record<string, unknown>;
  if (!Array.isArray(ingredients) || ingredients.length === 0 || ingredients.length > MAX_INGREDIENTS) return null;
  const clean: Ingredient[] = [];
  for (const item of ingredients) {
    if (typeof item !== "object" || item === null) return null;
    const { id, name } = item as Record<string, unknown>;
    if (typeof id !== "string" || id.length > 40 || typeof name !== "string") return null;
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 120) return null;
    clean.push({ id, name: trimmed });
  }
  return { ingredients: clean, ...(typeof madeOn === "string" && madeOn.length <= 160 ? { madeOn } : {}) };
}

/**
 * Gives the verdict for the ingredients the user confirmed.
 * @param request A JSON request with `ingredients` and an optional `madeOn`.
 * @returns The verdict, or a 400 when the request is not usable.
 */
export async function POST(request: Request): Promise<Response> {
  const input = readBody(await request.json().catch(() => null));
  if (!input) return Response.json({ error: "invalid_request" }, { status: 400 });
  return Response.json(computeVerdict(input.ingredients, input.madeOn, new Date()), { headers: { "Cache-Control": "no-store" } });
}
