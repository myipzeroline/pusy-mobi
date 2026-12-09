"use client";

import { Toaster } from "sonner";

export function AppToaster() {
  return (
    <Toaster
      position="top-center"
      theme="dark"
      offset={72}
      mobileOffset={72}
      gap={8}
      visibleToasts={3}
      toastOptions={{
        style: {
          background: "var(--color-velvet-850)",
          border: "1px solid var(--color-gold-700)",
          color: "var(--color-cream)",
          fontFamily: "var(--font-sans)",
          fontSize: "0.9375rem",
          borderRadius: "1rem",
        },
        classNames: { description: "text-mist!" },
      }}
    />
  );
}
