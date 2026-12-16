// Color math for the Color Picker: parsing every CSS color syntax, the four formats it writes, and gradients.
// culori is imported from "culori/fn" with only these color spaces registered, so the rest isn't bundled.
import {
  modeHsl,
  modeHsv,
  modeHwb,
  modeLab,
  modeLch,
  modeOklab,
  modeOklch,
  modeP3,
  modeRgb,
  // Named `useMode` by culori; renamed so the React hooks lint rule doesn't mistake it for a hook.
  useMode as registerMode,
} from "culori/fn";

registerMode(modeRgb);
registerMode(modeHsl);
registerMode(modeHsv);
registerMode(modeHwb);
registerMode(modeLab);
registerMode(modeLch);
registerMode(modeOklab);
registerMode(modeOklch);
registerMode(modeP3);
