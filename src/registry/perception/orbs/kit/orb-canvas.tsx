import { type OrbFrame, OrbLayer, type OrbLayerProps, RADIUS } from "./orb-layer";

/**
 * An orb drawn on a 2D canvas, cleared each frame. Coordinates are CSS pixels from the middle, and
 * `r` is the radius at rest. `create` runs once per mount.
 */
export function CanvasOrb<P>({ create, ...props }: OrbLayerProps<P> & { create: (read: () => P) => (ctx: CanvasRenderingContext2D, frame: OrbFrame, r: number) => void }) {
  return (
    <OrbLayer
      {...props}
      setup={(canvas, read) => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        const paint = create(read);
        return {
          frame(frame) {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const r = Math.min(frame.width, frame.height) * RADIUS * frame.grow;
            if (r <= 0) return;
            ctx.setTransform(frame.dpr, 0, 0, frame.dpr, canvas.width / 2, canvas.height / 2);
            paint(ctx, frame, r);
          },
        };
      }}
    />
  );
}
