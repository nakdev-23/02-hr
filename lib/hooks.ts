"use client";

import { useEffect, useState } from "react";

/** True only after the component has mounted on the client.
 *  Use to gate persisted-store reads and avoid SSR/CSR hydration mismatch. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // Intentional: flip a one-time flag once we are on the client so that
    // persisted-store reads happen after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);
  return mounted;
}
