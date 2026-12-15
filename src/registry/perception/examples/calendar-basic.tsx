import { Calendar } from "@/registry/perception/ui/calendar";

export default function CalendarBasic() {
  return <Calendar mode="single" defaultMonth={new Date(2026, 5, 1)} className="rounded-lg border" />;
}
