import { cacheLife } from "next/cache";
import { llmsIndex, textResponse } from "@/lib/llms";

// An index of the docs for AI tools: what the site is, then every page with its description. Built once at build time.
async function build() {
  "use cache";
  cacheLife("max");
  return llmsIndex();
}

export async function GET() {
  return textResponse(await build());
}
