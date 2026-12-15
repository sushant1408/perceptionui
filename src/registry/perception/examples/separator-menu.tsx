import { Separator } from "@/registry/perception/ui/separator";

const items = [
  { title: "Settings", description: "Manage preferences" },
  { title: "Account", description: "Profile and security" },
  { title: "Help", description: "Guides and support" },
];

export default function SeparatorMenu() {
  return (
    <div className="flex items-stretch gap-4 text-sm">
      {items.map((item, index) => (
        <div key={item.title} className={index === 2 ? "hidden items-stretch gap-4 md:flex" : "flex items-stretch gap-4"}>
          {index > 0 && <Separator orientation="vertical" />}
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{item.title}</span>
            <span className="text-[13px] text-muted-foreground">{item.description}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
