import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import { ComponentPreview } from "@/components/docs/component-preview";
import { BaseUiLink } from "@/components/docs/base-ui-link";
import { ComponentCss } from "@/components/docs/component-css";
import { ComponentSource } from "@/components/docs/component-source";
import { InstallCommand } from "@/components/docs/install-command";
import { DocsTab, DocsTabs } from "@/components/docs/install-tabs";
import { FrameworkCards } from "@/components/docs/framework-cards";
import { PropsTable } from "@/components/docs/props-table";

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Tabs: DocsTabs,
    Tab: DocsTab,
    ComponentPreview,
    ComponentSource,
    ComponentCss,
    PropsTable,
    BaseUiLink,
    InstallCommand,
    FrameworkCards,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
