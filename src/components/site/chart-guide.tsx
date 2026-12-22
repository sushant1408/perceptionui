import { ArrowRight } from "lucide-react";
import Link from "next/link";

// From what the reader should take away to the chart that shows it best.
const GUIDE = [
  ["How amounts compare across categories", "Bar", "chart-bar"],
  ["A trend over time, or several trends side by side", "Line", "chart-line"],
  ["A total over time, and what it's made of", "Area", "chart-area"],
  ["An amount with its context, such as an average or a target", "Composed", "chart-composed"],
  ["How one whole splits into a few parts", "Pie", "chart-pie"],
  ["How many people make it through each step of a flow", "Funnel", "chart-funnel"],
  ["Whether two measures move together", "Scatter", "chart-scatter"],
  ["One thing's profile across several measures", "Radar", "chart-radar"],
  ["Progress toward a goal, or a few amounts as rings", "Radial", "chart-radial"],
] as const;

/** Which chart to use: what the reader should take away, and the chart type for it, linking its page. */
export function ChartGuide() {
  return (
    <section aria-labelledby="chart-guide" className="flex max-w-3xl flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <h2 id="chart-guide" className="text-xl font-semibold tracking-[-0.02em]">
          Which chart to use
        </h2>
        <p className="max-w-[65ch] text-sm text-pretty text-muted-foreground">
          Start from what the reader should take away, not from the data&apos;s shape. When two fit, pick Bar or Line: lengths along a shared
          baseline are the easiest thing to compare, and angles, areas and rings are harder.
        </p>
      </div>
      <table className="w-full overflow-hidden rounded-xl text-sm shadow-[inset_0_0_0_1px_var(--border)]">
        <thead className="sr-only">
          <tr>
            <th scope="col">To show</th>
            <th scope="col">Use</th>
          </tr>
        </thead>
        <tbody>
          {GUIDE.map(([show, type, slug]) => (
            <tr key={slug} className="border-b border-border last:border-b-0">
              <td className="px-4 py-2.5 text-pretty text-muted-foreground">{show}</td>
              <td className="w-32 px-4 py-2.5 text-right">
                <Link
                  href={`/docs/components/${slug}`}
                  className="group/guide inline-flex items-center gap-1.5 rounded-sm font-medium outline-1 -outline-offset-1 outline-transparent transition-[color,outline-color] duration-150 ease-out hover:text-primary focus-visible:outline-ring"
                >
                  {type}
                  <ArrowRight
                    aria-hidden
                    className="size-3.5 text-muted-foreground transition-transform duration-150 ease-out group-hover/guide:translate-x-0.5 group-hover/guide:text-primary motion-reduce:transition-none"
                  />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
