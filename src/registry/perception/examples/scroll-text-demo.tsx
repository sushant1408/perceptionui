import { ScrollText } from "@/registry/perception/ui/scroll-text";

export default function ScrollTextDemo() {
  return (
    <ScrollText className="max-w-xl text-2xl font-medium tracking-[-0.02em] text-balance">
      Every detail matters, so each component here was built, tuned and rebuilt until it felt right. The motion follows your scroll, word by word,
      and stops the moment you do. Scroll back up and it reads itself backwards.
    </ScrollText>
  );
}
