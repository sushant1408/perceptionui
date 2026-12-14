"use client";

import { AtSign, Bell, MessageSquare } from "lucide-react";
import { useState } from "react";
import { Button } from "@/registry/perception/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/registry/perception/ui/dropdown-menu";

export default function DropdownMenuCheckboxesIcons() {
  const [notify, setNotify] = useState({ mentions: true, replies: true, digest: false });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Notifications</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuGroup>
          <DropdownMenuLabel inset>Notify me about</DropdownMenuLabel>
          <DropdownMenuCheckboxItem
            checked={notify.mentions}
            onCheckedChange={(mentions) => setNotify({ ...notify, mentions })}
          >
            <AtSign aria-hidden />
            Mentions
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={notify.replies}
            onCheckedChange={(replies) => setNotify({ ...notify, replies })}
          >
            <MessageSquare aria-hidden />
            Replies
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem
            checked={notify.digest}
            onCheckedChange={(digest) => setNotify({ ...notify, digest })}
          >
            <Bell aria-hidden />
            Weekly digest
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
