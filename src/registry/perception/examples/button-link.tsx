import { ArrowUpRight } from "lucide-react";
import { buttonVariants } from "@/registry/perception/ui/button";

export default function ButtonLink() {
  // A link styled as a button stays a real link: screen readers announce it as one, and
  // Cmd+click opens it in a new tab.
  return (
    <a
      href="https://base-ui.com/react/components/button"
      target="_blank"
      rel="noreferrer"
      className={buttonVariants({ variant: "outline", className: "pr-2.5" })}
    >
      Base UI&apos;s Button docs
      <ArrowUpRight aria-hidden />
    </a>
  );
}
