"use client";

import { createContext, type ReactNode, useContext } from "react";
import type { SearchEntry } from "@/lib/search-entries";

const SearchEntriesContext = createContext<SearchEntry[]>([]);

/** Hands the site search every docs page. It wraps Fumadocs' provider, which renders the dialog without passing it props. */
export function SearchEntriesProvider({ entries, children }: { entries: SearchEntry[]; children: ReactNode }) {
  return <SearchEntriesContext.Provider value={entries}>{children}</SearchEntriesContext.Provider>;
}

export const useSearchEntries = () => useContext(SearchEntriesContext);
