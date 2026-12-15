import { Circle, CircleCheck, CircleHelp } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/registry/perception/ui/navigation-menu";

const components = [
  { title: "Alert Dialog", description: "Asks before something that can't be undone." },
  { title: "Hover Card", description: "A preview of where a link leads, on hover or focus." },
  { title: "Progress", description: "How far a task has come, as a bar or a ring." },
  { title: "Scroll Area", description: "A scrolling box whose edges fade where there's more." },
  { title: "Tabs", description: "Views of one thing, one at a time." },
  { title: "Perception Design System: Tokens, Components and Docs", description: "Everything the library is built from, in one place." },
];

export default function NavigationMenuDemo() {
  return (
    <NavigationMenu>
      <NavigationMenuList className="flex-wrap justify-center">
        <NavigationMenuItem>
          <NavigationMenuTrigger>Getting started</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid gap-1 min-[500px]:w-[min(520px,calc(100vw-1.5rem))] min-[500px]:grid-cols-[0.75fr_1fr]">
              <li className="row-span-3">
                <NavigationMenuLink href="#" className="h-full justify-end bg-muted p-4 hover:bg-muted/70">
                  <span className="text-base font-medium">PerceptionUI</span>
                  <span className="text-pretty text-muted-foreground">
                    Components built on Base UI and Tailwind CSS, made to be noticed.
                  </span>
                </NavigationMenuLink>
              </li>
              <PanelLink title="Introduction">What the library is and how it&apos;s put together.</PanelLink>
              <PanelLink title="Installation">Set up a project and add your first component.</PanelLink>
              <PanelLink title="Theming">Colors, radius and motion as CSS variables.</PanelLink>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Components</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid gap-1 min-[500px]:w-[min(520px,calc(100vw-1.5rem))] grid-cols-2 max-[500px]:grid-cols-1">
              {components.map((component) => (
                <PanelLink key={component.title} title={component.title}>
                  {component.description}
                </PanelLink>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#" className={navigationMenuTriggerStyle()}>
            Docs
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Simple</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid min-[500px]:w-48">
              <li>
                <NavigationMenuLink href="#">Components</NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#">Documentation</NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#">Blocks</NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>With icon</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid min-[500px]:w-48">
              <li>
                <NavigationMenuLink href="#" className="flex-row items-center gap-2">
                  <CircleHelp aria-hidden className="text-muted-foreground" />
                  Backlog
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#" className="flex-row items-center gap-2">
                  <Circle aria-hidden className="text-muted-foreground" />
                  To do
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink href="#" className="flex-row items-center gap-2">
                  <CircleCheck aria-hidden className="text-muted-foreground" />
                  Done
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

function PanelLink({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <li>
      <NavigationMenuLink href="#">
        <span className="font-medium text-pretty">{title}</span>
        <span className="line-clamp-2 text-muted-foreground">{children}</span>
      </NavigationMenuLink>
    </li>
  );
}
