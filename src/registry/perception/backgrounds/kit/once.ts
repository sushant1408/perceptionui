// How much taller or shorter a parent can get before a still picture is worked out again. A phone's address bar moves it less.
const SLACK = 120;

/**
 * `first(key, width, height)` is true when a still picture has to be worked out: for a new key, a new
 * width, or a height that changed a lot. Any other redraw keeps the picture there is.
 */
export function oncePer() {
  let seen: { key: string; width: number; height: number } | undefined;
  return (key: string, width: number, height: number) => {
    if (seen && seen.key === key && seen.width === width && Math.abs(seen.height - height) < SLACK) return false;
    seen = { key, width, height };
    return true;
  };
}
