"use client";

import type { ReactNode } from "react";
import { UIProvider } from "@/lib/ui";

export function Providers({ children }: { children: ReactNode }) {
  return <UIProvider>{children}</UIProvider>;
}
