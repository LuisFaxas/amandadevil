"use client";

import { ReactNode, useEffect, useState } from "react";

// Wraps children that depend on persisted Zustand state.
// Renders a small placeholder until the client has hydrated to avoid
// flashing the initial seed during SSR mismatch.
export function Hydrated({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) {
    return (
      <div className="py-12 text-center editorial-heading text-ash">
        Loading archive…
      </div>
    );
  }
  return <>{children}</>;
}
