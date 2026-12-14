import { type FormEvent, type ReactNode, createContext, useContext, useEffect, useMemo, useState } from "react";

export interface FeatureSearchConfig {
  value: string;
  placeholder: string;
  ariaLabel: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

interface FeatureSearchContextValue {
  search: FeatureSearchConfig | null;
  setSearch: (search: FeatureSearchConfig | null) => void;
}

const FeatureSearchContext = createContext<FeatureSearchContextValue | null>(null);

export function FeatureSearchProvider({ children }: { children: ReactNode }) {
  const [search, setSearch] = useState<FeatureSearchConfig | null>(null);
  const value = useMemo(() => ({ search, setSearch }), [search]);
  return <FeatureSearchContext.Provider value={value}>{children}</FeatureSearchContext.Provider>;
}

export function useFeatureSearch(search: FeatureSearchConfig | null) {
  const context = useContext(FeatureSearchContext);

  useEffect(() => {
    context?.setSearch(search);
    return () => context?.setSearch(null);
  }, [context, search?.value, search?.placeholder, search?.ariaLabel, search?.onChange, search?.onSubmit]);
}

export function useFeatureSearchValue() {
  const context = useContext(FeatureSearchContext);
  if (!context) throw new Error("useFeatureSearchValue must be used within FeatureSearchProvider");
  return context.search;
}

export function useFeatureSearchControl() {
  const context = useContext(FeatureSearchContext);
  if (!context) throw new Error("useFeatureSearchControl must be used within FeatureSearchProvider");
  return context.setSearch;
}
