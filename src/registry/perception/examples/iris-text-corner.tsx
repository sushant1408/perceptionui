import { IrisText } from "@/registry/perception/ui/iris-text";

export default function IrisTextCorner() {
  return (
    <IrisText as="h2" className="max-w-xl text-center text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl" origin="bottom-left">
      Components that refuse to be boring.
    </IrisText>
  );
}
