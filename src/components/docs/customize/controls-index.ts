import type { ControlsDef } from "./types";

/**
 * Every Customize panel, each loaded on its own, so a page downloads only the panel it shows and
 * the components that panel renders.
 */
export const controlsLoaders: Record<string, () => Promise<ControlsDef>> = {
  "accordion": () => import("./accordion.controls").then((m) => m.accordionControls),
  "afterglow-text": () => import("./afterglow-text.controls").then((m) => m.afterglowTextControls),
  "alert": () => import("./alert.controls").then((m) => m.alertControls),
  "alert-dialog": () => import("./alert-dialog.controls").then((m) => m.alertDialogControls),
  "arcs-background": () => import("./arcs-background.controls").then((m) => m.arcsBackgroundControls),
  "aspect-ratio": () => import("./aspect-ratio.controls").then((m) => m.aspectRatioControls),
  "aurora-background": () => import("./aurora-background.controls").then((m) => m.auroraBackgroundControls),
  "aurora-text": () => import("./aurora-text.controls").then((m) => m.auroraTextControls),
  "avatar": () => import("./avatar.controls").then((m) => m.avatarControls),
  "beams-background": () => import("./beams-background.controls").then((m) => m.beamsBackgroundControls),
  "blinds-text": () => import("./blinds-text.controls").then((m) => m.blindsTextControls),
  "block-text": () => import("./block-text.controls").then((m) => m.blockTextControls),
  "blueprint-background": () => import("./blueprint-background.controls").then((m) => m.blueprintBackgroundControls),
  "blur-swap": () => import("./blur-swap.controls").then((m) => m.blurSwapControls),
  "blur-text": () => import("./blur-text.controls").then((m) => m.blurTextControls),
  "brushed-background": () => import("./brushed-background.controls").then((m) => m.brushedBackgroundControls),
  "button": () => import("./button.controls").then((m) => m.buttonControls),
  "calendar": () => import("./calendar.controls").then((m) => m.calendarControls),
  "card": () => import("./card.controls").then((m) => m.cardControls),
  "carousel": () => import("./carousel.controls").then((m) => m.carouselControls),
  "cascade-swap": () => import("./cascade-swap.controls").then((m) => m.cascadeSwapControls),
  "cast-text": () => import("./cast-text.controls").then((m) => m.castTextControls),
  "caustics-background": () => import("./caustics-background.controls").then((m) => m.causticsBackgroundControls),
  "charge-background": () => import("./charge-background.controls").then((m) => m.chargeBackgroundControls),
  "checkbox": () => import("./checkbox.controls").then((m) => m.checkboxControls),
  "circle-text": () => import("./circle-text.controls").then((m) => m.circleTextControls),
  "code-block": () => import("./code-block.controls").then((m) => m.codeBlockControls),
  "color-picker": () => import("./color-picker.controls").then((m) => m.colorPickerControls),
  "combobox": () => import("./combobox.controls").then((m) => m.comboboxControls),
  "compass-background": () => import("./compass-background.controls").then((m) => m.compassBackgroundControls),
  "constellation-background": () => import("./constellation-background.controls").then((m) => m.constellationBackgroundControls),
  "contours-background": () => import("./contours-background.controls").then((m) => m.contoursBackgroundControls),
  "converge-text": () => import("./converge-text.controls").then((m) => m.convergeTextControls),
  "copy-button": () => import("./copy-button.controls").then((m) => m.copyButtonControls),
  "count-up": () => import("./count-up.controls").then((m) => m.countUpControls),
  "cube-swap": () => import("./cube-swap.controls").then((m) => m.cubeSwapControls),
  "cubes-background": () => import("./cubes-background.controls").then((m) => m.cubesBackgroundControls),
  "dawn-background": () => import("./dawn-background.controls").then((m) => m.dawnBackgroundControls),
  "depth-text": () => import("./depth-text.controls").then((m) => m.depthTextControls),
  "diagonal-text": () => import("./diagonal-text.controls").then((m) => m.diagonalTextControls),
  "dialog": () => import("./dialog.controls").then((m) => m.dialogControls),
  "dither-background": () => import("./dither-background.controls").then((m) => m.ditherBackgroundControls),
  "drawer": () => import("./drawer.controls").then((m) => m.drawerControls),
  "drift-text": () => import("./drift-text.controls").then((m) => m.driftTextControls),
  "eclipse-background": () => import("./eclipse-background.controls").then((m) => m.eclipseBackgroundControls),
  "editable": () => import("./editable.controls").then((m) => m.editableControls),
  "embolden-text": () => import("./embolden-text.controls").then((m) => m.emboldenTextControls),
  "engrave-background": () => import("./engrave-background.controls").then((m) => m.engraveBackgroundControls),
  "field": () => import("./field.controls").then((m) => m.fieldControls),
  "field-background": () => import("./field-background.controls").then((m) => m.fieldBackgroundControls),
  "flip-text": () => import("./flip-text.controls").then((m) => m.flipTextControls),
  "flock-background": () => import("./flock-background.controls").then((m) => m.flockBackgroundControls),
  "flow-background": () => import("./flow-background.controls").then((m) => m.flowBackgroundControls),
  "fluted-background": () => import("./fluted-background.controls").then((m) => m.flutedBackgroundControls),
  "focus-text": () => import("./focus-text.controls").then((m) => m.focusTextControls),
  "gels-background": () => import("./gels-background.controls").then((m) => m.gelsBackgroundControls),
  "glitch-text": () => import("./glitch-text.controls").then((m) => m.glitchTextControls),
  "glyphs-background": () => import("./glyphs-background.controls").then((m) => m.glyphsBackgroundControls),
  "grain-background": () => import("./grain-background.controls").then((m) => m.grainBackgroundControls),
  "grow-text": () => import("./grow-text.controls").then((m) => m.growTextControls),
  "halftone-background": () => import("./halftone-background.controls").then((m) => m.halftoneBackgroundControls),
  "halves-text": () => import("./halves-text.controls").then((m) => m.halvesTextControls),
  "harp-background": () => import("./harp-background.controls").then((m) => m.harpBackgroundControls),
  "horizon-background": () => import("./horizon-background.controls").then((m) => m.horizonBackgroundControls),
  "hover-card": () => import("./hover-card.controls").then((m) => m.hoverCardControls),
  "image": () => import("./image.controls").then((m) => m.imageControls),
  "ink-orb": () => import("./ink-orb.controls").then((m) => m.inkOrbControls),
  "ink-text": () => import("./ink-text.controls").then((m) => m.inkTextControls),
  "input": () => import("./input.controls").then((m) => m.inputControls),
  "input-otp": () => import("./input-otp.controls").then((m) => m.inputOTPControls),
  "iris-text": () => import("./iris-text.controls").then((m) => m.irisTextControls),
  "item": () => import("./item.controls").then((m) => m.itemControls),
  "lines-text": () => import("./lines-text.controls").then((m) => m.linesTextControls),
  "liquid-background": () => import("./liquid-background.controls").then((m) => m.liquidBackgroundControls),
  "loops-background": () => import("./loops-background.controls").then((m) => m.loopsBackgroundControls),
  "margins-background": () => import("./margins-background.controls").then((m) => m.marginsBackgroundControls),
  "mark-text": () => import("./mark-text.controls").then((m) => m.markTextControls),
  "marquee": () => import("./marquee.controls").then((m) => m.marqueeControls),
  "mask-text": () => import("./mask-text.controls").then((m) => m.maskTextControls),
  "matrix-background": () => import("./matrix-background.controls").then((m) => m.matrixBackgroundControls),
  "mesh-background": () => import("./mesh-background.controls").then((m) => m.meshBackgroundControls),
  "moire-background": () => import("./moire-background.controls").then((m) => m.moireBackgroundControls),
  "number-field": () => import("./number-field.controls").then((m) => m.numberFieldControls),
  "odometer": () => import("./odometer.controls").then((m) => m.odometerControls),
  "orbits-background": () => import("./orbits-background.controls").then((m) => m.orbitsBackgroundControls),
  "paper-background": () => import("./paper-background.controls").then((m) => m.paperBackgroundControls),
  "password-input": () => import("./password-input.controls").then((m) => m.passwordInputControls),
  "pearl-orb": () => import("./pearl-orb.controls").then((m) => m.pearlOrbControls),
  "pendulum-background": () => import("./pendulum-background.controls").then((m) => m.pendulumBackgroundControls),
  "pinholes-background": () => import("./pinholes-background.controls").then((m) => m.pinholesBackgroundControls),
  "pixels-background": () => import("./pixels-background.controls").then((m) => m.pixelsBackgroundControls),
  "pop-text": () => import("./pop-text.controls").then((m) => m.popTextControls),
  "popover": () => import("./popover.controls").then((m) => m.popoverControls),
  "quill-orb": () => import("./quill-orb.controls").then((m) => m.quillOrbControls),
  "quilt-background": () => import("./quilt-background.controls").then((m) => m.quiltBackgroundControls),
  "radio-group": () => import("./radio-group.controls").then((m) => m.radioGroupControls),
  "rain-background": () => import("./rain-background.controls").then((m) => m.rainBackgroundControls),
  "random-text": () => import("./random-text.controls").then((m) => m.randomTextControls),
  "rating": () => import("./rating.controls").then((m) => m.ratingControls),
  "rays-background": () => import("./rays-background.controls").then((m) => m.raysBackgroundControls),
  "read-along-text": () => import("./read-along-text.controls").then((m) => m.readAlongTextControls),
  "repel-text": () => import("./repel-text.controls").then((m) => m.repelTextControls),
  "resizable": () => import("./resizable.controls").then((m) => m.resizableControls),
  "resonance-background": () => import("./resonance-background.controls").then((m) => m.resonanceBackgroundControls),
  "ridges-background": () => import("./ridges-background.controls").then((m) => m.ridgesBackgroundControls),
  "ripples-background": () => import("./ripples-background.controls").then((m) => m.ripplesBackgroundControls),
  "rise-text": () => import("./rise-text.controls").then((m) => m.riseTextControls),
  "roll-text": () => import("./roll-text.controls").then((m) => m.rollTextControls),
  "rosette-background": () => import("./rosette-background.controls").then((m) => m.rosetteBackgroundControls),
  "scales-background": () => import("./scales-background.controls").then((m) => m.scalesBackgroundControls),
  "scramble-text": () => import("./scramble-text.controls").then((m) => m.scrambleTextControls),
  "scroll-reveal-text": () => import("./scroll-reveal-text.controls").then((m) => m.scrollRevealTextControls),
  "select": () => import("./select.controls").then((m) => m.selectControls),
  "shear-text": () => import("./shear-text.controls").then((m) => m.shearTextControls),
  "sheet": () => import("./sheet.controls").then((m) => m.sheetControls),
  "shine-text": () => import("./shine-text.controls").then((m) => m.shineTextControls),
  "silk-background": () => import("./silk-background.controls").then((m) => m.silkBackgroundControls),
  "skeleton": () => import("./skeleton.controls").then((m) => m.skeletonControls),
  "slats-background": () => import("./slats-background.controls").then((m) => m.slatsBackgroundControls),
  "slice-orb": () => import("./slice-orb.controls").then((m) => m.sliceOrbControls),
  "slider": () => import("./slider.controls").then((m) => m.sliderControls),
  "slot-swap": () => import("./slot-swap.controls").then((m) => m.slotSwapControls),
  "sphere-background": () => import("./sphere-background.controls").then((m) => m.sphereBackgroundControls),
  "spinner": () => import("./spinner.controls").then((m) => m.spinnerControls),
  "spool-orb": () => import("./spool-orb.controls").then((m) => m.spoolOrbControls),
  "stack-text": () => import("./stack-text.controls").then((m) => m.stackTextControls),
  "starfield-background": () => import("./starfield-background.controls").then((m) => m.starfieldBackgroundControls),
  "strands-background": () => import("./strands-background.controls").then((m) => m.strandsBackgroundControls),
  "streak-text": () => import("./streak-text.controls").then((m) => m.streakTextControls),
  "sweep-background": () => import("./sweep-background.controls").then((m) => m.sweepBackgroundControls),
  "switch": () => import("./switch.controls").then((m) => m.switchControls),
  "tabs": () => import("./tabs.controls").then((m) => m.tabsControls),
  "terrazzo-background": () => import("./terrazzo-background.controls").then((m) => m.terrazzoBackgroundControls),
  "theme-switcher": () => import("./theme-switcher.controls").then((m) => m.themeSwitcherControls),
  "tiles-background": () => import("./tiles-background.controls").then((m) => m.tilesBackgroundControls),
  "tilt-text": () => import("./tilt-text.controls").then((m) => m.tiltTextControls),
  "toggle": () => import("./toggle.controls").then((m) => m.toggleControls),
  "toggle-group": () => import("./toggle-group.controls").then((m) => m.toggleGroupControls),
  "tree-view": () => import("./tree-view.controls").then((m) => m.treeViewControls),
  "typewriter-text": () => import("./typewriter-text.controls").then((m) => m.typewriterTextControls),
  "underline-text": () => import("./underline-text.controls").then((m) => m.underlineTextControls),
  "velocity-text": () => import("./velocity-text.controls").then((m) => m.velocityTextControls),
  "wash-background": () => import("./wash-background.controls").then((m) => m.washBackgroundControls),
  "gradient-background": () => import("./gradient-background.controls").then((m) => m.gradientBackgroundControls),
  "wave-text": () => import("./wave-text.controls").then((m) => m.waveTextControls),
  "waves-background": () => import("./waves-background.controls").then((m) => m.wavesBackgroundControls),
  "weave-background": () => import("./weave-background.controls").then((m) => m.weaveBackgroundControls),
  "weight-text": () => import("./weight-text.controls").then((m) => m.weightTextControls),
  "window-background": () => import("./window-background.controls").then((m) => m.windowBackgroundControls),
  "wipe-text": () => import("./wipe-text.controls").then((m) => m.wipeTextControls),
};

const panels = new Map<string, Promise<ControlsDef>>();

/**
 * Loads a panel once. When it resolves, the promise is marked fulfilled, so later renders read it
 * synchronously instead of suspending.
 */
export function loadPanel(name: string) {
  let panel = panels.get(name);
  if (!panel) {
    const load = controlsLoaders[name];
    if (!load) throw new Error(`No Customize controls named "${name}".`);
    const pending = load();
    // React's use() reads a promise marked this way without suspending.
    void pending.then((def) => Object.assign(pending, { status: "fulfilled", value: def }));
    panel = pending;
    panels.set(name, panel);
  }
  return panel;
}

let serverWarm = false;

/**
 * The server builds every page, so its first panel render loads every panel, and later pages
 * render theirs straight into the HTML. It starts on render, not import, so importing this file
 * does no work. Browsers load only the panel a page shows.
 */
export function warmPanelsOnServer() {
  if (serverWarm || typeof window !== "undefined") return;
  serverWarm = true;
  for (const name of Object.keys(controlsLoaders)) void loadPanel(name).catch(() => {});
}
