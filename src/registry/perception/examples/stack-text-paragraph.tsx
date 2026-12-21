import { StackText } from "@/registry/perception/ui/stack-text";

export default function StackTextParagraph() {
  return (
    <StackText as="p" className="max-w-sm text-center text-lg text-muted-foreground">
      Every interaction builds on the last one. Every scroll and every page has something to say, so a landing page can tell the story of its product.
    </StackText>
  );
}
