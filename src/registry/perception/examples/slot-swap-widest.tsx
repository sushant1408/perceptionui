import { SlotSwap } from "@/registry/perception/ui/slot-swap";

export default function SlotSwapWidest() {
  return (
    <p className="max-w-md text-center text-lg text-muted-foreground">
      Ship <SlotSwap width="widest" words={["dialogs", "menus", "toasts", "carousels"]} className="font-medium text-foreground" /> that people
      remember.
    </p>
  );
}
