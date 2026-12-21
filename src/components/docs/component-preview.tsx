import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { CodeBlock } from "./code-block";
import { CustomizableStage } from "./customize/customize-panel";
import { CustomizedCode, CustomizeProvider } from "./customize/customized-code";
import { FramedPreview } from "./framed-preview";
import { PreviewStage } from "./preview-stage";
import { RegistryExample } from "./registry-index";
import { getItemSource } from "./registry-source";

/**
 * A registry example: live on the Preview tab, its exact source on the Code tab. With a Customize
 * panel, the Code tab shows the source with the panel's choices written in.
 */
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
  const code = <CodeBlock code={file.code} lang="tsx" />;

  const tabs = (
    // clip, not hidden: hidden makes a scroll container, which scroll-driven examples would follow.
    <Tabs items={["Preview", "Code"]} className="overflow-clip">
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
        {controls ? <CustomizedCode source={file.code}>{code}</CustomizedCode> : code}
      </Tab>
    </Tabs>
  );

  // The panel's choices live above the tabs, so the Code tab writes them into the example.
  return controls ? <CustomizeProvider controls={controls}>{tabs}</CustomizeProvider> : tabs;
}
