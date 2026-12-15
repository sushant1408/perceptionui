import { Separator } from "@/registry/perception/ui/separator";

export default function SeparatorVertical() {
  return (
    <nav aria-label="Resources" className="flex h-5 items-center gap-4 text-sm">
      <a href="#" className="hover:text-foreground">Blog</a>
      <Separator orientation="vertical" />
      <a href="#" className="hover:text-foreground">Docs</a>
      <Separator orientation="vertical" />
      <a href="#" className="hover:text-foreground">Source</a>
    </nav>
  );
}
