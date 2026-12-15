// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, test } from "vitest";
import { Tabs, TabsContent, TabsLabel, TabsList, TabsTrigger } from "./tabs";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  document.body.innerHTML = "";
});

async function mount() {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <Tabs defaultValue="account">
        <TabsList>
          <TabsTrigger value="account">Account</TabsTrigger>
          <TabsTrigger value="team" disabled>
            Team
          </TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>
        <TabsContent value="account">Account panel</TabsContent>
        <TabsContent value="team">Team panel</TabsContent>
        <TabsContent value="password">Password panel</TabsContent>
        <TabsContent value="billing">Billing panel</TabsContent>
      </Tabs>,
    ),
  );
  const tabs = [...host.querySelectorAll<HTMLElement>('[role="tab"]')];
  const selected = () => tabs.find((t) => t.getAttribute("aria-selected") === "true")?.textContent;
  const key = async (k: string) =>
    act(async () => {
      document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
    });
  return { host, tabs, selected, key };
}

test("arrow keys, Home and End move between tabs and select them; a disabled tab is reachable but never selected", async () => {
  const { tabs, selected, key } = await mount();
  await act(async () => tabs[0].focus());
  await key("ArrowRight");
  expect(document.activeElement?.textContent).toBe("Team");
  expect(document.activeElement?.getAttribute("aria-disabled")).toBe("true");
  expect(selected()).toBe("Account");
  await key("ArrowRight");
  expect(selected()).toBe("Password");
  await key("End");
  expect(selected()).toBe("Billing");
  await key("Home");
  expect(selected()).toBe("Account");
});

test("the active tab and its panel are linked", async () => {
  const { host, tabs } = await mount();
  const panelId = tabs[0].getAttribute("aria-controls");
  expect(panelId).toBeTruthy();
  const panel = host.querySelector(`#${CSS.escape(panelId!)}`);
  expect(panel?.getAttribute("role")).toBe("tabpanel");
  expect(panel?.getAttribute("aria-labelledby")).toBe(tabs[0].id);
  expect(panel?.textContent).toBe("Account panel");
});

test('with labels="active", a folded tab keeps its name and shows it as a tooltip', async () => {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(
      <Tabs defaultValue="preview">
        <TabsList labels="active" activateOnFocus={false}>
          <TabsTrigger value="preview">
            <svg aria-hidden />
            <TabsLabel>Preview</TabsLabel>
          </TabsTrigger>
          <TabsTrigger value="code">
            <svg aria-hidden />
            <TabsLabel>Code</TabsLabel>
          </TabsTrigger>
        </TabsList>
      </Tabs>,
    ),
  );
  const [preview, code] = [...host.querySelectorAll<HTMLElement>('[role="tab"]')];
  // The folded label stays in the tab, so screen readers still hear "Code".
  expect(code.textContent).toBe("Code");
  const tooltip = () => document.querySelector("[data-slot=tooltip-content]");
  const focus = (tab: HTMLElement) =>
    act(async () => {
      tab.focus();
      tab.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
  await focus(code);
  expect(tooltip()?.textContent).toBe("Code");
  await act(async () => {
    code.blur();
    code.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 300));
  });
  // The active tab shows its own label, so it needs no tooltip.
  await focus(preview);
  expect(tooltip()).toBeNull();
});
