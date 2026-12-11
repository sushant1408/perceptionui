import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { CodeBlock } from "./code-block";
import { PreviewStage } from "./preview-stage";
import { registryIndex } from "./registry-index";
import { getItemSource } from "./registry-source";

/** A registry example: live on the Preview tab, its exact source on the Code tab. */
export async function ComponentPreview({ name, replay = true }: { name: string; replay?: boolean }) {
  const Example = registryIndex[name];
  if (!Example) throw new Error(`No example named "${name}" in the registry index.`);
  const [file] = await getItemSource(name);

  return (
    <Tabs items={["Preview", "Code"]}>
      <Tab value="Preview">
        <PreviewStage replay={replay}>
          <Example />
        </PreviewStage>
      </Tab>
      <Tab value="Code">
        <CodeBlock code={file.code} lang="tsx" />
      </Tab>
    </Tabs>
  );
}
