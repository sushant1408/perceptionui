import type { NextRequest } from "next/server";
import { renderGradientCard } from "@/components/og/gradient-card";
import { decodeGradient } from "@/lib/gradient/model";

/** The share image of the gradient in `g`. */
export async function GET(request: NextRequest) {
  const gradient = decodeGradient(request.nextUrl.searchParams.get("g"));
  if (!gradient) return new Response("Not a gradient", { status: 400 });
  return renderGradientCard(gradient);
}
