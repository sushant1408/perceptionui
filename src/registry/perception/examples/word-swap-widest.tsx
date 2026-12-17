import { WordSwap } from "@/registry/perception/ui/word-swap";

export default function WordSwapWidest() {
  return (
    <p className="max-w-md text-center text-lg text-muted-foreground">
      Ship <WordSwap width="widest" words={["dialogs", "menus", "toasts", "carousels"]} className="font-medium text-foreground" /> that people
      remember.
    </p>
  );
}
