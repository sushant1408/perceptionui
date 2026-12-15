const tags = ["Accordion", "Alert Dialog", "Avatar", "Badge", "Breadcrumb", "Button", "Card", "Checkbox", "Combobox", "Dialog", "Drawer"];

export default function ScrollFadeHorizontal() {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Components"
      className="scroll-fade-x w-80 max-w-full overflow-x-auto rounded-lg border p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring/20"
    >
      <div className="flex w-max gap-2">
        {tags.map((tag) => (
          <span key={tag} className="rounded-md bg-muted px-2.5 py-1 text-sm whitespace-nowrap">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
