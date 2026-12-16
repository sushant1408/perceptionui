import { cacheLife } from "next/cache";
import { llmsFull, textResponse } from "@/lib/llms";

// Every docs page in full, for AI tools to read in one request. Built once at build time.
async function build() {
  "use cache";
  cacheLife("max");
  return llmsFull();
}

export async function GET() {
  return textResponse(await build());
}
