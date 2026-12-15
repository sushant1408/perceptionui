import { CodeBlockTabs } from "@/registry/perception/ui/code-block";

const files = [
  {
    label: "page.tsx",
    lang: "tsx",
    code: `export default function Page() {
  return <h1 className="text-2xl font-semibold">Hello, world</h1>;
}`,
  },
  {
    label: "layout.tsx",
    lang: "tsx",
    code: `import "./globals.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}`,
  },
  {
    label: "globals.css",
    lang: "css",
    code: `@import "tailwindcss";

body {
  font-family: system-ui, sans-serif;
}`,
  },
];

export default function CodeBlockTabsExample() {
  return <CodeBlockTabs items={files} className="w-full max-w-xl" />;
}
