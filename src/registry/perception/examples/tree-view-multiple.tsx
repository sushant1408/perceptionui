"use client";

import { useState } from "react";
import { Tree, TreeItem } from "@/registry/perception/ui/tree-view";

const permissions = ["docs.read", "docs.comment", "docs.edit", "billing.view", "billing.change", "members.invite", "members.remove"];

export default function TreeViewMultiple() {
  const [checked, setChecked] = useState<string[]>(["docs", "docs.read", "docs.comment", "docs.edit", "billing.view"]);
  const count = checked.filter((value) => permissions.includes(value)).length;
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <Tree
        aria-label="Permissions"
        selectionMode="multiple"
        value={checked}
        onValueChange={setChecked}
        defaultExpanded={["docs", "billing", "members"]}
        lines={false}
      >
        <TreeItem value="docs" label="Documents">
          <TreeItem value="docs.read" label="Read" />
          <TreeItem value="docs.comment" label="Comment" />
          <TreeItem value="docs.edit" label="Edit" />
        </TreeItem>
        <TreeItem value="billing" label="Billing">
          <TreeItem value="billing.view" label="View invoices" />
          <TreeItem value="billing.change" label="Change plan" />
        </TreeItem>
        <TreeItem value="members" label="Members">
          <TreeItem value="members.invite" label="Invite people" />
          <TreeItem value="members.remove" label="Remove people" />
        </TreeItem>
      </Tree>
      <p className="text-sm text-muted-foreground tabular-nums">
        {count} of {permissions.length} permissions
      </p>
    </div>
  );
}
