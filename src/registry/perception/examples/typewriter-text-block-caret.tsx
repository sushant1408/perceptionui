import { TypewriterText } from "@/registry/perception/ui/typewriter-text";

export default function TypewriterTextBlockCaret() {
  return (
    <TypewriterText as="h2" className="max-w-xl text-center text-2xl font-mono font-semibold tracking-[-0.03em] text-balance sm:text-3xl" caret="block">
      npx shadcn add typewriter-text
    </TypewriterText>
  );
}
