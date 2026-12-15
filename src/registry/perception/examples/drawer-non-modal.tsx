import { X } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Checkbox } from "@/registry/perception/ui/checkbox";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/perception/ui/drawer";
import { Field, FieldItem, FieldLabel } from "@/registry/perception/ui/field";

const filters = ["Shared with me", "Updated this week", "Has open comments", "Archived"];

export default function DrawerNonModal() {
  return (
    <Drawer modal={false} disablePointerDismissal swipeDirection="right">
      <DrawerTrigger render={<Button variant="outline" />}>Filters</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="pr-12">
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription>The page stays usable while this is open: scroll it, click it, type in it.</DrawerDescription>
        </DrawerHeader>
        <DrawerClose
          render={<Button variant="ghost" size="icon-sm" className="absolute top-3 right-3" aria-label="Close filters" />}
        >
          <X aria-hidden />
        </DrawerClose>
        <div className="flex flex-col gap-1 px-4">
          {filters.map((filter) => (
            <Field key={filter}>
              <FieldItem>
                <FieldLabel className="font-normal">
                  <Checkbox />
                  {filter}
                </FieldLabel>
              </FieldItem>
            </Field>
          ))}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
