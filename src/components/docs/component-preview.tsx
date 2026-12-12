import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { CodeBlock } from "./code-block";
import { CustomizableStage } from "./customize/customize-panel";
import { PreviewStage } from "./preview-stage";
import { registryIndex } from "./registry-index";
import { getItemSource } from "./registry-source";

/** A registry example: live on the Preview tab, its exact source on the Code tab. */
export async function ComponentPreview({
  name,
  replay = false,
  controls,
}: {
  name: string;
  /** Show a Replay button that remounts the example and presses its first button. For entrances only. */
  replay?: boolean;
  /** Name of a Customize panel; the Preview tab then renders its playground beside the controls. */
  controls?: string;
}) {
  const Example = registryIndex[name];
  if (!Example) throw new Error(`No example named "${name}" in the registry index.`);
  const [file] = await getItemSource(name);

  return (
    <Tabs items={["Preview", "Code"]}>
      <Tab value="Preview" className="p-0">
        {controls ? (
          <CustomizableStage controls={controls} replay={replay} />
        ) : (
          <PreviewStage replay={replay}>
            <Example />
          </PreviewStage>
        )}
      </Tab>
      <Tab value="Code">
        <CodeBlock code={file.code} lang="tsx" />
      </Tab>
    </Tabs>
  );
}
