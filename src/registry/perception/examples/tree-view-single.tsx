"use client";

import { Bell, Blocks, CircleHelp, CreditCard, Shield, User, Users, Wrench } from "lucide-react";
import { useState } from "react";
import { Tree, TreeItem } from "@/registry/perception/ui/tree-view";

const labels: Record<string, string> = {
  profile: "Profile",
  security: "Security",
  notifications: "Notifications",
  members: "Members",
  billing: "Billing",
  integrations: "Integrations",
  help: "Help",
};

export default function TreeViewSingle() {
  const [selected, setSelected] = useState<string | null>("security");
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Tree
        aria-label="Settings"
        selectionMode="single"
        value={selected}
        onValueChange={setSelected}
        defaultExpanded={["account", "workspace"]}
      >
        <TreeItem value="account" label="Account" icon={<User />}>
          <TreeItem value="profile" label="Profile" />
          <TreeItem value="security" label="Security" icon={<Shield />} />
          <TreeItem value="notifications" label="Notifications" icon={<Bell />} />
        </TreeItem>
        <TreeItem value="workspace" label="Workspace" icon={<Wrench />}>
          <TreeItem value="members" label="Members" icon={<Users />} />
          <TreeItem value="billing" label="Billing" icon={<CreditCard />} />
          <TreeItem value="integrations" label="Integrations" icon={<Blocks />} />
        </TreeItem>
        <TreeItem value="help" label="Help" icon={<CircleHelp />} />
      </Tree>
      <p className="text-sm text-muted-foreground">
        Selected: <span className="text-foreground">{selected ? (labels[selected] ?? selected) : "nothing"}</span>
      </p>
    </div>
  );
}
