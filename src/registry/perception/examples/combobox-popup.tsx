"use client";

import { ChevronsUpDown } from "lucide-react";
import { Button } from "@/registry/perception/ui/button";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger, ComboboxValue } from "@/registry/perception/ui/combobox";

const countries = ["Argentina", "Australia", "Brazil", "Canada", "France", "Germany", "India", "Japan", "Kenya", "Mexico", "Norway", "Spain"];

export default function ComboboxPopup() {
  return (
    <Combobox items={countries} name="country">
      <ComboboxTrigger render={<Button variant="outline" className="w-48 justify-between font-normal" />}>
        <ComboboxValue placeholder={<span className="text-muted-foreground">Select a country</span>} />
        <ChevronsUpDown aria-hidden className="text-muted-foreground" />
      </ComboboxTrigger>
      <ComboboxContent aria-label="Select a country" className="w-56">
        <ComboboxInput placeholder="Search countries" showTrigger={false} className="mb-1" />
        <ComboboxEmpty>No countries found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
