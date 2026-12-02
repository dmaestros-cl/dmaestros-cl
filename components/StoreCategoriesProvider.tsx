"use client";

import { createContext, useContext, type ReactNode } from "react";

const StoreCategoriesContext = createContext<string[] | null>(null);

export function StoreCategoriesProvider({ categories, children }: { categories: string[]; children: ReactNode }) {
  return <StoreCategoriesContext.Provider value={categories}>{children}</StoreCategoriesContext.Provider>;
}

export function useStoreCategories() {
  const categories = useContext(StoreCategoriesContext);
  if (!categories) throw new Error("useStoreCategories requires StoreCategoriesProvider");
  return categories;
}
