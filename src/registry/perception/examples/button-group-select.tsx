import { ArrowRight } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { ButtonGroup } from "@/registry/perception/ui/button-group";
import { Input } from "@/registry/perception/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/perception/ui/select";

const currencies = [
  { value: "usd", label: "USD" },
  { value: "eur", label: "EUR" },
  { value: "gbp", label: "GBP" },
  { value: "jpy", label: "JPY" },
];

export default function ButtonGroupSelect() {
  return (
    <ButtonGroup aria-label="Amount to send" className="w-full max-w-72">
      <Select items={currencies} defaultValue="usd">
        <SelectTrigger aria-label="Currency" className="shrink-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {currencies.map((currency) => (
            <SelectItem key={currency.value} value={currency.value}>
              {currency.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input aria-label="Amount" inputMode="decimal" placeholder="10.00" />
      <Button variant="outline" size="icon" aria-label="Send">
        <ArrowRight aria-hidden />
      </Button>
    </ButtonGroup>
  );
}
