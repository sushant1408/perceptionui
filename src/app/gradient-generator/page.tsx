import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { GradientGenerator, GradientGeneratorFallback } from "@/components/gradient/gradient-generator";
import { Explore } from "@/components/site/explore";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { decodeGradient, DEFAULT_GRADIENT, encodeGradient } from "@/lib/gradient/model";
import { shareMetadata } from "@/lib/share";

const path = "/gradient-generator";
const title = "Gradient generator";
const description = "Design a gradient background by dragging colors where you want them. See it behind a real hero in light and dark, then copy it as React or CSS, or save an image.";

/** A shared link's picture is the gradient in it. */
export async function generateMetadata({ searchParams }: PageProps<"/gradient-generator">): Promise<Metadata> {
  const { g } = await searchParams;
  const gradient = decodeGradient(typeof g === "string" ? g : null) ?? DEFAULT_GRADIENT;
  return { title, description, ...shareMetadata({ path, title, description, image: `/og/gradient?g=${encodeGradient(gradient)}` }) };
}

/** Says that the page means to finish at request time, which its share image needs. */
async function AtRequest() {
  await connection();
  return null;
}

export default function GradientGeneratorPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 pt-6 pb-24 sm:px-6 sm:pt-10">
        <div className="flex max-w-3xl flex-col gap-3">
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-5xl">{title}</h1>
          <p className="max-w-[65ch] text-lg text-pretty text-muted-foreground">Drag the colors where you want them, then take the result as React, CSS, an image or a link.</p>
        </div>
        <Suspense fallback={<GradientGeneratorFallback />}>
          <GradientGenerator />
        </Suspense>
        <div className="pt-12">
          <Explore current={path} />
        </div>
      </main>
      <SiteFooter />
      <Suspense fallback={null}>
        <AtRequest />
      </Suspense>
    </div>
  );
}
