import { FlashlightText } from "@/registry/perception/ui/flashlight-text";

export default function FlashlightTextHard() {
  return (
    <FlashlightText as="h2" softness={0} radius={80} className="text-center text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
      Refuse to be boring.
    </FlashlightText>
  );
}
