import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { CodeBlock } from "./code-block";
import { CustomizableStage } from "./customize/customize-panel";
import { FramedPreview } from "./framed-preview";
import { PreviewStage } from "./preview-stage";
import { RegistryExample } from "./registry-index";
import { getItemSource } from "./registry-source";

/** A registry example: live on the Preview tab, its exact source on the Code tab. */
export async function ComponentPreview({
  name,
  replay = false,
  controls,
  framed = false,
}: {
  name: string;
  /** Show a Replay button that remounts the example and presses its first button. For entrances only. */
  replay?: boolean;
  /** Name of a Customize panel; the Preview tab then renders its playground beside the controls. */
  controls?: string;
  /** Run the example as its own page in a frame. For page-sized examples; list it in framedExamples. */
  framed?: boolean;
}) {
  const [file] = await getItemSource(name);

  return (
    <Tabs items={["Preview", "Code"]}>
      <Tab value="Preview" className="p-0">
        {framed ? (
          <FramedPreview name={name} />
        ) : controls ? (
          <CustomizableStage controls={controls} replay={replay} />
        ) : (
          <PreviewStage replay={replay}>
            <RegistryExample name={name} />
          </PreviewStage>
        )}
      </Tab>
      <Tab value="Code">
        <CodeBlock code={file.code} lang="tsx" />
      </Tab>
    </Tabs>
  );
}
