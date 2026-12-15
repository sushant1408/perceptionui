"use client";

import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import {
  createContext,
  Fragment,
  lazy,
  Suspense,
  use,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { applyControls } from "./code";
import { loadPanel, warmPanelsOnServer } from "./controls-index";
import { defaults } from "./defaults";
import type { ControlsDef, ControlValues } from "./types";

type SharedChoices = {
  def: ControlsDef;
  values: ControlValues;
  setValues: Dispatch<SetStateAction<ControlValues>>;
};

const SharedChoicesContext = createContext<SharedChoices | null>(null);

/**
 * Holds a Customize panel's choices above the Preview and Code tabs, so the Code tab shows what the
 * panel set and switching tabs keeps it. No Suspense boundary, like the stage: the server renders
 * it straight into the HTML.
 */
export function CustomizeProvider({ controls, children }: { controls: string; children: ReactNode }) {
  warmPanelsOnServer();
  return <CustomizeRoot def={use(loadPanel(controls))}>{children}</CustomizeRoot>;
}

/** The same, for a panel already loaded. */
export function CustomizeRoot({ def, children }: { def: ControlsDef; children: ReactNode }) {
  const [values, setValues] = useState(() => defaults(def));
  return <SharedChoicesContext value={{ def, values, setValues }}>{children}</SharedChoicesContext>;
}

/** The choices shared by the panel for `def`, or null when it keeps its own. */
export function useSharedChoices(def: ControlsDef) {
  const shared = useContext(SharedChoicesContext);
  return shared?.def === def ? shared : null;
}

// The highlighter is loaded only once a choice changes the code.
const DynamicCodeBlock = lazy(() =>
  import("fumadocs-ui/components/dynamic-codeblock").then((m) => ({ default: m.DynamicCodeBlock })),
);

/**
 * The Code tab of a customizable example. At defaults it shows `children`, the code highlighted at
 * build time; once a choice changes the code, it shows the example with that choice written in.
 */
export function CustomizedCode({ source, children }: { source: string; children: ReactNode }) {
  const shared = useContext(SharedChoicesContext);
  const code = shared ? applyControls(source, shared.def, shared.values) : source;
  if (code === source) return children;
  return (
    <Suspense fallback={<PlainCode code={code} />}>
      <DynamicCodeBlock lang="tsx" code={code} />
    </Suspense>
  );
}

/** The code unhighlighted, in the same lines as a highlighted block, while the highlighter loads. */
function PlainCode({ code }: { code: string }) {
  return (
    <CodeBlock className="my-0">
      <Pre>
        <code>
          {code.split("\n").map((line, index) => (
            <Fragment key={index}>
              {index > 0 && "\n"}
              <span className="line">{line}</span>
            </Fragment>
          ))}
        </code>
      </Pre>
    </CodeBlock>
  );
}
