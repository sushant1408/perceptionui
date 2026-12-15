import { Button } from "@/registry/perception/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/perception/ui/sheet";

const notifications = [
  { who: "Priya Raman", what: "commented on Select: \"The empty state should say what to search for.\"" },
  { who: "Ana Lima", what: "published Dialog 1.4.0" },
  { who: "Marcus Thorne-Okonkwo", what: "shared \"Perception Design System: Tokens, Components and Docs\" with you" },
];

export default function SheetFloating() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Notifications</SheetTrigger>
      <SheetContent variant="floating">
        <SheetHeader>
          <SheetTitle>Notifications</SheetTitle>
          <SheetDescription>3 new since you last looked.</SheetDescription>
        </SheetHeader>
        <ul className="flex flex-col px-6 text-sm">
          {notifications.map((item) => (
            <li key={item.what} className="border-b py-2.5 last:border-b-0">
              <span className="font-medium">{item.who}</span> {item.what}
            </li>
          ))}
        </ul>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>Mark all as read</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
