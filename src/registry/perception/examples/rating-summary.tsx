import { Progress } from "@/registry/perception/ui/progress";
import { Rating } from "@/registry/perception/ui/rating";

const reviews = new Intl.NumberFormat("en-US").format(1284);
const rows = [
  { stars: 5, share: 62 },
  { stars: 4, share: 21 },
  { stars: 3, share: 9 },
  { stars: 2, share: 3 },
  { stars: 1, share: 5 },
];

export default function RatingSummary() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="text-3xl font-semibold tracking-tight tabular-nums">4.3</span>
        <div className="flex flex-col gap-1">
          <Rating readOnly value={4.3} size="sm" />
          <span className="text-[13px] text-muted-foreground tabular-nums">{reviews} reviews</span>
        </div>
      </div>
      <ul className="flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row.stars} className="grid grid-cols-[1rem_1fr_2.5rem] items-center gap-3 text-[13px] tabular-nums">
            <span className="text-muted-foreground">{row.stars}</span>
            <Progress value={row.share} locale="en-US" aria-label={`${row.stars} stars: ${row.share}% of reviews`} />
            <span className="text-right text-muted-foreground">{row.share}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
