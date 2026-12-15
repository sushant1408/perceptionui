const tags = ["Accordion", "Alert Dialog", "Avatar", "Badge", "Breadcrumb", "Button", "Card", "Checkbox", "Combobox", "Dialog", "Drawer"];

export default function ScrollFadeHorizontal() {
  return (
    // The fade masks its own element, border and focus ring included, so those live on a wrapper.
    <div className="w-80 max-w-full rounded-lg border outline-1 -outline-offset-1 outline-transparent transition-[outline-color,box-shadow] duration-150 ease-out has-[:focus-visible]:outline-ring has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring/20">
      <div tabIndex={0} role="region" aria-label="Components" className="scroll-fade-x overflow-x-auto p-3 outline-none">
        <div className="flex w-max gap-2">
          {tags.map((tag) => (
            <span key={tag} className="rounded-md bg-muted px-2.5 py-1 text-sm whitespace-nowrap">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
