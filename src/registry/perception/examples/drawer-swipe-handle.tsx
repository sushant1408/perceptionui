import { Button } from "@/registry/perception/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/perception/ui/drawer";

export default function DrawerSwipeHandleExample() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Open without a handle</DrawerTrigger>
      <DrawerContent showSwipeHandle={false}>
        <DrawerHeader>
          <DrawerTitle>No handle</DrawerTitle>
          <DrawerDescription>
            It still swipes away: drag down from anywhere outside the text, or press Escape.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
