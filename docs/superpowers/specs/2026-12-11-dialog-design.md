# Dialog - Design

Status: **approved by the user on 2026-12-11.** Decided from the prototype at `/proto/dialog` on 2026-12-11.
Parent spec: `2026-12-10-component-docs-design.md` (the Dialog is its pilot component).

## Intent

The first real PerceptionUI component, and the one that proves the docs system end to end. It has to
show what the library stands for in a component everyone already knows: a dialog that people notice
because of how it behaves, not because it is decorated.

## Decision: Morph (user's choice)

The button you click grows into the dialog, and the dialog shrinks back into it when it closes. It starts
in the trigger's own shape, position and color, the surface settles in, and then the content fades in.
The point of the direction is continuity: you always know where a dialog came from and where it went.

### Motion values (tuned by the user in the prototype, 2026-12-11)

| What | Value |
|---|---|
| Enter | 380ms |
| Exit | 380ms (the same as enter, by the user's choice) |
| Easing (both) | `cubic-bezier(0.32, 0.72, 0, 1)` |
| Start shape | the trigger's box: clip-path inset to the trigger's width and height, rounded to the trigger's own border radius, translated to the trigger's center |
| Start color | the trigger's background color, fading out over 0.7 × enter (exit: fading back in over 0.5 × exit). A transparent trigger (ghost button) starts in `accent` |
| Content | fades in after 0.4 × enter, over 0.55 × enter. On exit it fades out first, over 0.4 × exit, with no delay |
| Backdrop | black at 60% opacity with a 4px backdrop blur, fading in and out with the popup's timing |
| Nested dialog open | the parent scales to 0.96, moves up 0.75rem and dims under a 32% black overlay, over the enter timing |
| Reduced motion | no clip, translate or scale: a 150ms opacity fade in and out |

### Look

- Surface: `bg-popover text-popover-foreground`, 16px radius (`rounded-2xl`).
- Elevation: a layered shadow in light mode (a 1px 6% ring, then 4%, 18% and 16% soft layers); in dark
  mode a single white ring at 9% with a 4% inner top highlight. Shadow, not border.
- Width: `min(28rem, 100vw - 2rem)` by default, centered in the viewport. Content scrolls inside the
  surface when taller than `100dvh - 2rem`.
- Padding 24px (20px on touch). Title 18px semibold, balanced; description 14px muted, `text-pretty`.
- Close button: 32px icon button, top-right, with its hit area extended to 40px (44px on touch).
- Footer: actions right-aligned with 8px gaps; on narrow screens they stack full-width with the primary
  action on top.

### Rejected

- **Lift** (scale 0.96 and fade from the trigger, 240/160ms): the most restrained and the fastest, but
  the least memorable. It is what every good library already does, so it says nothing about PerceptionUI.
- **Depth** (an Acid plate slides out behind the dialog like the logo, the page recedes and blurs,
  340/200ms): the most on-brand, but the loudest. The Acid plate competes with the Acid primary button in
  every dialog, and blurring the page costs frame rate on low-end phones.

## API (approved)

shadcn-compatible names, so the component drops into any shadcn project, built on Base UI 1.9.0.

```tsx
<Dialog>
  <DialogTrigger>Rename</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Rename project</DialogTitle>
      <DialogDescription>...</DialogDescription>
    </DialogHeader>
    ...
    <DialogFooter>
      <DialogClose>Cancel</DialogClose>
      <button type="submit">Save changes</button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

| Part | Wraps | PerceptionUI props |
|---|---|---|
| `Dialog` | `Dialog.Root` | none of its own; all Root props pass through (`open`, `onOpenChange`, `defaultOpen`, `modal`, `disablePointerDismissal`, ...) |
| `DialogTrigger` | `Dialog.Trigger` | none; it records itself as the morph origin when pressed |
| `DialogContent` | `Dialog.Portal` + `Dialog.Backdrop` + `Dialog.Popup` | `size?: "sm" \| "default" \| "lg"` (24rem, 28rem, 36rem; default `"default"`), `showCloseButton?: boolean` (default `true`). Popup props such as `initialFocus` and `finalFocus` pass through |
| `DialogHeader`, `DialogFooter` | `div` | layout only |
| `DialogTitle`, `DialogDescription`, `DialogClose` | the Base UI parts | none |

**Customize panel controls:** `size`, `showCloseButton`, and "Close on outside click" (Base UI's
`disablePointerDismissal`, inverted for the label).

## Calls I made (check these)

1. **No trigger, no morph.** A dialog opened from code (controlled `open` with no `DialogTrigger` press),
   or whose trigger was removed while it was open (the deleted project's card), enters and leaves with
   Lift's motion instead: scale 0.96 and fade from the center, same timing. Growing out of a point in the
   middle of the screen looked wrong in the prototype.
2. **The origin is measured once per open and once per close**, from the trigger's box, radius and
   background color, then handed to CSS as custom properties. Nothing is measured per frame, and the
   animation only touches `clip-path`, `translate`, `scale` and `opacity`.
3. **Motion lives in the component's own CSS** shipped inside its registry item (the parent spec's rule
   that installs are self-contained), not in Tailwind classes, because it depends on Base UI's
   `data-starting-style` / `data-ending-style` and on the measured custom properties.
4. **No Button component yet.** The demo and examples style their buttons with Tailwind classes inline. A
   Button is its own later component.
5. **Focus:** Base UI's defaults (first focusable element in, focus back to the trigger out). The demo
   shows `initialFocus` selecting the text of an input on fine pointers only, so phones don't pop the
   keyboard; it is an example, not a built-in.
6. **Docs examples:** the basic demo (rename a project), a destructive confirmation, a nested dialog
   (delete from inside rename), a long scrolling body, and a controlled dialog opened from code (showing
   the no-trigger fallback).

## Left to the builder

- How the trigger is recorded (a small context set by `DialogTrigger`'s press, or Base UI's own trigger
  tracking if 1.9.0 exposes the active trigger element), as long as call 1 holds.
- Class names inside the shipped CSS.
- The exact copy of the examples.
