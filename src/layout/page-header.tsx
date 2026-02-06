import * as React from "react";

export type PageHeader = {
  title: string;
  subtitle?: string;
};

type Ctx = {
  setHeader: (header: PageHeader | null) => void;
};

const PageHeaderContext = React.createContext<Ctx | null>(null);

export function PageHeaderProvider({
  setHeader,
  children,
}: {
  setHeader: (header: PageHeader | null) => void;
  children: React.ReactNode;
}) {
  return <PageHeaderContext.Provider value={{ setHeader }}>{children}</PageHeaderContext.Provider>;
}

export function usePageHeader() {
  const ctx = React.useContext(PageHeaderContext);
  if (!ctx) {
    throw new Error("usePageHeader must be used within PageHeaderProvider");
  }
  return ctx;
}

